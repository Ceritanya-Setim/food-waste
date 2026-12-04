package services

import (
	"backend/database"
	"backend/dto"
	"backend/models"
	"errors"
	"fmt"
	"math"
	"os"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/midtrans/midtrans-go"
	"github.com/midtrans/midtrans-go/coreapi"
	"github.com/midtrans/midtrans-go/snap"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const midtransProvider = "midtrans"

func midtransEnvironment() midtrans.EnvironmentType {
	if strings.EqualFold(os.Getenv("MIDTRANS_ENVIRONMENT"), "production") {
		return midtrans.Production
	}
	return midtrans.Sandbox
}

func newMidtransSnapClient() (snap.Client, error) {
	serverKey := strings.TrimSpace(os.Getenv("MIDTRANS_SERVER_KEY"))
	if serverKey == "" {
		return snap.Client{}, errors.New("payment provider is not configured")
	}
	var client snap.Client
	client.New(serverKey, midtransEnvironment())
	return client, nil
}

// CreateCustomerPayment creates a Midtrans Snap transaction for an owned,
// unpaid Customer order. The order amount is always read from the database.
func CreateCustomerPayment(userID, orderID string) (dto.CustomerPaymentResponse, error) {
	client, err := newMidtransSnapClient()
	if err != nil {
		return dto.CustomerPaymentResponse{}, err
	}

	tx := database.DB.Begin()
	if tx.Error != nil {
		return dto.CustomerPaymentResponse{}, errors.New("failed to start payment transaction")
	}
	defer tx.Rollback()

	var order models.Order
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
		Preload("User").
		Where("id = ? AND user_id = ?", orderID, userID).
		First(&order).Error; err != nil {
		return dto.CustomerPaymentResponse{}, errors.New("order not found")
	}
	if order.Status != models.OrderPendingPayment {
		return dto.CustomerPaymentResponse{}, errors.New("order is not awaiting payment")
	}
	if order.PaymentDeadline == nil || !order.PaymentDeadline.After(time.Now()) {
		return dto.CustomerPaymentResponse{}, errors.New("payment deadline has passed")
	}

	// Return an existing pending Snap session instead of creating duplicates.
	var existing models.Payments
	err = tx.Where("order_id = ? AND payment_provider = ? AND payment_status = ?",
		order.ID, midtransProvider, models.StatusPending).
		Order("created_at DESC").First(&existing).Error
	if err == nil {
		if existing.PaymentToken != nil && existing.PaymentURL != nil {
			if err := tx.Commit().Error; err != nil {
				return dto.CustomerPaymentResponse{}, errors.New("failed to finish payment lookup")
			}
			return paymentResponse(existing), nil
		}
		return dto.CustomerPaymentResponse{}, errors.New("payment initialization is already in progress")
	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return dto.CustomerPaymentResponse{}, errors.New("failed to inspect existing payment")
	}

	paymentID := uuid.NewString()
	gatewayOrderID := "FS-" + paymentID
	transactionReference := "TRX-" + uuid.NewString()
	provider := midtransProvider
	payment := models.Payments{
		BaseModel: models.BaseModel{ID: paymentID},
		OrderID: order.ID,
		PaymentMethod: models.MethodMidtrans,
		PaymentStatus: models.StatusPending,
		TransactionReference: transactionReference,
		PaymentProvider: &provider,
		ProviderReference: &gatewayOrderID,
		PaymentDeadline: order.PaymentDeadline,
	}
	if err := tx.Create(&payment).Error; err != nil {
		return dto.CustomerPaymentResponse{}, errors.New("failed to create payment record")
	}
	if err := tx.Commit().Error; err != nil {
		return dto.CustomerPaymentResponse{}, errors.New("failed to reserve payment attempt")
	}

	request := &snap.Request{
		TransactionDetails: midtrans.TransactionDetails{
			OrderID: gatewayOrderID,
			GrossAmt: int64(order.TotalPrice),
		},
		CreditCard: &snap.CreditCardDetails{Secure: true},
		CustomerDetail: &midtrans.CustomerDetails{
			FName: order.User.FullName,
			Email: order.User.Email,
			Phone: order.User.PhoneNumber,
		},
	}
	gatewayResponse, gatewayErr := client.CreateTransaction(request)
	if gatewayErr != nil || gatewayResponse == nil || gatewayResponse.Token == "" || gatewayResponse.RedirectURL == "" {
		now := time.Now()
		database.DB.Model(&models.Payments{}).Where("id = ?", payment.ID).
			Updates(map[string]interface{}{"payment_status": models.StatusFailed, "failed_at": now})
		return dto.CustomerPaymentResponse{}, errors.New("payment provider could not initialize the transaction")
	}

	paymentToken := gatewayResponse.Token
	paymentURL := gatewayResponse.RedirectURL
	if err := database.DB.Model(&models.Payments{}).Where("id = ?", payment.ID).
		Updates(map[string]interface{}{"payment_token": paymentToken, "payment_url": paymentURL}).Error; err != nil {
		return dto.CustomerPaymentResponse{}, errors.New("payment was created but could not be saved; contact support before retrying")
	}
	payment.PaymentToken = &paymentToken
	payment.PaymentURL = &paymentURL
	return paymentResponse(payment), nil
}


 // CancelCustomerOrder cancels an unpaid order and releases its reserved stock.
 // If a Midtrans Snap transaction exists, it is cancelled with Midtrans first.
func CancelCustomerOrder(userID, orderID string) error {
	var order models.Order
	if err := database.DB.Where("id = ? AND user_id = ?", orderID, userID).First(&order).Error; err != nil {
		return errors.New("order not found")
	}
	if order.Status != models.OrderPendingPayment {
		return errors.New("only unpaid orders can be cancelled")
	}

	var payment models.Payments
	paymentErr := database.DB.Where("order_id = ? AND payment_provider = ? AND payment_status = ?",
		order.ID, midtransProvider, models.StatusPending).
		Order("created_at DESC").First(&payment).Error
	if paymentErr != nil && !errors.Is(paymentErr, gorm.ErrRecordNotFound) {
		return errors.New("failed to inspect payment")
	}
	if paymentErr == nil && payment.ProviderReference != nil && *payment.ProviderReference != "" {
		serverKey := strings.TrimSpace(os.Getenv("MIDTRANS_SERVER_KEY"))
		if serverKey == "" {
			return errors.New("payment provider is not configured; order was not cancelled")
		}
		var client coreapi.Client
		client.New(serverKey, midtransEnvironment())
		cancelResponse, cancelErr := client.CancelTransaction(*payment.ProviderReference)
		if cancelErr != nil || cancelResponse == nil || cancelResponse.TransactionStatus != "cancel" {
			return errors.New("Midtrans could not cancel the payment; order was not cancelled")
		}
	}

	return database.DB.Transaction(func(tx *gorm.DB) error {
		var lockedOrder models.Order
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ? AND user_id = ?", orderID, userID).First(&lockedOrder).Error; err != nil {
			return errors.New("order not found")
		}
		if lockedOrder.Status == models.OrderCancelled {
			return nil
		}
		if lockedOrder.Status != models.OrderPendingPayment {
			return errors.New("order status changed; refresh your order history")
		}
		now := time.Now()
		if err := restoreOrderReservation(tx, lockedOrder.ID, now); err != nil {
			return err
		}
		reason := "customer_cancelled"
		lockedOrder.Status = models.OrderCancelled
		lockedOrder.CancelledAt = &now
		lockedOrder.CancellationReason = &reason
		if err := tx.Save(&lockedOrder).Error; err != nil {
			return err
		}
		if paymentErr == nil {
			if err := tx.Model(&models.Payments{}).
				Where("id = ? AND payment_status = ?", payment.ID, models.StatusPending).
				Updates(map[string]interface{}{"payment_status": models.PaymentStatusExpired, "expired_at": now}).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

func GetCustomerPayment(userID, orderID string) (dto.CustomerPaymentResponse, error) {
	var payment models.Payments
	err := database.DB.
		Joins("JOIN orders ON orders.id = payments.order_id").
		Where("payments.order_id = ? AND orders.user_id = ?", orderID, userID).
		Order("payments.created_at DESC").
		First(&payment).Error
	if err != nil {
		return dto.CustomerPaymentResponse{}, errors.New("payment not found")
	}
	return paymentResponse(payment), nil
}

func paymentResponse(payment models.Payments) dto.CustomerPaymentResponse {
	response := dto.CustomerPaymentResponse{
		PaymentID: payment.ID,
		Provider: midtransProvider,
		Status: string(payment.PaymentStatus),
		PaymentDeadline: payment.PaymentDeadline,
	}
	if payment.PaymentToken != nil {
		response.PaymentToken = *payment.PaymentToken
	}
	if payment.PaymentURL != nil {
		response.RedirectURL = *payment.PaymentURL
	}
	return response
}

// HandleMidtransNotification treats the notification as a signal only. It
// queries Midtrans with the server key and applies the authoritative status.
func HandleMidtransNotification(notification dto.MidtransNotification) error {
	serverKey := strings.TrimSpace(os.Getenv("MIDTRANS_SERVER_KEY"))
	if serverKey == "" {
		return errors.New("payment provider is not configured")
	}
	if notification.OrderID == "" {
		return errors.New("missing gateway order ID")
	}

	var client coreapi.Client
	client.New(serverKey, midtransEnvironment())
	gatewayStatus, gatewayErr := client.CheckTransaction(notification.OrderID)
	if gatewayErr != nil || gatewayStatus == nil {
		return errors.New("could not verify payment status with provider")
	}
	if gatewayStatus.OrderID != notification.OrderID {
		return errors.New("gateway order ID mismatch")
	}

	return database.DB.Transaction(func(tx *gorm.DB) error {
		var payment models.Payments
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("payment_provider = ? AND provider_reference = ?", midtransProvider, notification.OrderID).
			First(&payment).Error; err != nil {
			return errors.New("payment record not found")
		}

		var order models.Order
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ?", payment.OrderID).First(&order).Error; err != nil {
			return errors.New("order not found")
		}

		amount, err := parseGatewayAmount(gatewayStatus.GrossAmount)
		if err != nil || amount != int64(order.TotalPrice) {
			return errors.New("payment amount does not match order total")
		}

		// Ignore stale non-terminal notifications after a payment has succeeded.
		// A later refund notification is still allowed to move the payment forward.
		if payment.PaymentStatus == models.StatusSuccess &&
			(gatewayStatus.TransactionStatus == "pending" ||
				gatewayStatus.TransactionStatus == "deny" ||
				gatewayStatus.TransactionStatus == "failure" ||
				gatewayStatus.TransactionStatus == "cancel" ||
				gatewayStatus.TransactionStatus == "expire") {
			return nil
		}
		if payment.PaymentStatus == models.PaymentStatusRefunded {
			return nil
		}

		now := time.Now()
		if gatewayStatus.TransactionID != "" {
			transactionID := gatewayStatus.TransactionID
			payment.ProviderTransactionID = &transactionID
		}

		switch gatewayStatus.TransactionStatus {
		case "settlement":
			if err := applySuccessfulPayment(tx, &payment, &order, now); err != nil {
				return err
			}
		case "capture":
			if gatewayStatus.FraudStatus == "accept" {
				if err := applySuccessfulPayment(tx, &payment, &order, now); err != nil {
					return err
				}
			}
		case "deny", "failure":
			payment.PaymentStatus = models.StatusFailed
			payment.FailedAt = &now
		case "cancel", "expire":
			payment.PaymentStatus = models.PaymentStatusExpired
			payment.ExpiredAt = &now
			if order.Status == models.OrderPendingPayment {
				if err := restoreOrderReservation(tx, order.ID, now); err != nil {
					return err
				}
				if gatewayStatus.TransactionStatus == "cancel" {
					order.Status = models.OrderCancelled
					order.CancelledAt = &now
					reason := "payment_cancelled"
					order.CancellationReason = &reason
				} else {
					order.Status = models.OrderExpired
				}
			}
		case "refund":
			payment.PaymentStatus = models.PaymentStatusRefunded
			payment.RefundedAt = &now
			order.Status = models.OrderRefunded
		case "partial_refund":
			payment.PaymentStatus = models.StatusSuccess
			order.Status = models.OrderRefundPending
		case "pending":
			payment.PaymentStatus = models.StatusPending
		default:
			return fmt.Errorf("unsupported provider transaction status: %s", gatewayStatus.TransactionStatus)
		}

		if err := tx.Save(&payment).Error; err != nil {
			return err
		}
		if err := tx.Save(&order).Error; err != nil {
			return err
		}
		return nil
	})
}

func applySuccessfulPayment(tx *gorm.DB, payment *models.Payments, order *models.Order, now time.Time) error {
	payment.PaymentStatus = models.StatusSuccess
	payment.PaidAt = now

	switch order.Status {
	case models.OrderPendingPayment:
		if order.PaymentDeadline != nil && !order.PaymentDeadline.After(now) {
			// If the expiry worker has not run yet, release this reservation here.
			// If it has run, the order is already OrderExpired and stock was restored.
			if err := restoreOrderReservation(tx, order.ID, now); err != nil {
				return err
			}
			order.Status = models.OrderRefundPending
		} else {
			order.Status = models.OrderReadyForPickup
		}
	case models.OrderExpired, models.OrderCancelled:
		order.Status = models.OrderRefundPending
	}
	return nil
}

func restoreOrderReservation(tx *gorm.DB, orderID string, now time.Time) error {
	var items []models.OrderItem
	if err := tx.Where("order_id = ?", orderID).Find(&items).Error; err != nil {
		return err
	}
	for _, item := range items {
		var food models.SurplusFood
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ?", item.SurplusFoodID).First(&food).Error; err != nil {
			return err
		}
		food.QuantityRemaining += item.Quantity
		if food.ExpiryTime.After(now) && food.PickupEndTime.After(now) && food.QuantityRemaining > 0 {
			food.Status = models.StatusActive
		} else {
			food.Status = models.StatusExpired
		}
		if err := tx.Save(&food).Error; err != nil {
			return err
		}
	}
	return nil
}

func parseGatewayAmount(raw string) (int64, error) {
	var amount float64
	if _, err := fmt.Sscanf(strings.TrimSpace(raw), "%f", &amount); err != nil {
		return 0, err
	}
	if amount < 0 || math.IsNaN(amount) || math.IsInf(amount, 0) {
		return 0, errors.New("invalid payment amount")
	}
	return int64(math.Round(amount)), nil
}
