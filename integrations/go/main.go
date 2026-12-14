package main

import (
	"embed"
	"html/template"
	"io/fs"
	"log"
	"net/http"
)

//go:embed static templates
var embeddedFiles embed.FS

type pageData struct {
	PageTitle     string
	Subtitle      string
	ActiveNav     string
	Theme         string
	StatusMessage string
}

func sanitizeTheme(raw string) string {
	switch raw {
	case "dark", "mint":
		return raw
	default:
		return "default"
	}
}

func main() {
	staticSub, err := fs.Sub(embeddedFiles, "static")
	if err != nil {
		log.Fatalf("failed to load embedded static dir: %v", err)
	}

	tmpl, err := template.ParseFS(embeddedFiles, "templates/layout.html")
	if err != nil {
		log.Fatalf("failed to parse layout template: %v", err)
	}

	mux := http.NewServeMux()
	mux.Handle("GET /static/", http.StripPrefix("/static/", http.FileServer(http.FS(staticSub))))

	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		theme := sanitizeTheme(r.URL.Query().Get("theme"))
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		err := tmpl.ExecuteTemplate(w, "layout.html", pageData{
			PageTitle:     "Operations Overview",
			Subtitle:      "Served directly from an embedded Go html/template binary.",
			ActiveNav:     "dashboard",
			Theme:         theme,
			StatusMessage: "Wakuframe v0.2.0 assets loaded from embed.FS.",
		})
		if err != nil {
			http.Error(w, "Template rendering error", http.StatusInternalServerError)
			log.Printf("template error: %v", err)
		}
	})

	addr := ":8080"
	log.Printf("Wakuframe Go starter listening on http://localhost%s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}
