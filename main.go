package main

import (
	"embed"
	"io/fs"
	"log"
	"time"

	"github.com/wailsapp/wails/v3/pkg/application"
	backend "github.com/zJacobk/MORPH/internal/app"
)

//go:embed all:apps/web/dist
var assets embed.FS

func main() {
	frontend, err := fs.Sub(assets, "apps/web/dist")
	if err != nil {
		log.Fatal(err)
	}
	app := application.New(application.Options{
		Name:     "MORPH",
		Services: []application.Service{application.NewService(&backend.Service{})},
		Assets:   application.AssetOptions{Handler: application.AssetFileServerFS(frontend)},
		Server: application.ServerOptions{
			Host: "127.0.0.1", Port: 8080,
			ReadTimeout: 10 * time.Second, WriteTimeout: 30 * time.Second,
		},
	})
	app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title: "MORPH", Width: 1280, Height: 860, MinWidth: 760, MinHeight: 600, URL: "/",
	})
	if err := app.Run(); err != nil {
		log.Fatal(err)
	}
}
