# Wakuframe Product Roadmap

Wakuframe is an original, pre-1.0 neo-brutalist admin UI kit built with plain HTML, CSS, and minimal vanilla JavaScript.

## Current State (Honest Snapshot)

- **Released (`v0.4.0`):** `v0.4.0` is tagged and published on GitHub (`v0.3.1` and `v0.3.2` were never tagged; `v0.4.0` was the next release tag after `v0.2.0`). Automated cross-browser CI (`chromium`, `firefox`, `webkit`) passes all 6 kit demo pages (`39/0` checks per engine) and all public website pages (`278/0` checks per engine) across `320px` to `1440px` plus `375px` touch emulation.
- **Released (`v0.5.0`):** Tagged `v0.5.0` and published on GitHub (`47f9cf6`, release `wakuframe-v0.5.0-dist.zip`). Fixed size headroom structurally via `wakuframe-core.min.js` + `budgets.json` + component dependency isolation checks, and proved real **Laravel**, **Vite**, **Django**, and **Static** (`v0.4.0` release zip) apps in Chromium CI. (`CodeIgniter 4`, `Next.js`, and remaining Tier 2 starters remain unverified.)
- **Real-device checks:** Checked on real phones (**Samsung Galaxy Flip 5** and **iPhone 17 Pro**) and worked; broader coverage across other phones and OS versions remains unverified (see [REAL-DEVICE-CHECKLIST.md](REAL-DEVICE-CHECKLIST.md) and [KNOWN-ISSUES.md](../KNOWN-ISSUES.md)).
- **0.6.0 Color Architecture, Palettes & Customizer (`v0.6.0` released):** Added 12 color hues (`fill`, `on-fill`, `ink`), 3 neutrals, 9 roles, dual-mode `Pop Classic` / `Candy Pastel` / `Acid Mono` themes, zero-flash `<head>` boot script, `Wakuframe.theme` API, automated `3x2x12` WCAG AA contrast enforcement, build-time `Colors` docs, and EN/ID landing-page customizer synced across site & demo pages.

---

## Standing Rules

1. **Clean-Room Rule (Strict):** Every component, layout, page, `wk-` class name, markup pattern, copy block, and SVG/illustration in Wakuframe must be our own original implementation. Do not copy, paste, or adapt source code, markup structure, class names, copy, or assets from Tabler, Brutopia, Bootstrap, or any other UI kit.
2. **Third-Party Plugins Are Never Bundled:** Wakuframe ships token-based override CSS, integration guides, and live demo examples only. Third-party plugin JS/CSS is installed or loaded separately by the user.
3. **Tokens First, Zero Hard-Coded Colors:** Every component and page reads from CSS custom properties (`--wk-*`) only.
4. **Logical CSS for RTL Readiness:** From `0.5.0` onward, all new CSS must use CSS logical properties (`margin-inline-start`, `padding-inline`, `inset-inline`, `text-align: start`, etc.) instead of physical `left`/`right`. A complete audit across existing CSS is included in `0.6.1`.
5. **Honest Status Labeling:** Never mark an ecosystem, browser, or device as verified unless the actual test ran and passed. Use `planned` and release order rather than calendar dates.
6. **Public Product Scope:** This roadmap covers product features, quality gates, and release ordering only.

---

## Standard Definition of Done (Every Release)

Every `0.x` release is done only when all of the following pass:

- [ ] Dedicated documentation page and live interactive demo for every item in scope
- [ ] Keyboard navigation and screen-reader basics verified (focus visibility, landmarks, labels, ARIA states)
- [ ] Zero horizontal page overflow and clean responsive behavior from `320px` to `1440px`, with `>= 44x44px` mobile tap targets and `>= 16px` mobile input text
- [ ] Three-browser CI green across `chromium`, `firefox`, and `webkit` (plus Tier 0 static checks)
- [ ] Themed strictly from design tokens (`--wk-*`), passing WCAG AA (`>= 4.5:1`) text contrast across shipped themes
- [ ] New CSS written with logical properties (`inline`/`block`, `start`/`end`)
- [ ] Documented in `CHANGELOG.md` and current `KNOWN-ISSUES.md`
- [ ] Bundle and per-component size budgets green

---

## Detailed Documents

- **Per-release goals, scope, dependencies, checklists, and risks:** [roadmap/releases.md](roadmap/releases.md)
- **Per-item mini-spec table (components and pages):** [roadmap/items.md](roadmap/items.md)
- **Third-party plugin candidates, verified licenses, and recommendations:** [roadmap/plugins.md](roadmap/plugins.md)
- **Every change vs. the original wishlist (with one-line reasons):** [roadmap/CHANGES-FROM-WISHLIST.md](roadmap/CHANGES-FROM-WISHLIST.md)

---

## Validated Release Sequence (Updated With Owner Decisions)

### Phase 1 — Proving Phase

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.4.0** | Automated Chromium, Firefox, and WebKit CI checks (next tag after `v0.2.0`; `v0.3.1`/`v0.3.2` were never tagged) | Released |
| **0.5.0** | Split modular size budgets (`wakuframe-core` + `budgets.json`), prove one real app per major stack in CI (`Laravel`, `Vite`, `Django`, `Static`), record owner decisions | Released |

### Phase 2 — Color, Theme & Package Distribution

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.6.0** | Core color architecture (`12 hues` x `fill`/`on-fill`/`ink`, `3 neutrals`, `9 roles`), 3 palettes (`Pop Classic`, `Candy Pastel`, `Acid Mono`), light/dark/system modes, zero-flash early boot script, and landing-page customizer | Released |
| **0.6.1** | JSON color source of truth, OKLCH 11-step hue scales, custom-palette CLI (`check`/`build` warnings), optional `theme-panel` component loaded on every page (legacy `default`/`dark`/`mint` removal decided before `1.0`), full RTL logical-property audit, and modular color bundles + size budget reset | Released |
| **0.6.2** | Structured live demo: single-source `components.json` manifest with component-root coverage check (fails build on missing roots), one generated page per component/entry (`/demo/<group>/<slug>/index.html`) with collapsible left menu + filter + preview LTR/RTL toggle, Colors at top of menu, `pages/showcase.html` kept as index with hash redirects, deduplicated docs reference stubs, and plain-language demo hub group directory | Released |
| **0.6.3** | English-only public site (with 9 temporary `/id/` redirect stubs; kit localization unchanged), default look switched to light mode with yellow primary (`System` stays selectable), and reworked landing hero + manifest-driven section 01 | Released |
| **0.6.4** | Public claims cleanup (count/testing/MIT/clean-room copy, `/roadmap/` redirect stub, changelog date badge, plain Browser support docs) and landing page focused on customization (inline theme studio + live admin preview + `Copy settings` + 4 curated examples) | Released |
| **0.6.5** | Simplified demo navigation (`Landing` → `Demo hub` → `View live demo`), optional `nav-submenu` component for nested sidebar `Components` menu, fixed `.wk-site-skip` focus reveal, stronger landing **What you get** previews, registry block removed from landing, blog claims cleaned | Released |
| **0.6.6** | Color polish: Pop Classic `warning` moved to orange, warmer light yellow (`#855C00`) and orange (`#A14F00`) inks, Ko-fi ("Buy Me a Coffee") primary support placements, and footer-only Trakteer link | Released |
| **0.7.0** | Typography (`System` default + 6 curated fonts with allowlisted on-demand loading & `data-wk-font-load="off"` opt-out), corner radius presets (`0`/`4`/`8`/`12px` + `--wk-radius-inner`), and unified `wk-theme-prefs` persistence | Released |
| **0.7.1** | Fixed color set (`palettes/colors.json`), 6 dual-mode themes (`pop`, `candy`, `acid`, `retro`, `forest`, `ocean`), opt-in color utilities, contrast fixes, and simplified theme panel | Released |
| **0.7.2** | Explicit dropdown focus-ring `on-fill` tokens + matrix check, and swatch-based `docs/colors/` & `demo/start/colors/` pages generated from `palettes/colors.json` | Released |
| **0.7.3** | Unslop polish pass: sentence-case defaults (manual `.wk-uppercase`), quieter hero actions & Ko-fi deduplication, neutral single-accent chart placeholder, restrained dashboard telemetry, standardized deltas, and refreshed `v0.7.3` screenshots | Released |
| **0.8.0** | First public npm package (`wakuframe`) with manual first publish and GitHub Actions trusted publishing workflow | Released |
| **0.8.1** | Packagist (`wakuteka/wakuframe`) and PyPI (`wakuframe`) packaging preparation with Composer `export-ignore`, Django/Flask static wheel builder, and PyPI trusted publishing workflow | In progress |
| **Docs & Demo Overhaul** | Refresh documentation structure, guides, and live demo experience after `0.8.1` | Planned |

### Phase 3 — Core & Form Components

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.9.0** | Overlays and interactive disclosures (`accordion`, `offcanvas`, `dropdowns`, `modals`, `confirm dialog`, `popover`, `tabs`, `toggler`) | Planned |
| **0.9.1** | Core surfaces, banners, and status primitives (`cards` + actions + masonry, `banner`, `cookie banner`, `alerts`, `toast`, `avatars`, `badges`, `tags`, `buttons`, `switch`) | Planned |
| **0.10.0** | Navigation, progress, and loading feedback (`navigation`, `pagination`, `steps`, `segmented control`, `scroll spy`, `progress`, `placeholder`, `text shimmer`, `page loader`) | Planned |
| **0.10.1** | Lists, readable typography, keycaps, dividers, and copyable code (`list`, `icon list`, `typography`, `divider`, `kbd`, `inline code`, `code block`, `clipboard`) | Planned |
| **0.11.0** | Core form elements, layouts, numeric/password helpers, and rating (`form elements`, `form layout`, `number input`, `password strength`, `star rating`) | Planned |
| **0.11.1** | Advanced and formatted form controls (`input mask`, `OTP input`, `combobox`, `phone input`) | Planned |

### Phase 4 — Priority Plugins, Data & Media Components

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.12.0** | **Priority plugin themes** pulled forward (`charts`, `datatables`, `rich text editor`) — theme CSS + docs/examples only | Planned |
| **0.13.0** | Structured data display and status timelines (`tables`, `data grid`, `signal`, `tracking`, `timeline`) | Planned |
| **0.13.1** | Media galleries and device mockups (`carousel`, `gallery`, `photogrid`, `hover gallery`, `image labels`, `mockup browser`) | Planned |

### Phase 5 — Application & Domain Pages

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.14.0** | Authentication and account recovery pages (`sign in` variants, `sign up`, `forgot password`, `2-step verification`, `lock screen`) | Planned |
| **0.14.1** | Onboarding, legal, error, and blank system pages (`onboarding`, `terms of service`, `404`, `500`, `maintenance`, `blank`, `empty`) | Planned |
| **0.15.0** | Checkout, billing, cart, invoice templates, and `@media print` stylesheet (`billing`, `pay`, `shopping cart`, `invoice`, `print stylesheet`) | Planned |
| **0.15.1** | Plan display, trial, and license management templates (`pricing cards`, `pricing table`, `settings plan`, `trial ended`, `license`) | Planned |
| **0.16.0** | Admin operations and monitoring pages (`users`, `activity`, `logs`, `tasks`, `uptime monitor`, `widgets`) | Planned |
| **0.16.1** | Workspace settings, self-service pages, and quick launcher (`settings`, `search results`, `FAQ`, `wizard`, `job listing`, `command palette`) | Planned |
| **0.16.2** | Communication interface pages (`email inbox`, `chat`) | Planned |

### Phase 6 — Remaining Plugin Themes (External Libraries, Theme CSS + Docs Only)

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.17.0** | Remaining data & picker plugins (`date picker`, `color picker`) | Planned |
| **0.17.1** | Interaction plugins (`dropzone`, `sortable`, `lightbox`, `tour`) | Planned |
| **0.18.0** | Large plugins (`fullcalendar`, `map`) | Planned |

### Phase 7 — Localization, Polish & 1.0 Stability

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.19.0** | Built-in kit UI strings & plugin locale hooks (`English` + `Indonesian` first, more later) and full `RTL` layout verification (docs remain English-only until after `1.0.0`) | Planned |
| **0.20.0** | Full accessibility audit, bundle/performance pass, and early-user feedback fixes | Planned |
| **1.0.0** | Stable public release with locked CSS classes, token contract, and migration guide | Planned |

---

## Architecture Risks & Mitigations

1. **Bundle Size Budget Pressure:** Monolithic `dist/wakuframe.min.js` hit `~8.0 KB` gzip. Adding `accordion`, `offcanvas`, `combobox`, `carousel`, `clipboard`, and `command palette` into one monolithic file will break mobile budgets.
   - *Mitigation:* Starting in `0.5.0`, `wakuframe-core` stays strict under core gzip budgets, modular `dist/components/*` files carry individual per-component budgets + clean dependency checks, and the full bundle tracks an informational documented ceiling.
2. **Naming & Token Stability Before `1.0.0`:** Publishing packages in `0.8.0` puts `--wk-*` tokens and `.wk-*` class names into external apps before all components exist.
   - *Mitigation:* Freeze the core palette and semantic token contract in `0.6.0`–`0.7.0`, publish `0.8.0` under a `0.x` SemVer stability notice (one minor-version deprecation warning for renames once published), and lock public tokens/classes in `1.0.0`.
3. **Why Colors (`0.6.0`), Scales/RTL (`0.6.1`), and Typography/Radius (`0.7.0`) Precede Components:** Defining semantic color roles and palettes (`0.6.0`), full shade scales and logical-property RTL cleanup (`0.6.1`), and font/radius controls (`0.7.0`) before `0.9.0` avoids rewriting 40+ components later.
4. **How Multi-Language Support Affects Components:** `date picker`, `fullcalendar`, `number input`, `phone input`, `password strength`, `clipboard` feedback, and validation summaries expose translatable strings or `RTL` geometry. Introduce a lightweight `Wakuframe.setStrings(...)` / `data-wk-i18n-*` hook in `0.11.x`–`0.12.0` ahead of full `0.19.0` localization (`English` + `Indonesian` first).

---

## After `1.0.0` / Ideas Backlog

- **Deferred from pre-1.0 wishlist (approved):** `marketing` landing blocks, `music` player template, `signatures` generator page, `text features` showcase block.
- **Additional docs languages:** Deep technical documentation remains English-only until after `1.0.0`.
- **Optional pre-1.0 baseline check:** Native `<input type="file">` input styling (`0.11.0` or `0.17.1` companion if needed before Dropzone).

---

## Recorded Owner Decisions & Remaining Open Input

1. **Recorded:** Tags `v0.3.1`/`v0.3.2` skipped (`v0.4.0` was the first tag after `v0.2.0`); `v0.5.0` and `v0.6.0` released; `marketing`/`music`/`signatures`/`text features` deferred to After `1.0.0`; 8 missing items (`confirm dialog`, `popover`, `divider/kbd`, `OTP input`, `timeline`, `print stylesheet`, `command palette`, `RTL support`) scheduled; `0.19.0` targets kit strings & plugin locales (`EN` + `ID` first) with English-only docs until after `1.0.0`; **`datatables`, `charts`, and `rich text editor`** pulled forward to `0.12.0`; `0.6.1` holds JSON palette source + OKLCH 11-step scales + custom-palette CLI + universal `theme-panel` component + full RTL audit + budget reset (legacy `default`/`dark`/`mint` removal decided before `1.0`); `0.6.2` holds the manifest-driven multi-page component demo restructure.
2. **Next Color Inputs:** Hand-tuned ink overrides live directly inside `palettes/*.json` whenever adjusted after `0.6.1`.
