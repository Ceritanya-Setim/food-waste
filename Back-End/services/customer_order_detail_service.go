package services

import (
	"backend/database"
	"backend/dto"
	"backend/models"
	"errors"
)

func GetCustomerOrderDetail(userID, orderID string) (dto.CustomerOrderDetailResponse, error) {
	var order models.Order
	if err := database.DB.Preload("BusinessLocation.Business").
		Where("id = ? AND user_id = ?", orderID, userID).
		First(&order).Error; err != nil {
		return dto.CustomerOrderDetailResponse{}, errors.New("order not found")
	}

	var items []models.OrderItem
	if err := database.DB.Preload("SurplusFood").Where("order_id = ?", order.ID).Find(&items).Error; err != nil {
		return dto.CustomerOrderDetailResponse{}, err
	}

	responseItems := make([]dto.CustomerOrderDetailItem, 0, len(items))
	for _, item := range items {
		name := item.SurplusFood.Title
		category := string(item.SurplusFood.PackageCategory)
		unitPrice := item.PricePerItem
		if item.PackageNameSnapshot != nil {
			name = *item.PackageNameSnapshot
		}
		if item.PackageCategorySnapshot != nil {
			category = *item.PackageCategorySnapshot
		}
		if item.UnitPriceSnapshot != nil {
			unitPrice = *item.UnitPriceSnapshot
		}
		responseItems = append(responseItems, dto.CustomerOrderDetailItem{
			OrderItemID: item.ID,
			SurplusFoodID: item.SurplusFoodID,
			PackageName: name,
			PackageCategory: category,
			Quantity: item.Quantity,
			UnitPrice: unitPrice,
			Subtotal: item.Subtotal,
		})
	}

	location := order.BusinessLocation
	return dto.CustomerOrderDetailResponse{
		OrderID: order.ID,
		Status: string(order.Status),
		PickupCode: order.PickupCode,
		TotalPrice: order.TotalPrice,
		OrderTime: order.OrderTime,
		PaymentDeadline: order.PaymentDeadline,
		PickupTime: order.PickupTime,
		PickupDeadline: order.PickupDeadline,
		PickedUpAt: order.PickedUpAt,
		BusinessName: location.Business.BusinessName,
		PickupAddress: location.Address,
		PickupCity: location.City,
		PickupProvince: location.Province,
		PickupPostalCode: location.PostalCode,
		Items: responseItems,
	}, nil
}
