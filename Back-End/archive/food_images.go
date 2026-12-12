package seeders

import "backend/models"

type FoodImage struct {
	models.BaseModel
	SurplusFoodID string             `gorm:"type:uuid; not null"`
	SurplusFood   models.SurplusFood `gorm:"foreignKey:SurplusFoodID;references:ID"`
	ImageURL      string             `gorm:"type:text; not null"`
}

func (FoodImage) TableName() string {
	return "food_images"
}
