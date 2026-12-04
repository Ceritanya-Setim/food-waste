package controllers

import (
	"backend/dto"
	"backend/services"
	"backend/utils"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CreateCustomerReview(c *gin.Context) {
	var req dto.CustomerReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}

	userID := c.MustGet("user_id").(string)
	orderID := c.Param("id")
	orderItemID := c.Param("itemId")
	if err := services.CreateCustomerReview(userID, orderID, orderItemID, req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, err.Error())
		return
	}
	utils.SuccessResponse(c, http.StatusCreated, "Review created successfully", nil)
}
