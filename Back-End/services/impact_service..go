package services

import (
	"backend/dto"
	"backend/repositories"
)

func GetImpactService(userID string) (
	dto.ImpactResponse,
	error,
) {

	stats, err := repositories.GetImpactStats(userID)

	if err != nil {

		return dto.ImpactResponse{},
			err
	}

	return dto.ImpactResponse{
		FoodsSaved:     stats.FoodsSaved,
		MoneySaved:     stats.MoneySaved,
		CompletedOrder: stats.CompletedOrder,
	}, nil
}
