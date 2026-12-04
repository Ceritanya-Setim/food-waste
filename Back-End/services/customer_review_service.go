package services

import (
	"backend/database"
	"backend/dto"
	"backend/models"
	"errors"

	"gorm.io/gorm/clause"
)

// CreateCustomerReview only permits reviews for an order whose pickup has been confirmed.
func CreateCustomerReview(userID, orderID, orderItemID string, req dto.CustomerReviewRequest) error {
	if req.Rating < 1 || req.Rating > 5 {
		return errors.New("rating must be between 1 and 5")
	}

	tx := database.DB.Begin()
	if tx.Error != nil {
		return errors.New("failed to start review transaction")
	}
	defer tx.Rollback()

	var order models.Order
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
		Where("id = ? AND user_id = ?", orderID, userID).
		First(&order).Error; err != nil {
		return errors.New("order not found")
	}
	if order.Status != models.OrderPickedUp {
		return errors.New("review is available only after pickup is confirmed")
	}

	var item models.OrderItem
	if err := tx.Where("id = ? AND order_id = ?", orderItemID, orderID).First(&item).Error; err != nil {
		return errors.New("order item not found")
	}

	var existing int64
	if err := tx.Model(&models.Reviews{}).
		Where("order_id = ? AND surplus_food_id = ? AND user_id = ?", orderID, item.SurplusFoodID, userID).
		Count(&existing).Error; err != nil {
		return err
	}
	if existing > 0 {
		return errors.New("this package has already been reviewed for the order")
	}

	review := models.Reviews{
		OrderID: orderID,
		SurplusFoodID: item.SurplusFoodID,
		UserID: userID,
		Rating: req.Rating,
		Comment: req.Comment,
	}
	if err := tx.Create(&review).Error; err != nil {
		return errors.New("failed to create review")
	}
	return tx.Commit().Error
}
