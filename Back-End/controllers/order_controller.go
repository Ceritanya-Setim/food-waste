package controllers

import (
	"backend/dto"
	"backend/services"
	"backend/utils"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func CreateOrder(c *gin.Context) {

	var req dto.OrderRequest

	if err := c.ShouldBindJSON(&req); err != nil {

		utils.ErrorResponse(
			c,
			http.StatusBadRequest,
			err.Error(),
		)
		return
	}

	userID := c.MustGet("user_id").(string)

	response, err := services.CreateOrder(
		userID,
		req,
	)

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
		http.StatusCreated,
		"Order created successfully",
		response,
	)
}

func GetOrderHistory(c *gin.Context) {

	userID := c.MustGet("user_id").(string)

	var req dto.OrderHistoryRequest

	if err := c.ShouldBindQuery(&req); err != nil {

		utils.ErrorResponse(
			c,
			http.StatusBadRequest,
			err.Error(),
		)
		return
	}

	response, err := services.GetOrderHistory(
		userID,
		req,
	)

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
		"Order history fetched successfully",
		response,
	)
}

func GetMerchantNotification(c *gin.Context) {
	merchantID := c.MustGet("user_id").(string)
	response, err := services.GetMerchantNotifications(merchantID)

	if err != nil {
		utils.ErrorResponse(
			c,
			http.StatusInternalServerError,
			err.Error(),
		)
		return
	}

	utils.SuccessResponse(
		c,
		http.StatusOK,
		"Merchant notifications fetched successfully",
		response,
	)

}

func ConfirmMerchantPickup(c *gin.Context) {
	var req dto.MerchantPickupConfirmationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "pickup_code is required")
		return
	}

	if _, err := uuid.Parse(c.Param("id")); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "invalid order id")
		return
	}

	merchantID := c.MustGet("user_id").(string)
	response, err := services.ConfirmMerchantPickup(merchantID, c.Param("id"), req.PickupCode)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrMerchantOrderNotFound):
			utils.ErrorResponse(c, http.StatusNotFound, err.Error())
		case errors.Is(err, services.ErrInvalidPickupCode):
			utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		case errors.Is(err, services.ErrOrderNotReadyForPickup):
			utils.ErrorResponse(c, http.StatusConflict, err.Error())
		default:
			utils.ErrorResponse(c, http.StatusInternalServerError, "failed to confirm pickup")
		}
		return
	}

	utils.SuccessResponse(c, http.StatusOK, "Pickup confirmed successfully", response)
}
