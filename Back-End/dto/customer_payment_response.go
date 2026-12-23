package dto

import "time"

type CustomerPaymentResponse struct {
	PaymentID      string     `json:"payment_id"`
	Provider       string     `json:"provider"`
	Status         string     `json:"status"`
	PaymentToken   string     `json:"payment_token,omitempty"`
	RedirectURL    string     `json:"redirect_url,omitempty"`
	PaymentDeadline *time.Time `json:"payment_deadline,omitempty"`
}

type MidtransNotification struct {
	OrderID string `json:"order_id" binding:"required"`
}
