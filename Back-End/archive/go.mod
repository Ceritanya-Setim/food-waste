module backend/archive

go 1.25.0

require (
	backend v0.0.0
	github.com/google/uuid v1.6.0
	golang.org/x/crypto v0.48.0
	gorm.io/gorm v1.31.1
)

require (
	github.com/jinzhu/inflection v1.0.0 // indirect
	github.com/jinzhu/now v1.1.5 // indirect
	golang.org/x/text v0.34.0 // indirect
)

replace backend => ..
