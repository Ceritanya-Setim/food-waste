package services

import "testing"

func TestParseGatewayAmount(t *testing.T) {
	tests := []struct {
		name string
		raw string
		want int64
		wantErr bool
	}{
		{name: "whole rupiah", raw: "20000.00", want: 20000},
		{name: "decimal amount rounds to rupiah", raw: "12500.4", want: 12500},
		{name: "invalid amount", raw: "not-a-number", wantErr: true},
		{name: "negative amount", raw: "-1", wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := parseGatewayAmount(tt.raw)
			if (err != nil) != tt.wantErr {
				t.Fatalf("parseGatewayAmount() error = %v, wantErr %v", err, tt.wantErr)
			}
			if !tt.wantErr && got != tt.want {
				t.Fatalf("parseGatewayAmount() = %d, want %d", got, tt.want)
			}
		})
	}
}
