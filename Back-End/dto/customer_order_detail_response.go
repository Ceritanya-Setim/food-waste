package dto

import "time"

type CustomerOrderDetailItem struct {
	OrderItemID string `json:"order_item_id"`
	SurplusFoodID string `json:"surplus_food_id"`
	PackageName string `json:"package_name"`
	PackageCategory string `json:"package_category"`
	Quantity int `json:"quantity"`
	UnitPrice int `json:"unit_price"`
	Subtotal int `json:"subtotal"`
}

type CustomerOrderDetailResponse struct {
	OrderID string `json:"order_id"`
	Status string `json:"status"`
	PickupCode string `json:"pickup_code"`
	TotalPrice int `json:"total_price"`
	OrderTime time.Time `json:"order_time"`
	PaymentDeadline *time.Time `json:"payment_deadline,omitempty"`
	PickupTime time.Time `json:"pickup_time"`
	PickupDeadline *time.Time `json:"pickup_deadline,omitempty"`
	PickedUpAt *time.Time `json:"picked_up_at,omitempty"`
	BusinessName string `json:"business_name"`
	PickupAddress string `json:"pickup_address"`
	PickupCity string `json:"pickup_city"`
	PickupProvince string `json:"pickup_province"`
	PickupPostalCode string `json:"pickup_postal_code"`
	Items []CustomerOrderDetailItem `json:"items"`
}
