package services

import (
	"backend/dto"
	"backend/repositories"
	"backend/utils"
	"errors"
)

func GetSurplusFoods(req dto.SurplusFoodRequest) ([]dto.SurplusFoodResponse, error) {
	foods, err := repositories.FindSurplusFoods(req)
	if err != nil {
		return nil, errors.New("failed to fetch surplus foods")
	}
	response := make([]dto.SurplusFoodResponse, 0, len(foods))
	for _, food := range foods {
		response = append(response, mapSurplusFoodResponse(food))
	}
	return response, nil
}

func GetFoodDetailService(foodID string, userLat float64, userLon float64) (dto.FoodDetailResponse, error) {
	food, err := repositories.GetFoodWithLocation(foodID)
	if err != nil {
		return dto.FoodDetailResponse{}, err
	}
	reviews, err := repositories.GetReviewsByFoodID(foodID)
	if err != nil {
		return dto.FoodDetailResponse{}, err
	}

	var distancePtr *float64
	if userLat >= -90 && userLat <= 90 && userLon >= -180 && userLon <= 180 && (userLat != 0 || userLon != 0) {
		distance := utils.CalculateDistance(userLat, userLon, food.BusinessLocation.Latitude, food.BusinessLocation.Longitude)
		distancePtr = &distance
	}

	reviewResponses := make([]dto.ReviewResponse, 0, len(reviews))
	sumRating := 0
	for _, review := range reviews {
		sumRating += review.Rating
		reviewResponses = append(reviewResponses, dto.ReviewResponse{
			ReviewerName: review.User.FullName,
			ReviewDate: review.CreatedAt.Format("2006-01-02"),
			Rating: review.Rating,
			Comment: review.Comment,
		})
	}
	averageRating := 0.0
	if len(reviews) > 0 {
		averageRating = float64(sumRating) / float64(len(reviews))
	}

	location := food.BusinessLocation
	return dto.FoodDetailResponse{
		SurplusFoodID: food.ID,
		SurplusFoodName: food.Title,
		PackageCategory: string(food.PackageCategory),
		EstimatedPortions: food.EstimatedPortions,
		AllergenInfo: food.AllergenInfo,
		Description: food.Description,
		BusinessName: location.Business.BusinessName,
		DistanceKM: distancePtr,
		OriginalPrice: food.OriginalPrice,
		DiscountPrice: food.DiscountPrice,
		QuantityRemaining: food.QuantityRemaining,
		ExpiryTime: food.ExpiryTime,
		Pickup: dto.PickupLocationResponse{
			BusinessLocationID: location.ID,
			Address: location.Address,
			City: location.City,
			Province: location.Province,
			PostalCode: location.PostalCode,
			PickupStartTime: food.PickupStartTime,
			PickupEndTime: food.PickupEndTime,
		},
		Latitude: location.Latitude,
		Longitude: location.Longitude,
		TotalReviewers: len(reviews),
		AverageRating: averageRating,
		Reviews: reviewResponses,
	}, nil
}
