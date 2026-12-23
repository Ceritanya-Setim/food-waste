package dto

import "time"

type MerchantPickupConfirmationResponse struct {
	OrderID    string     `json:"order_id"`
	Status     string     `json:"status"`
	PickedUpAt *time.Time `json:"picked_up_at"`
}
