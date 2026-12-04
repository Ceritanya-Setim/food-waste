package dto

import "time"

type SurplusFoodResponse struct {
	ID string `json:"id"`
	ImageURL string `json:"image-url"`
	Title string `json:"title"`
	Description string `json:"description"`
	PackageCategory string `json:"package_category"`
	EstimatedPortions *int `json:"estimated_portions"`
	AllergenInfo *string `json:"allergen_info"`
	OriginalPrice int `json:"original_price"`
	DiscountPrice int `json:"discount_price"`
	PickupStartTime time.Time `json:"pickup_start_time"`
	PickupEndTime time.Time `json:"pickup_end_time"`
	ExpiryTime time.Time `json:"expiry_time"`
	Status string `json:"status"`
	BusinessName string `json:"business_name"`
	BusinessCategory string `json:"business_category"`
	Category string `json:"category"` // Deprecated alias for business_category.
	City string `json:"city"`
}
