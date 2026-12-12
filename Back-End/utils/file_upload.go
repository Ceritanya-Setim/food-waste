package utils

import (
	"errors"
	"io"
	"mime/multipart"
	"net/url"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
)

func SaveImage(
	file *multipart.FileHeader,
	location string,
) (
	string,
	error,
) {

	if file == nil {
		return "", nil
	}

	if file.Size >
		5*1024*1024 {

		return "",
			errors.New(
				"max image size is 5MB",
			)
	}

	ext := strings.ToLower(
		filepath.Ext(
			file.Filename,
		),
	)

	switch ext {

	case ".jpg",
		".jpeg",
		".png",
		".webp":

	default:

		return "",
			errors.New(
				"invalid image format",
			)
	}

	filename :=
		uuid.NewString() +
			ext

	dst :=
		"storage/" + location + "/" +
			filename

	src, err := file.Open()

	if err != nil {
		return "", err
	}

	defer src.Close()

	out, err := os.Create(dst)

	if err != nil {
		return "", err
	}

	defer out.Close()

	_, err = io.Copy(
		out,
		src,
	)

	if err != nil {
		return "", err
	}

	return "http://localhost:5000/storage/" + location + "/" +
			filename,
		nil
}

func RemoveStoredProfileImage(imageURL string) error {
	parsed, err := url.Parse(imageURL)
	if err != nil {
		return err
	}
	if parsed.IsAbs() && parsed.Host != "localhost:5000" {
		return nil
	}
	const prefix = "/storage/profile/"
	if !strings.HasPrefix(parsed.Path, prefix) {
		return nil
	}

	filename := filepath.Base(parsed.Path)
	extension := strings.ToLower(filepath.Ext(filename))
	if extension != ".jpg" && extension != ".jpeg" && extension != ".png" && extension != ".webp" {
		return nil
	}
	if _, err := uuid.Parse(strings.TrimSuffix(filename, filepath.Ext(filename))); err != nil {
		return nil
	}

	err = os.Remove(filepath.Join("storage", "profile", filename))
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return err
}
