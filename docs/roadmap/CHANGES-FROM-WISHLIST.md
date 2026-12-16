# Changes From Original Wishlist (Finalized With Owner Decisions)

Summary of every merge, split, move, status correction, clarification, and owner-approved addition compared against the initial wishlist.

---

## Change Log vs. Wishlist

| Type | Release / Item | What Changed | One-Line Reason |
| :--- | :--- | :--- | :--- |
| **Owner decision** | `v0.3.1` / `v0.3.2` -> `v0.4.0` | Confirmed `v0.3.1`/`v0.3.2` were never tagged; `v0.4.0` was next tag after `v0.2.0` | Matches actual GitHub release history without retroactive tagging. |
| **Status update** | `0.5.0` | Expanded `0.5.0` to include size budgets (`wakuframe-core` + `budgets.json`), owner decisions, and live CI stack smoke tests (`Laravel`, `Vite`, `Django`, `Static`) | Resolves `~200 B` JS headroom cleanly before component growth and proves real stacks in CI. |
| **Owner rule + `0.6.1`** | `RTL support` | Added standing rule: all new CSS uses CSS logical properties (`inline`/`block`, `start`/`end`); moved one-time audit of pre-`0.5.0` CSS to `0.6.1`; full `RTL` verification in `0.19.0` | Prevents physical `left`/`right` debt across `0.9–0.18` while shipping `0.6.0` colors first. |
| **Owner decision** | `0.6.0` / `0.6.1` / `0.6.2` / `0.7.0` split | Scoped `0.6.0` to 12-hue roles, 3 palettes, light/dark modes & landing customizer (`Released`); expanded `0.6.1` with JSON color source, OKLCH 11-step scales, universal `theme-panel`, RTL audit & budget reset; added `0.6.2` for manifest-driven multi-page component demos; `0.7.0` handles typography/radius | Keeps color architecture, universal theme UI, and structured component demo navigation cleanly separated in small releases. |
| **Owner decision** | Priority plugins (`0.12.0`) | Pulled **`charts`**, **`datatables`**, and **`rich text editor`** forward to **`0.12.0`** right after `0.11.1` form components | Delivers the three most-used external plugins immediately before data/page templates. |
| **Owner approval** | Missing items scheduled | Added `confirm dialog` & `popover` (`0.9.0`), `divider` & `kbd` (`0.10.1`), `OTP input` (`0.11.1`), `timeline` (`0.13.0`), `print stylesheet` (`0.15.0`), `command palette` (`0.16.1`), and `RTL` (`0.6.0`/`0.19.0`) | Approved owner additions integrated beside their exact CSS/JS dependencies. |
| **Split** | `0.9.0` -> `0.9.0` + `0.9.1` | Split core components into Overlays/Confirm/Popover (`0.9.0`) and Surfaces & Status (`0.9.1`) | Keeps releases small and enforces per-component size budgets. |
| **Split** | `0.10.0` -> `0.10.0` + `0.10.1` | Split into Navigation/Progress (`0.10.0`) and Lists/Typography/Keycaps/Code (`0.10.1`) | Separates interactive navigation/loading logic from static typography and clipboard patterns. |
| **Split** | `0.11.0` -> `0.11.0` + `0.11.1` | Split into Form Foundations (`0.11.0`) and Masked/OTP/Combobox/Phone (`0.11.1`) | Keeps complex IME/ARIA listbox JS (`combobox`, `input mask`, `OTP`, `phone`) isolated as opt-in modules. |
| **Renumbered + Split** | `0.12` -> `0.13.0` + `0.13.1` | Shifted Data/Status (`0.13.0`, + `timeline`) and Media (`0.13.1`) after `0.12.0` Priority Plugins | Accommodates `0.12.0` priority plugins without changing component groupings. |
| **Move + Split** | `0.13` -> `0.14.0` + `0.14.1` | Moved `cookie banner` to `0.9.1` and `page loader` to `0.10.0`; split Auth (`0.14.0`) and System/Error (`0.14.1`) | `cookie banner` and `page loader` are reusable components; splitting prevents a 16-page PR. |
| **Move** | `text shimmer` | Grouped `text shimmer` next to `placeholder` in `0.10.0` | `text shimmer` is a loading skeleton modifier overlapping directly with `placeholder`. |
| **Accessibility fix** | `hover gallery` (`0.13.1`) | Required tap and `:focus-within` caption reveal | Hover-only media galleries fail mobile touch and keyboard accessibility rules. |
| **Overlap note** | Existing `v0.4.0` items & `switch` vs `toggler` | Labeled existing baselines `planned (extend existing)`; separated `switch` (form input) from `toggler` (JS helper) | Prevents rebuilding existing primitives or duplicating toggle helpers. |
| **Split** | `0.14` -> `0.15.0` + `0.15.1` | Split into Billing/Invoice/Print (`0.15.0`) and Plans/Pricing UI/License (`0.15.1`) | Separates checkout/print workflows from plan templates; keeps Wakuframe itself free and open source. |
| **Split** | `0.15` -> `0.16.0` + `0.16.1` + `0.16.2` | Split app pages into Operations (`0.16.0`), Workspace + `command palette` (`0.16.1`), and Inbox/Chat (`0.16.2`) | Keeps PR sizes focused by shared dependencies (`data grid`, `steps`/`accordion`, multi-pane `offcanvas`). |
| **Owner decision** | `marketing`, `music`, `signatures`, `text features` | Confirmed moved to After `1.0.0 / Ideas` | Keeps pre-1.0 focused on core admin workflows. |
| **Bundle & License rule** | `0.12.0`, `0.17.0`–`0.18.0` plugins | Zero plugin bundling in `dist/`; permissive defaults (`Chart.js`, `Tabulator`, `Quill`, `Flatpickr`, `Coloris`, `FilePond`, `SortableJS`, `GLightbox`, `Driver.js`, `FullCalendar Standard`, `Leaflet`) avoiding `ApexCharts`, `Intro.js`/`Shepherd.js`, `TinyMCE`, and `OSM` heavy-tile traps | Preserves clean-room permissive distribution and mobile bundle budgets. |
| **Owner decision** | `0.19.0` languages | Scoped `0.19.0` to built-in kit UI strings & plugin locales (`English` + `Indonesian` first) + `RTL`; docs remain English-only until after `1.0.0` | Matches core library stability needs without translating evolving pre-1.0 reference docs prematurely. |
| **Owner decision** | Real phones | Recorded verified real-phone checks (`Samsung Galaxy Flip 5` and `iPhone 17 Pro`) honestly without claiming broader hardware coverage | Keeps device claims strictly grounded in observed runs. |
