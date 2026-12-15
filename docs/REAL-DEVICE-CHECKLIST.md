# Real-Device 10-Minute Checklist

Use this quick checklist on physical mobile hardware. Wakuframe passes automated Chromium, Firefox, and WebKit checks in CI, and this checklist covers what only real touch hardware can confirm (rubber-band scrolling, notch safe-area spacing, keyboard pop-ups, and touch responsiveness).

## Recorded Checks

- Checked on real phones (**Samsung Galaxy Flip 5** and **iPhone 17 Pro**) and worked. Broader coverage across additional phones, tablets, and OS versions remains unverified.

## Before You Start

Open the live pages (no login needed):
1. Landing (EN): `https://anggafartiteur.github.io/wakuframe/`
2. Landing (ID): `https://anggafartiteur.github.io/wakuframe/id/`
3. Demo Hub: `https://anggafartiteur.github.io/wakuframe/demo/`
4. Dashboard Demo: `https://anggafartiteur.github.io/wakuframe/pages/dashboard.html`
5. Showcase Demo: `https://anggafartiteur.github.io/wakuframe/pages/showcase.html`
6. Form Demo: `https://anggafartiteur.github.io/wakuframe/pages/form.html`

---

## Checks (About 10 Minutes Total)

### 1. Scroll & Screen Fit (~2 min)
- On the EN and ID landing pages, swipe vertically up and down and try nudging left/right with your thumb.
  - **Pass looks like:** Page stays locked vertically with zero sideways wobble.
- On the Demo Hub (`/demo/`), swipe left/right on the 4-card gallery row.
  - **Pass looks like:** Cards snap smoothly one by one without scrolling the whole page sideways.

### 2. Navigation Drawer & Bottom Bar (~2 min)
- Tap the menu button (`Menu`) in the top-right header on the landing page, then tap the backdrop and the `X` button.
- Open `pages/dashboard.html`, tap the bottom bar links, and check around the iPhone home indicator / Android gesture bar.
  - **Pass looks like:** Drawer slides cleanly, page behind stops scrolling while open, and the bottom nav clears the home bar without clipping icons or labels.

### 3. Tabs, Dropdowns, Modals & Tooltips (~3 min)
- On the landing page, switch themes (`Default`, `Dark`, `Mint`), click a `Copy` button, and switch the `Shell & Feedback` / `Forms & Progress` tabs.
- On `pages/showcase.html`:
  - Open a **Dropdown**, then tap empty space or a heading outside the menu.
  - Tap a **Tooltip** trigger, then tap outside it.
  - Open a **Modal**, try scrolling the background, then tap `Close` or `X`.
  - **Pass looks like:** Dropdown and tooltip close immediately on a single outside tap (no double-tap needed), modal fits on screen without clipped buttons.

### 4. Typing & iOS Zoom Check (~3 min)
- Open `pages/form.html` and tap into text inputs, `<select>` dropdowns, checkboxes, and switches.
  - **Pass looks like:** On iPhone Safari, tapping an input does **not** zoom the viewport in awkwardly; checkboxes/switches register reliably on first tap.

---

## How to Report Anything Broken

Open an issue at `https://github.com/anggafartiteur/wakuframe/issues` with:
- **Device & browser:** e.g., `iPhone 13 / iOS 18 Safari` or `Pixel 7 / Android 15 Chrome`
- **Page URL & step:** e.g., `pages/showcase.html -> Dropdown outside tap`
- **What happened + screenshot:** 1 sentence plus a photo/screenshot of the screen
