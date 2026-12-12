package services

import (
	"backend/models"
	"testing"
)

func TestPickupCodeMatches(t *testing.T) {
	tests := []struct {
		name     string
		expected string
		provided string
		want     bool
	}{
		{name: "exact code", expected: "PICKUP-AB12CD34", provided: "PICKUP-AB12CD34", want: true},
		{name: "case and surrounding whitespace", expected: "PICKUP-AB12CD34", provided: " pickup-ab12cd34 ", want: true},
		{name: "wrong code", expected: "PICKUP-AB12CD34", provided: "PICKUP-XXXXXXXX", want: false},
		{name: "empty code", expected: "PICKUP-AB12CD34", provided: " ", want: false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := pickupCodeMatches(tt.expected, tt.provided); got != tt.want {
				t.Fatalf("pickupCodeMatches() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestValidatePickupTransition(t *testing.T) {
	if err := validatePickupTransition(models.OrderReadyForPickup); err != nil {
		t.Fatalf("ready order should be confirmable: %v", err)
	}
	if err := validatePickupTransition(models.OrderPendingPayment); err != ErrOrderNotReadyForPickup {
		t.Fatalf("pending order should not be confirmable, got %v", err)
	}
}
