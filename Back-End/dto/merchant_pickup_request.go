package dto

type MerchantPickupConfirmationRequest struct {
	PickupCode string `json:"pickup_code" binding:"required,max=100"`
}
