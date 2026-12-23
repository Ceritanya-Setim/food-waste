package controllers

import (
	"backend/services"
	"backend/utils"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetCustomerOrderDetail(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	orderID := c.Param("id")
	response, err := services.GetCustomerOrderDetail(userID, orderID)
	if err != nil {
		utils.ErrorResponse(c, http.StatusNotFound, err.Error())
		return
	}
	utils.SuccessResponse(c, http.StatusOK, "Customer order detail fetched successfully", response)
}
