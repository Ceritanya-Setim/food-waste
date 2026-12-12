package models

import "time"

type PaymentMethod string

const (
	MethodGopay PaymentMethod = "gopay"
	MethodDana PaymentMethod = "dana"
	MethodBankTransfer PaymentMethod = "bank_transfer"
	MethodMidtrans PaymentMethod = "midtrans"
	MethodXendit PaymentMethod = "xendit"
)

type PaymentStatus string

const (
	StatusPending PaymentStatus = "pending"
	StatusSuccess PaymentStatus = "success"
	StatusFailed PaymentStatus = "failed"
	PaymentStatusExpired PaymentStatus = "expired"
	PaymentStatusRefunded PaymentStatus = "refunded"
)

type Payments struct {
	BaseModel
	OrderID string `gorm:"type:uuid;not null"`
	Order Order `gorm:"foreignKey:OrderID;references:ID"`
	PaymentMethod PaymentMethod `gorm:"type:varchar(50);not null"`
	PaymentStatus PaymentStatus `gorm:"type:varchar(50);not null"`
	TransactionReference string `gorm:"type:varchar(255);not null"`
	PaymentProvider *string `gorm:"type:varchar(50)"`
	ProviderTransactionID *string `gorm:"type:varchar(255)"`
	ProviderReference *string `gorm:"type:varchar(255)"`
	PaymentToken *string `gorm:"type:text"`
	PaymentURL *string `gorm:"type:text"`
	PaymentDeadline *time.Time
	PaidAt time.Time `gorm:"default:null"`
	FailedAt *time.Time
	ExpiredAt *time.Time
	RefundedAt *time.Time
}
