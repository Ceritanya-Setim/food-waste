package services

import (
	"backend/database"
	"backend/models"
	"log"
	"time"

	"gorm.io/gorm/clause"
)

// StartPendingPaymentExpiryWorker releases package reservations for unpaid
// Customer orders after their payment deadline. It does not touch Merchant data.
func StartPendingPaymentExpiryWorker() {
	ticker := time.NewTicker(time.Minute)
	go func() {
		defer ticker.Stop()
		for range ticker.C {
			if err := expirePendingPaymentOrders(); err != nil {
				log.Printf("customer order expiry worker: %v", err)
			}
		}
	}()
}

func expirePendingPaymentOrders() error {
	now := time.Now()
	tx := database.DB.Begin()
	if tx.Error != nil {
		return tx.Error
	}
	defer tx.Rollback()

	var orders []models.Order
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE", Options: "SKIP LOCKED"}).
		Where("status = ? AND payment_deadline IS NOT NULL AND payment_deadline <= ?", models.OrderPendingPayment, now).
		Find(&orders).Error; err != nil {
		return err
	}

	for _, order := range orders {
		var items []models.OrderItem
		if err := tx.Where("order_id = ?", order.ID).Find(&items).Error; err != nil {
			return err
		}

		for _, item := range items {
			var food models.SurplusFood
			err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Where("id = ?", item.SurplusFoodID).First(&food).Error
			if err != nil {
				return err
			}
			food.QuantityRemaining += item.Quantity
			if !food.ExpiryTime.After(now) {
				food.Status = models.StatusExpired
			} else if food.QuantityRemaining > 0 {
				food.Status = models.StatusActive
			}
			if err := tx.Save(&food).Error; err != nil {
				return err
			}
		}

		order.Status = models.OrderExpired
		if err := tx.Save(&order).Error; err != nil {
			return err
		}
		if err := tx.Model(&models.Payments{}).
			Where("order_id = ? AND payment_status = ?", order.ID, models.StatusPending).
			Updates(map[string]interface{}{"payment_status": models.PaymentStatusExpired, "expired_at": now}).Error; err != nil {
			return err
		}
	}

	return tx.Commit().Error
}
