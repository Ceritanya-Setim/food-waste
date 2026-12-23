package models

import "time"

type OrderStatus string

const (
	OrderPendingPayment OrderStatus = "pending_payment"
	OrderPaid OrderStatus = "paid"
	OrderReadyForPickup OrderStatus = "ready_for_pickup"
	OrderPickedUp OrderStatus = "picked_up"
	OrderCompleted OrderStatus = "completed" // Legacy status; new orders must not start completed.
	OrderCancelled OrderStatus = "cancelled"
	OrderExpired OrderStatus = "expired"
	OrderRefundPending OrderStatus = "refund_pending"
	OrderRefunded OrderStatus = "refunded"
	OrderPending OrderStatus = "pending" // Legacy value retained for existing records.
)

type Order struct {
	BaseModel
	UserID string `gorm:"type:uuid;not null"`
	User User `gorm:"foreignKey:UserID;references:ID"`
	BusinessLocationID string `gorm:"type:uuid;not null"`
	BusinessLocation BusinessLocation `gorm:"foreignKey:BusinessLocationID;references:ID"`
	TotalPrice int `gorm:"not null"`
	Status OrderStatus `gorm:"type:varchar(50);not null"`
	PickupCode string `gorm:"type:varchar(100);unique;not null"`
	OrderTime time.Time `gorm:"not null"`
	PickupTime time.Time `gorm:"not null"`
	PaymentDeadline *time.Time
	PickupDeadline *time.Time
	PickedUpAt *time.Time
	CancelledAt *time.Time
	CancellationReason *string `gorm:"type:text"`
}
