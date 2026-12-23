package controllers

import (
	"backend/dto"
	"backend/services"
	"backend/utils"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetCustomerProfile(c *gin.Context) {

	userID := c.MustGet("user_id").(string)

	response, err := services.GetCustomerProfileService(userID)

	if err != nil {

		utils.ErrorResponse(
			c,
			http.StatusNotFound,
			err.Error(),
		)
		return
	}

	utils.SuccessResponse(
		c,
		http.StatusOK,
		"Customer profile fetched successfully",
		response,
	)
}

func UpdateCustomerProfile(c *gin.Context) {

	userID := c.MustGet("user_id").(string)

	var req dto.EditProfileRequest

	if err := c.ShouldBind(&req); err != nil {

		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	file, _ := c.FormFile("profile_image")

	response, err := services.UpdateCustomerProfileService(userID, req, file)
	if err != nil {

		utils.ErrorResponse(
			c,
			http.StatusBadRequest,
			err.Error(),
		)
		return
	}

	utils.SuccessResponse(
		c,
		http.StatusOK,
		"Customer profile updated successfully",
		response,
	)
}

func DeleteCustomerAccount(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	imageCleanupPending, err := services.DeleteCustomerAccountService(userID)
	switch {
	case errors.Is(err, services.ErrCustomerHasActiveOrders):
		utils.ErrorResponse(c, http.StatusConflict, err.Error())
	case errors.Is(err, services.ErrCustomerAccountNotFound):
		utils.ErrorResponse(c, http.StatusNotFound, err.Error())
	case err != nil:
		utils.ErrorResponse(c, http.StatusInternalServerError, err.Error())
	case imageCleanupPending:
		utils.SuccessResponse(c, http.StatusOK, "Customer account anonymized, but profile image cleanup is pending", gin.H{
			"profile_image_cleanup_pending": true,
		})
	default:
		utils.SuccessResponse(c, http.StatusOK, "Customer account anonymized successfully", nil)
	}
}
