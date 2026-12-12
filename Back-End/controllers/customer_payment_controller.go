package controllers

import (
	"backend/dto"
	"backend/services"
	"backend/utils"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CreateCustomerPayment(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	response, err := services.CreateCustomerPayment(userID, c.Param("id"))
	if err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}
	utils.SuccessResponse(c, http.StatusCreated, "Payment initialized successfully", response)
}

func GetCustomerPayment(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	response, err := services.GetCustomerPayment(userID, c.Param("id"))
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, err.Error())
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "Payment fetched successfully", response)
}

// Midtrans webhook is public by design; the service verifies the transaction
// against Midtrans using the server key before updating any local records.
func MidtransWebhook(c *gin.Context) {
	var notification dto.MidtransNotification
	if err := c.ShouldBindJSON(&notification); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "invalid payment notification")
		return
	}
	if err := services.HandleMidtransNotification(notification); err != nil {
		utils.ErrorResponse(c, http.StatusBadGateway, err.Error())
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "notification processed"})
}

func CancelCustomerOrder(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	if err := services.CancelCustomerOrder(userID, c.Param("id")); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "Order cancelled successfully", nil)
}
