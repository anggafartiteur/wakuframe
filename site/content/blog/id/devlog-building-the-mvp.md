---
title: "Devlog: Membangun MVP hingga v0.2.0"
date: "2026-12-14"
summary: "Catatan teknis hal-hal yang dibangun di Wakuframe v0.1.0 dan v0.2.0 — token, shell 960px, 34 ikon, penguatan sentuh mobile, tema @layer, serta hal yang belum diverifikasi."
tags: [devlog, accessibility, qa]
lang: id
slug: devlog-building-the-mvp
---

Devlog ini merangkum pekerjaan rekayasa nyata pada `v0.1.0` dan `v0.2.0`, berdasarkan [DECISIONS.md]({{root}}DECISIONS.md) dan [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## Apa yang sudah dibangun

### 1. Token dua tingkat, kaskade CSS `@layer`, dan 3 tema

Seluruh nilai desain dipusatkan ke dalam dua tingkat token:

- `src/css/tokens-core.css` mendefinisikan palet mentah dan skala literal (`--wk-raw-*`).
- `src/css/tokens-semantic.css` memetakan peran semantik (`--wk-*`, total 79 token termasuk `--wk-touch-target: 2.75rem`) tanpa satu pun warna literal di CSS hilir.

Setiap berkas CSS membungkus aturannya dalam urutan eksplisit: `@layer tokens, base, layout, components, utilities, overrides;`. Tiga tema (`themes/default.css`, `themes/dark.css`, dan `themes/mint.css`) berada di `@layer overrides` dan diverifikasi secara terprogram oleh `scripts/qa.mjs` untuk memenuhi WCAG AA (`>= 4.5:1`), dengan rasio minimum terukur `5.01:1` (`default` dan `mint`) serta `5.73:1` (`dark`).

### 2. Shell responsif, 34 ikon geometris, dan siklus hidup JS subtree

- **Breakpoint shell 960px:** Viewport `< 960px` merender `.wk-sidebar` sebagai drawer off-canvas lengkap dengan backdrop dan penguncian gulir; viewport `>= 960px` merender rail tetap (`260px` terbuka, `72px` diciutkan) dengan penyimpanan `localStorage` berbungkus `try/catch` agar aman di `file://`.
- **34 ikon SVG geometris:** `Wakuframe.initIcons()` menyuntikkan `#wk-icon-sprite` sekali ke DOM berisi 34 `<symbol>` geometris 24×24 agar tidak memicu error CORS saat dibuka dari `file://`.
- **Siklus hidup & custom event:** `Wakuframe.register(name, { init, destroy })`, `Wakuframe.init(root)` / `destroy(root)` berbasis subtree, serta event `wk:*` (`wk:sidebar:*`, `wk:dropdown:*`, `wk:modal:*`, `wk:tab:change`, `wk:toast:show`) memudahkan integrasi ulang untuk htmx, Turbo, atau mount SPA.
- **Gerbang ekstensi tanpa ubah inti:** `extensions/callout/` membuktikan penambahan CSS (`@layer components`) dan JS (`Wakuframe.register`) di `pages/showcase.html` tanpa menyentuh `src/`.

### 3. Penguatan mobile-first dan QA Playwright Chromium

Pengujian Chromium headless lewat `scripts/qa-render.mjs` pada lebar `320`, `375`, `414`, `768`, `1024`, dan `1440` px menemukan lima masalah tata letak mobile yang lolos dari pemeriksaan statis: luapan off-screen pada `.wk-tooltip::after` nonaktif, pembungkusan URL `code`, `.wk-grid > *` yang membutuhkan `min-width: 0`, pembungkusan kontrol pada lebar `< 480px`, dan `pre` `max-width: 100%`.

Penguatan mobile pada `v0.2.0` mencakup:

- `--wk-touch-target: 2.75rem` (`44px`) pada kontrol interaktif, serta ukuran font input `16px` di bawah `@media (max-width: 767px), (pointer: coarse)` untuk mencegah auto-zoom iOS Safari.
- `viewport-fit=cover`, jarak `env(safe-area-inset-*)`, dan `@media (prefers-reduced-motion: reduce)`.
- Tooltip ramah sentuh (`Wakuframe.initTooltips()`), tabel bertumpuk mobile (`.wk-table--stack`), dan `.wk-bottom-nav`.
- Batas ukuran gzip ketat di `scripts/qa.mjs` (`dist/wakuframe.min.css <= 12 KB` dan `dist/wakuframe.min.js <= 8 KB`).

## Apa yang sudah terverifikasi hari ini

- **QA statis & DOM tiruan (`scripts/qa.mjs`):** Disiplin token, penggunaan 100% dari 79 token, kontras WCAG AA di 3 tema, integritas ID/tautan/ikon pada `pages/*.html`, validasi sintaks `vm.Script`, perilaku DOM tiruan tanpa timer menggantung, dan batas ukuran gzip.
- **Render Playwright Chromium (`scripts/qa-render.mjs`):** Keenam halaman `pages/*.html` dan `integrations/plain-html/index.html` lolos pada lebar `320`, `375`, `414`, `768`, `1024`, dan `1440` px dengan `0` error konsol/halaman dan `0` luapan horizontal, ditambah uji emulasi sentuh `375x812`.
- **Uji asap paket & Tier 1:** Tarball `npm pack` dipasang ke proyek Vite 8 terisolasi (`vite build` berhasil), bersama `composer validate --strict`, `php -l`, `wakuframe-publish`, dan render CLI PHP `Wakuframe\Assets` + tata letak CodeIgniter.

## Apa yang BELUM terverifikasi

Agar batasan pengujian tetap transparan (`KNOWN-ISSUES.md`):

- **Firefox dan WebKit/Safari:** Biner Gecko dan WebKit belum terpasang di lingkungan build saat ini, sehingga tampilan pada Firefox maupun Safari/iOS belum dijalankan.
- **Runtime Tier 2 & framework full-stack:** Starter Python, Ruby on Rails, Go, Java, .NET, Elixir/Phoenix, dan Hugo/Jekyll di `integrations/` belum dieksekusi (runtime tidak tersedia di lingkungan ini), begitu pula server Next.js, Nuxt, SvelteKit, Astro, Express, aplikasi penuh Laravel/CodeIgniter, dan pengambilan CDN langsung sebelum paket dipublikasikan.
- **Batasan komponen statis:** Tooltip CSS tidak mendeteksi tabrakan tepi viewport secara otomatis, `.wk-table-sort` menyerahkan pengurutan baris ke backend/skrip aplikasi, dan formulir demo hanya menampilkan status UI tanpa penyimpanan backend.
