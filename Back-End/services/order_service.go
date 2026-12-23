package services

import (
	"backend/dto"
	"backend/models"
	"backend/repositories"
	"crypto/subtle"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var (
	ErrMerchantOrderNotFound  = errors.New("order not found")
	ErrInvalidPickupCode      = errors.New("pickup code does not match")
	ErrOrderNotReadyForPickup = errors.New("order is not ready for pickup")
)

func GetOrderHistory(
	userID string,
	req dto.OrderHistoryRequest,
) (
	dto.OrderHistoryResponse,
	error,
) {

	validStatus := map[string]bool{
		"all":              true,
		"completed":        true, // Legacy UI filter; maps to confirmed pickup.
		"picked_up":        true,
		"pending_payment":  true,
		"paid":             true,
		"ready_for_pickup": true,
		"cancelled":        true,
		"expired":          true,
		"refunded":         true,
	}

	if req.Status != "" &&
		!validStatus[req.Status] {

		return dto.OrderHistoryResponse{},
			errors.New(
				"invalid status filter",
			)
	}

	stats, err :=
		repositories.GetOrderHistoryStats(
			userID,
		)

	if err != nil {
		return dto.OrderHistoryResponse{},
			err
	}

	statusFilter := req.Status
	if statusFilter == "completed" {
		statusFilter = "picked_up"
	}
	rows, err :=
		repositories.GetOrderHistoryRows(
			userID,
			statusFilter,
		)

	if err != nil {
		return dto.OrderHistoryResponse{},
			err
	}

	orders := make(
		[]dto.OrderHistoryItem,
		0,
		len(rows),
	)

	for _, row := range rows {

		orders = append(
			orders,
			dto.OrderHistoryItem{
				OrderID:      row.OrderID,
				BusinessName: row.BusinessName,
				PickupCode:   row.PickupCode,
				Status:       row.Status,
				OrderDate:    row.OrderDate,
				TotalPrice:   row.TotalPrice,
			},
		)
	}

	return dto.OrderHistoryResponse{
		Summary: dto.OrderHistorySummary{
			TotalOrders:     stats.TotalOrders,
			CompletedOrders: stats.CompletedOrders,
			TotalSpending:   stats.TotalSpending,
		},
		Orders: orders,
	}, nil
}

func CreateOrder(
	userID string,
	req dto.OrderRequest,
) (dto.OrderResponse, error) {
	if len(req.Items) == 0 {
		return dto.OrderResponse{}, errors.New("at least one package is required")
	}

	tx := repositories.BeginTransaction()
	if tx.Error != nil {
		return dto.OrderResponse{}, errors.New("failed to start order transaction")
	}
	defer tx.Rollback()

	var customer models.User
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
		Where("id = ?", userID).
		First(&customer).Error; err != nil {
		return dto.OrderResponse{}, errors.New("customer account is no longer active")
	}

	now := time.Now()
	totalPrice := 0
	totalItems := 0
	var pickupStart time.Time
	var pickupEnd time.Time
	orderItems := make([]models.OrderItem, 0, len(req.Items))
	seen := make(map[string]bool)

	// Sort package IDs to reduce the chance of deadlocks when two checkouts
	// reserve overlapping packages at the same time.
	items := append([]dto.OrderItemRequest(nil), req.Items...)
	sort.Slice(items, func(i, j int) bool {
		return items[i].SurplusFoodID < items[j].SurplusFoodID
	})

	for _, item := range items {
		if item.Quantity < 1 {
			return dto.OrderResponse{}, errors.New("package quantity must be at least one")
		}
		if seen[item.SurplusFoodID] {
			return dto.OrderResponse{}, errors.New("duplicate package IDs are not allowed in one checkout")
		}
		seen[item.SurplusFoodID] = true

		food, err := repositories.FindSurplusFoodByIDForUpdate(tx, item.SurplusFoodID)
		if err != nil {
			return dto.OrderResponse{}, errors.New("surplus food not found")
		}
		if food.BusinessLocationID != req.BusinessLocationID {
			return dto.OrderResponse{}, errors.New("all packages must come from the same Merchant location")
		}
		if food.Status != models.StatusActive || food.QuantityRemaining < item.Quantity {
			return dto.OrderResponse{}, fmt.Errorf("%s is not available in the requested quantity", food.Title)
		}
		if !food.ExpiryTime.After(now) || !food.PickupEndTime.After(now) {
			return dto.OrderResponse{}, fmt.Errorf("%s is expired or its pickup window has ended", food.Title)
		}

		if pickupStart.IsZero() || food.PickupStartTime.After(pickupStart) {
			pickupStart = food.PickupStartTime
		}
		if pickupEnd.IsZero() || food.PickupEndTime.Before(pickupEnd) {
			pickupEnd = food.PickupEndTime
		}

		subtotal := food.DiscountPrice * item.Quantity
		totalPrice += subtotal
		totalItems += item.Quantity

		packageName := food.Title
		packageCategory := string(food.PackageCategory)
		unitPrice := food.DiscountPrice
		originalPrice := food.OriginalPrice
		orderItems = append(orderItems, models.OrderItem{
			SurplusFoodID:           food.ID,
			Quantity:                item.Quantity,
			PricePerItem:            food.DiscountPrice,
			Subtotal:                subtotal,
			PackageNameSnapshot:     &packageName,
			PackageCategorySnapshot: &packageCategory,
			UnitPriceSnapshot:       &unitPrice,
			OriginalPriceSnapshot:   &originalPrice,
		})

		food.QuantityRemaining -= item.Quantity
		if food.QuantityRemaining == 0 {
			food.Status = models.StatusSoldOut
		}
		if err := repositories.UpdateSurplusFoodTx(tx, &food); err != nil {
			return dto.OrderResponse{}, errors.New("failed to reserve package stock")
		}
	}

	if !pickupEnd.After(pickupStart) {
		return dto.OrderResponse{}, errors.New("selected packages do not share a valid pickup window")
	}

	pickupDeadline := pickupEnd
	paymentDeadline := now.Add(15 * time.Minute)
	order := models.Order{
		UserID:             userID,
		BusinessLocationID: req.BusinessLocationID,
		TotalPrice:         totalPrice,
		Status:             models.OrderPendingPayment,
		PickupCode:         "PICKUP-" + strings.ToUpper(uuid.NewString()[:8]),
		OrderTime:          now,
		PickupTime:         pickupStart,
		PaymentDeadline:    &paymentDeadline,
		PickupDeadline:     &pickupDeadline,
	}
	if err := repositories.CreateOrder(tx, &order); err != nil {
		return dto.OrderResponse{}, errors.New("failed to create order")
	}
	for i := range orderItems {
		orderItems[i].OrderID = order.ID
	}
	if err := repositories.CreateOrderItems(tx, &orderItems); err != nil {
		return dto.OrderResponse{}, errors.New("failed to create order items")
	}
	if err := tx.Commit().Error; err != nil {
		return dto.OrderResponse{}, errors.New("failed to commit order transaction")
	}

	return dto.OrderResponse{
		OrderID:         order.ID,
		PickupCode:      order.PickupCode,
		TotalPrice:      order.TotalPrice,
		Status:          string(order.Status),
		TotalItems:      totalItems,
		PaymentDeadline: paymentDeadline,
	}, nil
}

func GetMerchantNotifications(merchantID string) (
	[]dto.MerchantNotificationResponse,
	error,
) {
	rows, err := repositories.GetNotificationsByMerchantOwner(merchantID)

	if err != nil {
		return nil, err
	}

	notifications := make(
		[]dto.MerchantNotificationResponse,
		0,
		len(rows),
	)

	for _, row := range rows {
		notifications = append(
			notifications,
			dto.MerchantNotificationResponse{
				OrderID:        row.OrderID,
				CustomerName:   row.CustomerName,
				TotalPrice:     row.TotalPrice,
				OrderTime:      row.OrderTime,
				PickupTime:     row.PickupTime,
				PickupDeadline: row.PickupDeadline,
				PickedUpAt:     row.PickedUpAt,
				Status:         row.Status,
			},
		)
	}

	return notifications, nil
}

func ConfirmMerchantPickup(merchantID, orderID, pickupCode string) (dto.MerchantPickupConfirmationResponse, error) {
	tx := repositories.BeginTransaction()
	if tx.Error != nil {
		return dto.MerchantPickupConfirmationResponse{}, errors.New("failed to start pickup confirmation")
	}
	defer tx.Rollback()

	order, err := repositories.FindMerchantOrderForUpdate(tx, orderID, merchantID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return dto.MerchantPickupConfirmationResponse{}, ErrMerchantOrderNotFound
	}
	if err != nil {
		return dto.MerchantPickupConfirmationResponse{}, errors.New("failed to load merchant order")
	}
	if !pickupCodeMatches(order.PickupCode, pickupCode) {
		return dto.MerchantPickupConfirmationResponse{}, ErrInvalidPickupCode
	}
	if order.Status == models.OrderPickedUp {
		if err := tx.Commit().Error; err != nil {
			return dto.MerchantPickupConfirmationResponse{}, errors.New("failed to finish pickup confirmation")
		}
		return merchantPickupResponse(order), nil
	}
	if err := validatePickupTransition(order.Status); err != nil {
		return dto.MerchantPickupConfirmationResponse{}, err
	}

	now := time.Now()
	order.Status = models.OrderPickedUp
	order.PickedUpAt = &now
	if err := tx.Save(&order).Error; err != nil {
		return dto.MerchantPickupConfirmationResponse{}, errors.New("failed to confirm pickup")
	}
	if err := tx.Commit().Error; err != nil {
		return dto.MerchantPickupConfirmationResponse{}, errors.New("failed to finish pickup confirmation")
	}
	return merchantPickupResponse(order), nil
}

func pickupCodeMatches(expected, provided string) bool {
	expected = strings.ToUpper(strings.TrimSpace(expected))
	provided = strings.ToUpper(strings.TrimSpace(provided))
	return len(expected) > 0 &&
		len(expected) == len(provided) &&
		subtle.ConstantTimeCompare([]byte(expected), []byte(provided)) == 1
}

func validatePickupTransition(status models.OrderStatus) error {
	if status != models.OrderReadyForPickup {
		return ErrOrderNotReadyForPickup
	}
	return nil
}

func merchantPickupResponse(order models.Order) dto.MerchantPickupConfirmationResponse {
	return dto.MerchantPickupConfirmationResponse{
		OrderID:    order.ID,
		Status:     string(order.Status),
		PickedUpAt: order.PickedUpAt,
	}
}
