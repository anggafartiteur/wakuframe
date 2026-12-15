# Changes From Original Wishlist

Summary of every merge, split, move, status correction, clarification, and suggested addition compared against the owner's input wishlist.

---

## Change Log vs. Wishlist

| Type | Release / Item | What Changed | One-Line Reason |
| :--- | :--- | :--- | :--- |
| **Status fix** | `0.3.2` | Marked as skipped tag / superseded by `0.4.0` on `main` | `v0.3.2` was never tagged on GitHub and `0.4.0` is already merged to `main`. |
| **Status fix** | `0.4.0` | Marked as merged to `main` with CI green, tag pending | `fast`, `chromium`, `firefox`, and `webkit` CI passed (`39/0` kit, `278/0` site); only real phones remain unverified. |
| **Status update** | `0.5.0` | Narrowed scope to booting full runtime apps for Laravel, Vite/Next.js, Django, and live `v0.4.0` CDN/HTML | `plain-html`, `npm pack`+Vite 8 build, and PHP CLI smoke tests already pass; full Laravel/Next.js/Django apps need real verification. |
| **Split** | `0.9.0` -> `0.9.0` + `0.9.1` | Split 16 core components into Overlays (`0.9.0`) and Surfaces & Status (`0.9.1`) | 16 components at once violates small single-goal releases and risks breaking the `8 KB` JS budget. |
| **Split** | `0.10.0` -> `0.10.0` + `0.10.1` | Split into Navigation/Progress (`0.10.0`) and Lists/Typography/Code (`0.10.1`) | Separates interactive navigation/loading logic from static typography and clipboard patterns. |
| **Split** | `0.11.0` -> `0.11.0` + `0.11.1` | Split into Form Foundations (`0.11.0`) and Masked/Combobox/Phone (`0.11.1`) | Keeps complex IME/ARIA listbox JS (`combobox`, `input mask`, `phone`) isolated as opt-in modules. |
| **Split** | `0.12.0` -> `0.12.0` + `0.12.1` | Split into Structured Data/Status (`0.12.0`) and Media/Galleries (`0.12.1`) | Separates dense table/grid UX from image aspect-ratio galleries, swipe carousels, and clean-room media rules. |
| **Move + Split** | `0.13.0` -> `0.13.0` + `0.13.1` | Moved `cookie banner` to `0.9.1` and `page loader` to `0.10.0`; split remaining 16 items into Auth (`0.13.0`) and System/Error (`0.13.1`) | `cookie banner` and `page loader` are reusable UI components, not full pages; splitting auth from system/error pages prevents a 16-page PR. |
| **Move** | `text shimmer` (`0.12` -> `0.10.0`) | Grouped `text shimmer` next to `placeholder` in `0.10.0` | `text shimmer` is a loading skeleton modifier overlapping directly with `placeholder`. |
| **Accessibility fix** | `hover gallery` (`0.12.1`) | Added required tap/focus caption reveal behavior | Pure hover-only media galleries fail mobile touch and keyboard accessibility rules. |
| **Overlap note** | `alerts`, `avatars`, `badges`, `buttons`, `cards`, `dropdowns`, `modals`, `tabs`, `toast`, `switch`, `navigation`, `pagination`, `progress`, `form elements`, `tables`, `sign in`, `404` | Labeled `planned (extend existing)` instead of new | Base `wk-*` versions already shipped in `v0.1.0–v0.4.0` and will be expanded rather than built from scratch. |
| **Overlap note** | `switch` vs `toggler` | Defined clear boundary: `switch` = binary form input (`0.9.1`); `toggler` = generic show/hide/class JS helper (`0.9.0`) | Prevents duplicating two identical toggle components. |
| **Split** | `0.14.0` -> `0.14.0` + `0.14.1` | Split into Checkout/Billing/Invoice (`0.14.0`) and Plans/Pricing UI/License (`0.14.1`) | Separates payment/invoice workflows from plan and pricing UI templates while keeping Wakuframe itself free and open source. |
| **Overlap note** | `pricing cards` & `pricing table` | Combined onto one shared template data pattern (`0.14.1`) | Avoids maintaining mismatched feature comparison markup across two standalone pages. |
| **Split** | `0.15.0` -> `0.15.0` + `0.15.1` + `0.15.2` | Split 17 app pages into Operations (`0.15.0`), Workspace (`0.15.1`), and Inbox/Chat (`0.15.2`) | 17 full pages in one release is unreviewable; split groups pages by shared dependencies (`data grid`, `steps`/`accordion`, multi-pane `offcanvas`). |
| **Moved After 1.0** | `marketing`, `music`, `signatures`, `text features` | Moved out of `0.15.0` to After `1.0.0 / Ideas` | Keeps `0.x` focused on admin interfaces so `1.0.0` lands faster without unrelated media/marketing pages. |
| **Bundle rule** | `0.16.0`–`0.18.0` plugins | Stated explicitly that plugin vendor code is never bundled (`theme CSS + docs + examples` only), avoiding `ApexCharts`, `Intro.js`/`Shepherd.js`, `TinyMCE`, and `OSM` heavy-tile traps | Preserves clean-room permissive distribution and keeps core gzip size under mobile budgets. |
| **Clarification** | `0.19.0` languages | Split into Question 1: built-in kit strings/plugin locales (`0.19.0`) vs additional site/docs translations (After `1.0.0`) | Clarifies scope before touching template strings; tiny `setStrings` hook starts earlier in `0.11.x`/`0.16.0`. |

---

## Suggested Missing Items (Not Added Silently)

An admin UI kit usually benefits from these items, listed here for your approval before assigning a release:

1. **Command Palette (`Ctrl+K` quick jump)** — Suggested for `0.10.0` or `0.15.1`; reuses `modal` + `combobox` filtering.
2. **Timeline (vertical audit / order history)** — Suggested for `0.12.0` (`data` / `tracking` sibling); commonly needed by `activity`, `logs`, and `invoice`.
3. **Native File Upload input** — Suggested for `0.11.0`; styled accessible `<input type="file">` baseline before the `0.17.0` Dropzone plugin.
4. **Confirm Dialog helper** — Suggested for `0.9.0` (`modals` extension); standard destructive-action pattern for `users`, `tasks`, and `settings`.
5. **Popover** — Suggested for `0.9.0` (`dropdowns`/`tooltip` sibling); needed when a trigger opens interactive buttons instead of hover-only text.
6. **Divider & Keyboard Keycap (`kbd`)** — Suggested for `0.10.1` (`typography`); useful in toolbars, docs, and shortcut hints.
7. **Reusable OTP Input component** — Suggested for `0.11.1`; powers `2-step verification code` (`0.13.0`) cleanly instead of one-off page markup.
8. **Print Stylesheet (`@media print`)** — Suggested for `0.14.0`; makes `invoice` and `logs` cleanly printable out of the box.
9. **RTL (`dir="rtl"`) logical CSS check** — Suggested for `0.19.0`; validates logical margin/padding tokens if non-LTR languages are targeted.
