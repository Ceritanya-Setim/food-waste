package dto

import "time"

type ReviewResponse struct {
	ReviewerName string `json:"reviewer_name"`
	ReviewDate string `json:"reviewer_date"`
	Rating int `json:"rating"`
	Comment string `json:"comment"`
}

type PickupLocationResponse struct {
	BusinessLocationID string `json:"business_location_id"`
	Address string `json:"address"`
	City string `json:"city"`
	Province string `json:"province"`
	PostalCode string `json:"postal_code"`
	PickupStartTime time.Time `json:"pickup_start_time"`
	PickupEndTime time.Time `json:"pickup_end_time"`
}

type FoodDetailResponse struct {
	SurplusFoodID string `json:"id"`
	SurplusFoodName string `json:"surplus_food_name"`
	PackageCategory string `json:"package_category"`
	EstimatedPortions *int `json:"estimated_portions"`
	AllergenInfo *string `json:"allergen_info"`
	Description string `json:"description"`
	BusinessName string `json:"business_name"`
	DistanceKM *float64 `json:"distance_km,omitempty"`
	OriginalPrice int `json:"original_price"`
	DiscountPrice int `json:"discount_price"`
	QuantityRemaining int `json:"quantity_remaining"`
	ExpiryTime time.Time `json:"expiry_time"`
	Pickup PickupLocationResponse `json:"pickup"`
	Latitude float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
	TotalReviewers int `json:"total_reviewer"`
	AverageRating float64 `json:"average_rating"`
	Reviews []ReviewResponse `json:"reviews"`
}
