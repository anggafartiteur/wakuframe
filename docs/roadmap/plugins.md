# Wakuframe Third-Party Plugin Candidates & Licenses

> **Standing Distribution Rule:** Third-party plugin JS and vendor CSS are **never bundled** into Wakuframe `dist/` builds. For each plugin below, Wakuframe ships token-driven **theme CSS overrides**, **integration docs**, and **live examples** only.

All licenses below were verified against official library documentation and repository sources. Based on owner priority, **Charts**, **Datatables**, and **Rich Text Editor** are pulled forward to **`0.12.0` Priority Plugins** right after form components.

---

## Summary Table (`0.12.0` Priority + `0.17.0`–`0.18.0`)

| Release | Plugin Slot | Recommended Default | License (Verified) | Alternative Candidate | License (Verified) | Key License / Terms / Tech Risk |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `0.12.0` | **Charts** *(Priority)* | **Chart.js** | `MIT` | **Apache ECharts** | `Apache-2.0` | Avoid **ApexCharts** as default (dual Community `<$2M` revenue / paid commercial license). |
| `0.12.0` | **Datatables** *(Priority)* | **Tabulator** | `MIT` | **Grid.js** | `MIT` | Core **DataTables** (`DataTables/DataTablesSrc`) is `MIT`, while its Editor extension is commercial; **Tabulator** and **Grid.js** work with zero jQuery dependency and clean MIT terms. |
| `0.12.0` | **Rich text editor** *(Priority, TinyMCE alt)* | **Quill** *(drop-in UI)* | `BSD-3-Clause` | **Tiptap** (`MIT` core) *(or **Lexical** / **SunEditor** `MIT`, **Editor.js** `Apache-2.0`)* | `MIT` / `Apache-2.0` | **TinyMCE** uses `GPLv2+` (or paid commercial) and **Tiptap Pro** extensions are paid; **Quill** gives zero-framework toolbar UI out of the box, while **Tiptap**/**Lexical** fit custom headless editors. |
| `0.17.0` | **Date picker** | **Flatpickr** | `MIT` | **Vanilla Calendar Pro** | `MIT` | Must support locale week-start (`0.19.0`), keyboard input, and native/touch friendly popups at `320px`. |
| `0.17.0` | **Color picker** | **Coloris** | `MIT` | **Pickr** | `MIT` | Both are framework-agnostic; verify alpha/hex inputs meet `>= 16px` mobile sizing and focus trap. |
| `0.17.1` | **Dropzone** | **FilePond** | `MIT` | **Uppy** *(or **Dropzone**)* | `MIT` | Dropzone is `MIT` with slower upstream cadence; keep FilePond/Dropzone docs focused on styling without bundling upload backends. |
| `0.17.1` | **Sortable** | **SortableJS** | `MIT` | **Dragula** | `MIT` | Drag-and-drop alone is not keyboard accessible; docs must show Move Up/Down button controls alongside drag handles. |
| `0.17.1` | **Lightbox** | **GLightbox** | `MIT` | **PhotoSwipe** | `MIT` | Must trap focus cleanly inside overlay and restore focus to clicked thumbnail on `Escape`. |
| `0.17.1` | **Tour** | **Driver.js** | `MIT` | **TourGuide JS** (`@sjmc11/tourguidejs`) | `MIT` | Avoid **Shepherd.js** and **Intro.js** (both are `GNU AGPLv3` with paid commercial licenses). |
| `0.18.0` | **FullCalendar** | **FullCalendar Standard** | `MIT` (core) | **EventCalendar** (`vkurko/calendar`) *(or **Schedule-X** core)* | `MIT` | **FullCalendar Premium** (Timeline/Resource/Scheduler) and **Schedule-X Premium** require paid commercial licenses — document standard views only. |
| `0.18.0` | **Map** | **Leaflet** | `BSD-2-Clause` | **MapLibre GL JS** | `BSD-3-Clause` | **OpenStreetMap official tile servers** (`tile.openstreetmap.org`) forbid heavy commercial/production use (`ODbL` attribution always required). Recommend **OpenFreeMap** or self-hosted **Protomaps (`PMTiles`)** in docs. |

---

## Practical Integration & Theme Notes

1. **Token-Driven Plugin CSS (`dist/themes/plugins/`):** Each plugin stylesheet maps `.wk-*` CSS custom properties (`--wk-color-surface`, `--wk-color-border`, `--wk-color-primary`, `--wk-border-width`, `--wk-shadow-sm`, `--wk-radius`) and logical padding/margins onto the external plugin's selectors inside `@layer overrides`, so switching `light`/`dark`/accent/`RTL` themes updates every chart tooltip, table grid, or editor toolbar automatically.
2. **Dynamic Re-Init Lifecycle (`Wakuframe.init()`):** Docs show how to mount and destroy third-party instances inside turbo/htmx/SPA lifecycles without memory leaks.
3. **Charts & Maps Contrast + Attribution:**
   - Chart palettes from `0.6.0` expose CSS variables that `Chart.js` / `ECharts` read via `getComputedStyle(document.documentElement)`.
   - Every map demo includes visible `"© OpenStreetMap contributors"` attribution and explicitly warns against hardcoding `tile.openstreetmap.org` in commercial production apps.
