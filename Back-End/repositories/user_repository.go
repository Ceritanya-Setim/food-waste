package repositories

import (
	"backend/database"
	"backend/models"
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var ErrUserHasActiveOrders = errors.New("user has active orders")

func FindUserByEmail(email string) (models.User, error) {
	var user models.User

	err := database.DB.
		Where("email = ?", email).
		First(&user).
		Error

	return user, err
}

func CreateUser(
	tx *gorm.DB,
	user *models.User,
) error {

	return tx.Create(user).Error
}

func FindUserByID(
	userID string,
) (models.User, error) {

	var user models.User

	err := database.DB.
		Where("id = ?", userID).
		First(&user).
		Error

	return user, err
}

func UpdateUser(
	user *models.User,
	updates map[string]interface{},
) error {

	return database.DB.
		Model(user).
		Updates(updates).
		Error
}

func AnonymizeCustomerAccount(userID, passwordHash string) (string, error) {
	var profileImageURL string
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		var user models.User
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("id = ?", userID).
			First(&user).Error; err != nil {
			return err
		}

		activeStatuses := []models.OrderStatus{
			models.OrderPendingPayment,
			models.OrderPaid,
			models.OrderReadyForPickup,
			models.OrderPending,
			models.OrderRefundPending,
		}
		var activeOrders int64
		if err := tx.Model(&models.Order{}).
			Where("user_id = ? AND status IN ?", userID, activeStatuses).
			Count(&activeOrders).Error; err != nil {
			return err
		}
		if activeOrders > 0 {
			return ErrUserHasActiveOrders
		}

		profileImageURL = user.ProfileImageURL
		uniqueEmail := "deleted+" + uuid.NewString() + "@foodsave.invalid"
		updates := map[string]interface{}{
			"full_name":         "Akun FoodSave dihapus",
			"email":             uniqueEmail,
			"phone_number":      "",
			"profile_image_url": "",
			"password_hash":     passwordHash,
			"is_verified":       false,
		}
		if err := tx.Model(&user).Updates(updates).Error; err != nil {
			return err
		}
		return tx.Delete(&user).Error
	})
	return profileImageURL, err
}

func CheckEmailExists(
	email string,
) (bool, error) {

	var user models.User

	err := database.DB.
		Where("email = ?", email).
		First(&user).
		Error

	if err == nil {
		return true, nil
	}

	if errors.Is(
		err,
		gorm.ErrRecordNotFound,
	) {
		return false, nil
	}

	return false, err
}
