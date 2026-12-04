package repositories

import (
	"backend/database"
	"backend/dto"
	"backend/models"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

func FindSurplusFoods(req dto.SurplusFoodRequest) ([]models.SurplusFood, error) {
	var foods []models.SurplusFood
	query := database.DB.Model(&models.SurplusFood{}).
		Joins("JOIN business_locations ON business_locations.id = surplus_foods.business_location_id").
		Joins("JOIN businesses ON businesses.id = business_locations.business_id").
		Preload("BusinessLocation").
		Preload("BusinessLocation.Business").
		Where("surplus_foods.status = ?", models.StatusActive).
		Where("surplus_foods.quantity_remaining > 0").
		Where("surplus_foods.expiry_time > ?", time.Now())

	if req.Keyword != "" {
		query = query.Where("(surplus_foods.title ILIKE ? OR surplus_foods.description ILIKE ?)", "%"+req.Keyword+"%", "%"+req.Keyword+"%")
	}
	if req.Category != "" {
		query = query.Where("LOWER(surplus_foods.package_category) = LOWER(?)", req.Category)
	}
	if req.Price > 0 {
		query = query.Where("surplus_foods.discount_price <= ?", req.Price)
	}
	if req.City != "" {
		query = query.Where("business_locations.city ILIKE ?", "%"+req.City+"%")
	}

	switch req.Filter {
	case "special-promo":
		query = query.Where("surplus_foods.discount_price < surplus_foods.original_price").Order("(surplus_foods.original_price - surplus_foods.discount_price) DESC")
	case "newest":
		query = query.Order("surplus_foods.created_at DESC")
	case "popularity":
		query = query.Joins("LEFT JOIN reviews ON reviews.surplus_food_id = surplus_foods.id AND reviews.deleted_at IS NULL").
			Select("surplus_foods.*").Group("surplus_foods.id").
			Order("COALESCE(AVG(reviews.rating), 0) DESC, COUNT(reviews.id) DESC")
	case "closest":
		if req.Lat >= -90 && req.Lat <= 90 && req.Lon >= -180 && req.Lon <= 180 && (req.Lat != 0 || req.Lon != 0) {
			query = query.Order(clause.Expr{SQL: "6371 * 2 * ASIN(SQRT(POWER(SIN(RADIANS(business_locations.latitude - ?) / 2), 2) + COS(RADIANS(?)) * COS(RADIANS(business_locations.latitude)) * POWER(SIN(RADIANS(business_locations.longitude - ?) / 2), 2)))", Vars: []interface{}{req.Lat, req.Lat, req.Lon}})
		}
	}

	err := query.Find(&foods).Error
	return foods, err
}

func CreateSurplusFood(food *models.SurplusFood) error {
	return database.DB.Create(food).Error
}

func UpdateSurplusFood(food *models.SurplusFood) error {
	return database.DB.Save(food).Error
}

func DeleteSurplusFood(food *models.SurplusFood) error {
	return database.DB.Delete(food).Error
}

// UpdateSurplusFoodTx keeps stock mutations inside the caller's transaction.
func UpdateSurplusFoodTx(tx *gorm.DB, food *models.SurplusFood) error {
	return tx.Save(food).Error
}
