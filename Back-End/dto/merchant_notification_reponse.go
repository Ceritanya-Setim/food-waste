package dto

import "time"

type MerchantNotificationResponse struct {
	OrderID        string     `json:"id"`
	CustomerName   string     `json:"name"`
	TotalPrice     int        `json:"total_price"`
	OrderTime      time.Time  `json:"order_time"`
	PickupTime     time.Time  `json:"pickup_time"`
	PickupDeadline *time.Time `json:"pickup_deadline,omitempty"`
	PickedUpAt     *time.Time `json:"picked_up_at,omitempty"`
	Status         string     `json:"status"`
}
