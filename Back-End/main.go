package main

import (
	"backend/database"
	"backend/routes"
	"backend/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func main() {
	database.Connect()
	r := gin.Default()
	r.Use(corsMiddleware())
	routes.SetupRoutes(r)
	services.StartPendingPaymentExpiryWorker()
	r.Run(":5000")
}