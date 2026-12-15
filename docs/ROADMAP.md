# Wakuframe Product Roadmap

Wakuframe is an original, pre-1.0 neo-brutalist admin UI kit built with plain HTML, CSS, and minimal vanilla JavaScript.

## Current State (Honest Snapshot)

- **Main branch (`0.4.0` ready to tag):** Automated cross-browser CI (`chromium`, `firefox`, `webkit`) passes all 6 kit demo pages (`39/0` checks per engine) and all public website pages (`278/0` checks per engine) across `320px` to `1440px` plus `375px` touch emulation.
- **Published tags on GitHub:** Only `v0.2.0` is currently tagged on `origin`. `v0.3.2` was superseded on `main` by `0.4.0` and never tagged; `v0.4.0` is merged to `main` and waiting for owner approval to tag.
- **Install & stack status:** `plain-html`, local `npm pack` + Vite 8 build, and PHP CLI / `composer validate` checks are verified. Full Laravel, CodeIgniter, Next.js, Nuxt, SvelteKit, Astro, Express, Django, and Tier 2 starters remain unverified runtime starters.
- **Physical device gap:** Wakuframe has **not yet been tested on a physical iPhone (real Safari) or physical Android phone** (see [REAL-DEVICE-CHECKLIST.md](REAL-DEVICE-CHECKLIST.md) and [KNOWN-ISSUES.md](../KNOWN-ISSUES.md)).
- **Current gzip budget status:** `dist/wakuframe.min.css` is `10,170 B` (`9.93 KB` / `12 KB` budget) and `dist/wakuframe.min.js` is `7,974 B` (`7.79 KB` / `8 KB` budget, `218 B` headroom remaining).

---

## Standing Rules

1. **Clean-Room Rule (Strict):** Every component, layout, page, `wk-` class name, markup pattern, copy block, and SVG/illustration in Wakuframe must be our own original implementation. Do not copy, paste, or adapt source code, markup structure, class names, copy, or assets from Tabler, Brutopia, Bootstrap, or any other UI kit.
2. **Third-Party Plugins Are Never Bundled:** Wakuframe ships token-based override CSS, integration guides, and live demo examples only. Third-party plugin JS/CSS is installed or loaded separately by the user.
3. **Tokens First, Zero Hard-Coded Colors:** Every component and page reads from CSS custom properties (`--wk-*`) only.
4. **Honest Status Labeling:** Never mark an ecosystem, browser, or device as verified unless the actual test ran and passed. Use `planned` and release order rather than calendar dates.
5. **Public Product Scope:** This roadmap covers product features, quality gates, and release ordering only.

---

## Standard Definition of Done (Every Release)

Every `0.x` release is done only when all of the following pass:

- [ ] Dedicated documentation page and live interactive demo for every item in scope
- [ ] Keyboard navigation and screen-reader basics verified (focus visibility, landmarks, labels, ARIA states)
- [ ] Zero horizontal page overflow and clean responsive behavior from `320px` to `1440px`, with `>= 44x44px` mobile tap targets and `>= 16px` mobile input text
- [ ] Three-browser CI green across `chromium`, `firefox`, and `webkit` (plus Tier 0 static checks)
- [ ] Themed strictly from design tokens (`--wk-*`), passing WCAG AA (`>= 4.5:1`) text contrast across shipped themes
- [ ] Documented in `CHANGELOG.md` and current `KNOWN-ISSUES.md`
- [ ] Bundle size budget check green

---

## Detailed Documents

- **Per-release goals, scope, dependencies, checklists, and risks:** [roadmap/releases.md](roadmap/releases.md)
- **Per-item mini-spec table (components and pages):** [roadmap/items.md](roadmap/items.md)
- **Third-party plugin candidates, verified licenses, and recommendations:** [roadmap/plugins.md](roadmap/plugins.md)
- **Every change vs. the original wishlist (with one-line reasons):** [roadmap/CHANGES-FROM-WISHLIST.md](roadmap/CHANGES-FROM-WISHLIST.md)

---

## Validated Release Sequence

### Phase 1 — Proving Phase

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.3.2** | Public site copy and feed consistency | Skipped tag — superseded by `0.4.0` on `main` |
| **0.4.0** | Automated Chromium, Firefox, and WebKit CI checks | Merged to `main` — tag pending approval |
| **0.5.0** | Run and prove one real app per major stack (Laravel, Vite/Next.js, Django, static HTML) | Planned |

### Phase 2 — Color, Theme & Package Distribution

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.6.0** | Define full palette scales, semantic color tokens, automated contrast rules, and color docs (awaiting detailed color spec) | Planned |
| **0.7.0** | Unified theme customization: light/dark mode, preset schemes, accent color picker, font family, corner radius, and persisted preference | Planned |
| **0.8.0** | First public package releases on npm, Packagist, and PyPI with verified publish workflows | Planned |

### Phase 3 — Core & Form Components

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.9.0** | Overlays and interactive disclosures (`accordion`, `offcanvas`, `dropdowns`, `modals`, `tabs`, `toggler`) | Planned |
| **0.9.1** | Core surfaces, banners, and status primitives (`cards` + actions + masonry, `banner`, `cookie banner`, `alerts`, `toast`, `avatars`, `badges`, `tags`, `buttons`, `switch`) | Planned |
| **0.10.0** | Navigation, progress, and loading feedback (`navigation`, `pagination`, `steps`, `segmented control`, `scroll spy`, `progress`, `placeholder`, `text shimmer`, `page loader`) | Planned |
| **0.10.1** | Lists, readable typography, and code presentation (`list`, `icon list`, `typography`, `inline code`, `code block`, `clipboard`) | Planned |
| **0.11.0** | Core form elements, layouts, numeric/password helpers, and rating (`form elements`, `form layout`, `number input`, `password strength`, `star rating`) | Planned |
| **0.11.1** | Advanced and formatted form controls (`input mask`, `combobox`, `phone input`) | Planned |
| **0.12.0** | Structured data display and status tracking (`tables`, `data grid`, `signal`, `tracking`) | Planned |
| **0.12.1** | Media galleries and device mockups (`carousel`, `gallery`, `photogrid`, `hover gallery`, `image labels`, `mockup browser`) | Planned |

### Phase 4 — Application & Domain Pages

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.13.0** | Authentication and account recovery pages (`sign in` variants, `sign up`, `forgot password`, `2-step verification`, `lock screen`) | Planned |
| **0.13.1** | Onboarding, legal, error, and blank system pages (`onboarding`, `terms of service`, `404`, `500`, `maintenance`, `blank`, `empty`) | Planned |
| **0.14.0** | Checkout, billing, cart, and invoice page templates (`billing`, `pay`, `shopping cart`, `invoice`) | Planned |
| **0.14.1** | Subscription plan, trial, and license management templates (`pricing cards`, `pricing table`, `settings plan`, `trial ended`, `license`) | Planned |
| **0.15.0** | Admin operations and monitoring pages (`users`, `activity`, `logs`, `tasks`, `uptime monitor`, `widgets`) | Planned |
| **0.15.1** | Workspace settings and self-service pages (`settings`, `search results`, `FAQ`, `wizard`, `job listing`) | Planned |
| **0.15.2** | Communication interface pages (`email inbox`, `chat`) | Planned |

### Phase 5 — Plugin Theme Packs (External Libraries, Theme CSS + Docs Only)

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.16.0** | Data & picker plugins (`charts`, `datatables`, `date picker`, `color picker`) | Planned |
| **0.17.0** | Interaction plugins (`dropzone`, `sortable`, `lightbox`, `tour`) | Planned |
| **0.18.0** | Large plugins (`fullcalendar`, `map`, `rich text editor`) | Planned |

### Phase 6 — Localization, Polish & 1.0 Stability

| Version | Goal | Status |
| :--- | :--- | :--- |
| **0.19.0** | Localization and multi-language readiness (see Open Question 1) | Planned |
| **0.20.0** | Full accessibility audit, bundle/performance pass, and early-user feedback fixes | Planned |
| **1.0.0** | Stable public release with locked CSS classes, token contract, and migration guide | Planned |

---

## Architecture Risks & Mitigations

1. **Bundle Size Budget Pressure (`218 B` JS Headroom Left):** `dist/wakuframe.min.js` is already `7,974 B` against an `8,192 B` (`8 KB`) budget. Adding `accordion`, `offcanvas`, `combobox`, `carousel`, `clipboard`, and `input mask` into the monolithic default bundle will immediately break the mobile budget.
   - *Mitigation:* Keep `wakuframe-core` / base shell within the `12 KB CSS / 8 KB JS` gzip cap, load opt-in heavy widgets (`combobox`, `carousel`, `input-mask`, `scroll-spy`) via existing per-component files (`dist/components/*`), and add per-component gzip caps in `scripts/qa.mjs` from `0.9.0` onward.
2. **Naming & Token Stability Before `1.0.0`:** Publishing packages in `0.8.0` puts `--wk-*` tokens and `.wk-*` class names into external apps before all components exist.
   - *Mitigation:* Freeze the core palette and semantic token contract in `0.6.0`–`0.7.0`, publish `0.8.0` under a `0.x` SemVer stability notice (one minor-version deprecation warning for renames once published), and lock public tokens/classes in `1.0.0`.
3. **Why Colors (`0.6.0`) and Themes (`0.7.0`) Must Precede Component Expansion:** Every new component in `0.9.0`–`0.12.1` and every page in `0.13.0`–`0.15.2` must work in light mode, dark mode, variable radius, and user-chosen accents on day one. Doing colors and theme customization first prevents rewriting 40+ stylesheets later.
4. **How Multi-Language Support Affects Components:** `date picker`, `fullcalendar`, `number input`, `phone input`, `password strength`, `clipboard` copy feedback, and validation summaries all expose user-visible strings, date/number formats, or directional arrows (`RTL`). Wait until `0.19.0` to translate everything, but introduce a tiny `Wakuframe.setStrings(...)` / `data-wk-i18n-*` hook during `0.11.x` and `0.16.0` so hardcoded English strings are not baked into HTML/JS.

---

## After `1.0.0` / Ideas Backlog

Items trimmed from pre-1.0 scope or suggested as future additions (awaiting owner approval before scheduling):

- **Moved from pre-1.0 wishlist:** `marketing` landing blocks, `music` player template, `signatures` generator page, `text features` showcase block.
- **Suggested kit gaps (not added silently):** `command palette` (`Ctrl+K` quick launcher), `timeline` (activity/order history feed), `native file upload` input styling (pre-Dropzone baseline), `confirm dialog` helper, `popover` (rich interactive trigger beyond CSS tooltip), `divider` & `kbd` keycap primitives, dedicated `OTP input` (shared between `2-step verification code` and forms), `RTL` layout support (`logical` CSS properties), and `@media print` styles for `invoice` and `logs`.

---

## Open Questions for Owner

1. **"More than 2 languages" in `0.19.0` is ambiguous:** Does `0.19.0` mean **(A)** translating the public website and full documentation into additional languages beyond English/Indonesian, or **(B)** adding localization hooks inside Wakuframe itself (built-in UI strings like `Copy`/`Copied`, date/month formats, validation labels, and plugin locale wrappers + `RTL` prep)?
   - *Recommended default:* Ship **(B)** in `0.19.0` (with lightweight string hooks introduced earlier in `0.11.x` and `0.16.0`), and handle **(A)** extra documentation translations after `1.0.0`.
2. **Color Specification Needed for `0.6.0`:** Please share your detailed `0.6.0` rules covering:
   - Exact palette scale names (e.g., neutral/gray plus named hues) and base hue values
   - Number of shade steps per palette (e.g., `50–950` vs `100–900`)
   - Light/dark mode surface, border, shadow, and ink mapping rules
   - Contrast targets (WCAG AA `4.5:1` everywhere vs AAA `7:1` for primary body copy)
   - Brand primary/accent defaults and status colors (`success`, `warning`, `danger`, `info`)
   - Chart & data-visualization palette order and colorblind-safe rules
3. **Plugin Priority (`0.16.0`–`0.18.0`):** Which **3 plugins** from `charts`, `datatables`, `date picker`, `color picker`, `dropzone`, `sortable`, `lightbox`, `tour`, `fullcalendar`, `map`, and `rich text editor` do you actually use most? We can pull those forward ahead of less urgent ones.
4. **Wishlist Adjustments Check:** Confirm whether you approve:
   - Skipping a retroactive `v0.3.2` tag and tagging `v0.4.0` directly from `main`
   - Moving `marketing`, `music`, `signatures`, and `text features` to After `1.0.0`
   - Which (if any) of the suggested missing items (`command palette`, `timeline`, `native file upload`, `confirm dialog`, `popover`, `OTP input`, `print` CSS) you want pulled into `0.9.x`–`0.12.x`.
