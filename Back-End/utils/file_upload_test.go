package utils

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/google/uuid"
)

func TestRemoveStoredProfileImage(t *testing.T) {
	originalDir, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	tempDir := t.TempDir()
	if err := os.Chdir(tempDir); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if err := os.Chdir(originalDir); err != nil {
			t.Errorf("restore working directory: %v", err)
		}
	})

	profileDir := filepath.Join("storage", "profile")
	if err := os.MkdirAll(profileDir, 0o755); err != nil {
		t.Fatal(err)
	}

	uploadedFilename := uuid.NewString() + ".png"
	uploadedPath := filepath.Join(profileDir, uploadedFilename)
	if err := os.WriteFile(uploadedPath, []byte("image"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := RemoveStoredProfileImage("/storage/profile/" + uploadedFilename); err != nil {
		t.Fatalf("remove uploaded image: %v", err)
	}
	if _, err := os.Stat(uploadedPath); !os.IsNotExist(err) {
		t.Fatalf("uploaded image still exists, stat error: %v", err)
	}

	sharedFilename := "avatar.png"
	sharedPath := filepath.Join(profileDir, sharedFilename)
	if err := os.WriteFile(sharedPath, []byte("shared"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := RemoveStoredProfileImage("/storage/profile/" + sharedFilename); err != nil {
		t.Fatalf("ignore shared image: %v", err)
	}
	if _, err := os.Stat(sharedPath); err != nil {
		t.Fatalf("shared image was removed: %v", err)
	}
}
