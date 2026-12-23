package repositories

import (
	"backend/database"
	"backend/models"
)

type ImpactStats struct {
	FoodsSaved     int
	MoneySaved     int
	CompletedOrder int
}

func GetImpactStats(userID string) (
	ImpactStats,
	error,
) {

	var stats ImpactStats

	if err := database.DB.
		Table("order_items").
		Select(`
			COALESCE(
				SUM(order_items.quantity),
				0
			)
		`).
		Joins(`
			JOIN orders
			ON orders.id = order_items.order_id
		`).
		Where(
			"orders.user_id = ? AND orders.status = ?",
			userID,
			models.OrderPickedUp,
		).
		Scan(&stats.FoodsSaved).
		Error; err != nil {

		return ImpactStats{}, err
	}

	if err := database.DB.
		Table("order_items").
		Select(`
			COALESCE(
				SUM(
					(
						COALESCE(order_items.original_price_snapshot, surplus_foods.original_price)
						-
						order_items.price_per_item
					)
					*
					order_items.quantity
				),
				0
			)
		`).
		Joins(`
			JOIN orders
			ON orders.id = order_items.order_id
		`).
		Joins(`
			JOIN surplus_foods
			ON surplus_foods.id =
			order_items.surplus_food_id
		`).
		Where(
			"orders.user_id = ? AND orders.status = ?",
			userID,
			models.OrderPickedUp,
		).
		Scan(&stats.MoneySaved).
		Error; err != nil {

		return ImpactStats{}, err
	}

	var completedOrders int64

	if err := database.DB.
		Table("orders").
		Where(
			"user_id = ? AND status = ?",
			userID,
			models.OrderPickedUp,
		).
		Count(&completedOrders).
		Error; err != nil {

		return ImpactStats{}, err
	}

	stats.CompletedOrder =
		int(completedOrders)

	return stats, nil
}
