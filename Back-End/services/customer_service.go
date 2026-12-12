package services

import (
	"backend/dto"
	"backend/repositories"
	"backend/utils"
	"errors"
	"mime/multipart"
	"strings"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var (
	ErrCustomerHasActiveOrders = errors.New("Selesaikan atau batalkan pesanan yang masih berjalan sebelum menghapus akun.")
	ErrCustomerAccountNotFound = errors.New("user not found")
)

func GetCustomerProfileService(
	userID string,
) (dto.CustomerProfileResponse, error) {

	user, err := repositories.
		FindUserByID(userID)

	if err != nil {

		return dto.CustomerProfileResponse{},
			errors.New("user not found")
	}

	return dto.CustomerProfileResponse{
		FullName:        user.FullName,
		Email:           user.Email,
		PhoneNumber:     user.PhoneNumber,
		Role:            string(user.Role),
		ProfileImageURL: user.ProfileImageURL,
		RegisteredSince: user.CreatedAt.Format("2006-01-02"),
		LastUpdated:     user.UpdatedAt.Format("2006-01-02"),
	}, nil
}

func UpdateCustomerProfileService(
	userID string,
	req dto.EditProfileRequest,
	file *multipart.FileHeader,
) (dto.CustomerProfileResponse, error) {

	user, err := repositories.
		FindUserByID(userID)

	if err != nil {
		return dto.CustomerProfileResponse{},
			errors.New("user not found")
	}

	if file != nil {
		imageURL, err := utils.SaveImage(file, "profile")
		if err != nil {
			return dto.CustomerProfileResponse{},
				err
		}
		req.ProfileImageURL = strings.TrimPrefix(imageURL, "http://localhost:5000")
	}

	updates := map[string]interface{}{}

	if req.FullName != "" {
		updates["full_name"] = req.FullName
	}

	if req.PhoneNumber != "" {
		updates["phone_number"] = req.PhoneNumber
	}

	if req.ProfileImageURL != "" {
		updates["profile_image_url"] = req.ProfileImageURL
	}

	if req.Password != "" {

		hash, err := utils.HashPassword(
			req.Password,
		)

		if err != nil {

			return dto.CustomerProfileResponse{},
				errors.New(
					"failed to hash password",
				)
		}

		updates["password_hash"] = hash
	}

	if len(updates) == 0 {

		return dto.CustomerProfileResponse{},
			errors.New(
				"no data to update",
			)
	}

	if err := repositories.UpdateUser(
		&user,
		updates,
	); err != nil {

		return dto.CustomerProfileResponse{},
			errors.New(
				"failed to update profile",
			)
	}

	return GetCustomerProfileService(
		userID,
	)
}

func DeleteCustomerAccountService(userID string) (bool, error) {
	passwordHash, err := utils.HashPassword(uuid.NewString())
	if err != nil {
		return false, errors.New("failed to secure deleted account")
	}

	profileImageURL, err := repositories.AnonymizeCustomerAccount(userID, passwordHash)
	if errors.Is(err, repositories.ErrUserHasActiveOrders) {
		return false, ErrCustomerHasActiveOrders
	}
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return false, ErrCustomerAccountNotFound
	}
	if err != nil {
		return false, errors.New("failed to anonymize customer account")
	}

	if profileImageURL != "" {
		if err := utils.RemoveStoredProfileImage(profileImageURL); err != nil {
			return true, nil
		}
	}
	return false, nil
}
