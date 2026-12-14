# Wakuframe for Go (`embed.FS` + `html/template`)

Zero-dependency Go standard library (`net/http`, `embed`, `html/template`) integration for **Wakuframe v0.2.0**.

> **Environment Note:** A Go compiler/runtime smoke test was **not** executed in this build environment. Verify `go build` and HTTP serving in your target Go toolchain (`Go >= 1.22`).

---

## 1. Bundle Static Assets for `embed.FS`

Copy `dist/` into `integrations/go/static/wakuframe/` before building the binary so `//go:embed` packages all CSS and JS assets inside your compiled Go executable:

```sh
# From repository root (bash/zsh)
mkdir -p integrations/go/static/wakuframe
cp -r dist/* integrations/go/static/wakuframe/
```

```powershell
# From repository root (PowerShell)
New-Item -ItemType Directory -Force -Path integrations\go\static\wakuframe | Out-Null
Copy-Item -Recurse -Force dist\* integrations\go\static\wakuframe\
```

---

## 2. Run the Starter Server

```sh
cd integrations/go
go run .
```

Then open `http://localhost:8080` in a browser.

---

## 3. How It Works

- [`main.go`](main.go) embeds both `static/` and `templates/` via `//go:embed static templates`.
- `fs.Sub(embeddedFiles, "static")` mounts Wakuframe assets at `/static/` (`http.FileServer(http.FS(...))`) with cache headers suitable for versioned assets.
- `html/template` parses [`templates/layout.html`](templates/layout.html) and safely HTML-escapes `PageTitle`, `Subtitle`, `ActiveNav`, `Theme`, and `StatusMessage`.
- Supports Wakuframe themes (`default`, `dark`, `mint`) via query or handler config (`?theme=dark`).
