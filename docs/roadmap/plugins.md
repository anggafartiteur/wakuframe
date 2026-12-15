# Wakuframe Third-Party Plugin Candidates & Licenses

> **Standing Distribution Rule:** Third-party plugin JS and vendor CSS are **never bundled** into Wakuframe `dist/` builds. For each plugin below, Wakuframe ships token-driven **theme CSS overrides**, **integration docs**, and **live examples** only.

All licenses below were verified against official library documentation and repository sources.

---

## Summary Table (`0.16.0` – `0.18.0`)

| Release | Plugin Slot | Recommended Default | License (Verified) | Alternative Candidate | License (Verified) | Key License / Terms / Tech Risk |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0.16.0` | **Charts** | **Chart.js** | `MIT` | **Apache ECharts** | `Apache-2.0` | Avoid **ApexCharts** as default (dual Community `<$2M` revenue / paid commercial license). |
| `0.16.0` | **Datatables** | **Tabulator** | `MIT` | **Grid.js** | `MIT` | Core **DataTables** is `MIT`, but its Editor add-on is commercial; Tabulator needs no jQuery. |
| `0.16.0` | **Date picker** | **Flatpickr** | `MIT` | **Vanilla Calendar Pro** | `MIT` | Must support locale week-start, keyboard input, and native/touch friendly popups at `320px`. |
| `0.16.0` | **Color picker** | **Coloris** | `MIT` | **Pickr** | `MIT` | Both are framework-agnostic; verify alpha/hex inputs meet `>= 16px` mobile sizing and focus trap. |
| `0.17.0` | **Dropzone** | **FilePond** | `MIT` | **Uppy** *(or **Dropzone**)* | `MIT` | Dropzone is `MIT` with slower upstream cadence; keep Dropzone slot styled for file lists without bundling upload backends. |
| `0.17.0` | **Sortable** | **SortableJS** | `MIT` | **Dragula** | `MIT` | Drag-and-drop alone is not keyboard accessible; docs must show Move Up/Down button controls alongside drag handles. |
| `0.17.0` | **Lightbox** | **GLightbox** | `MIT` | **PhotoSwipe** | `MIT` | Must trap focus cleanly inside overlay and restore focus to clicked thumbnail on `Escape`. |
| `0.17.0` | **Tour** | **Driver.js** | `MIT` | **TourGuide JS** (`@sjmc11/tourguidejs`) | `MIT` | Avoid **Shepherd.js** and **Intro.js** (both are `GNU AGPLv3` with paid commercial licenses). |
| `0.18.0` | **FullCalendar** | **FullCalendar Standard** | `MIT` (core) | **EventCalendar** (`vkurko/calendar`) *(or **Schedule-X** core)* | `MIT` | **FullCalendar Premium** (Timeline/Resource/Scheduler) and **Schedule-X Premium** require paid commercial licenses — document standard views only. |
| `0.18.0` | **Map** | **Leaflet** | `BSD-2-Clause` | **MapLibre GL JS** | `BSD-3-Clause` | **OpenStreetMap official tile servers** (`tile.openstreetmap.org`) forbid heavy commercial/production use (`ODbL` attribution always required). Recommend **OpenFreeMap** or self-hosted **Protomaps (`PMTiles`)** in docs. |
| `0.18.0` | **Rich text editor** *(TinyMCE alt)* | **Quill** *(drop-in UI)* | `BSD-3-Clause` | **Tiptap** (`MIT` core) *(or **Lexical** / **SunEditor** `MIT`, **Editor.js** `Apache-2.0`)* | `MIT` / `Apache-2.0` | **TinyMCE** uses `GPLv2+` (or paid commercial) and **Tiptap Pro** extensions are paid; **Quill** gives zero-framework toolbar UI out of the box, while **Tiptap**/**Lexical** fit custom headless editors. |

---

## Practical Integration & Theme Notes

1. **Token-Driven Plugin CSS (`dist/themes/plugins/`):** Each plugin stylesheet maps `.wk-*` CSS custom properties (`--wk-color-surface`, `--wk-color-border`, `--wk-color-primary`, `--wk-border-width`, `--wk-shadow-sm`, `--wk-radius`) onto the external plugin's selectors inside `@layer overrides`, so switching `light`/`dark`/accent themes updates every chart tooltip, calendar grid, or picker popup automatically.
2. **Dynamic Re-Init Lifecycle (`Wakuframe.init()`):** Docs show how to mount and destroy third-party instances inside turbo/htmx/SPA lifecycles without memory leaks.
3. **Charts & Maps Contrast + Attribution:**
   - Chart palettes from `0.6.0` expose CSS variables that `Chart.js` / `ECharts` read via `getComputedStyle(document.documentElement)`.
   - Every map demo includes visible `"© OpenStreetMap contributors"` attribution and explicitly warns against hardcoding `tile.openstreetmap.org` in commercial production apps.
