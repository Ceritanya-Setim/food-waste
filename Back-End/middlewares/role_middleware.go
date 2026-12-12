package middlewares

import (
	"backend/database"
	"backend/models"
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func MerchantOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		role := c.MustGet("role").(string)
		if role != string(models.RoleMerchant) {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "Only merchant can access this endpoint",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

func CustomerOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		role := c.MustGet("role").(string)
		// Accept the previous "consumer" claim for sessions issued by older builds.
		// New registrations and newly issued JWTs always use the canonical "customer" role.
		if role != string(models.RoleCustomer) && role != "consumer" {
			c.JSON(http.StatusForbidden, gin.H{
				"error": "Only customer can access this endpoint",
			})
			c.Abort()
			return
		}

		userID, ok := c.Get("user_id")
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Customer account is inactive"})
			c.Abort()
			return
		}
		var user models.User
		err := database.DB.Select("id").Where("id = ?", userID).First(&user).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Customer account is inactive"})
			c.Abort()
			return
		}
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify customer account"})
			c.Abort()
			return
		}
		c.Next()
	}
}
