---
title: "Apa Itu Wakuframe dan Mengapa Membuat Kit UI Admin Baru?"
date: "2026-12-13"
summary: "Mengapa kami membuat kit UI admin neo-brutalist tanpa dependensi tambahan dengan HTML, CSS, dan sedikit JavaScript — serta arti status pra-1.0 saat ini."
tags: [architecture, neo-brutalism, release]
lang: id
slug: what-is-wakuframe-and-why
---

Wakuframe adalah kit UI admin bergaya neo-brutalist yang ditulis bersih dari nol (clean-room) menggunakan HTML, CSS, dan sedikit JavaScript progresif. Kit ini memiliki nol dependensi runtime, berjalan langsung lewat protokol `file://` maupun di belakang backend server-rendered apa pun, dan dirilis dengan lisensi MIT.

## Mengapa memilih HTML, CSS, dan JS polos?

Sebagian besar panel admin internal, dashboard CRUD, dan alat back-office tidak membutuhkan router sisi klien, runtime virtual DOM, atau pipeline bundler yang rumit. Tim yang bekerja dengan PHP (Laravel, CodeIgniter), Python (Django, Flask, FastAPI), Go, Ruby on Rails, Java, .NET, atau HTML statis sering kali hanya membutuhkan CSS siap pakai dan komponen interaktif yang aksesibel tanpa mengikat template ke framework JavaScript tertentu.

Wakuframe dirancang untuk alur kerja tersebut:

- **Satu berkas CSS dan satu berkas JS (`dist/`):** Cukup pasang `dist/wakuframe.min.css` dan `dist/wakuframe.min.js` melalui tag `<link>` dan `<script defer>`, atau gunakan entry ESM (`dist/wakuframe.esm.js`) bila memakai bundler seperti Vite.
- **Jalan langsung lewat `file://`:** Semua modul interaktif (`sidebar`, `dropdown`, `modal`, `tabs`, `toast`, `tooltip`) dikompilasi sebagai modul IIFE pada `window.Wakuframe`, sementara 34 ikon geometris disuntikkan menjadi sprite `<svg>` inline saat runtime agar `<use href="#wk-icon-...">` tetap berfungsi di disk lokal.
- **Tanpa dependensi runtime eksternal:** Bahkan skrip build (`scripts/build.mjs`) dan audit QA inti (`scripts/qa.mjs`) hanya memakai modul bawaan Node.js.

## Mengapa gaya neo-brutalist untuk antarmuka admin?

Bagi antarmuka admin yang padat data, batas yang tegas, pemisahan permukaan yang jelas, dan bayangan offset keras membantu pengguna memindai layar dengan cepat:

- **Hierarki visual yang tegas:** Garis batas tebal (`--wk-border-width-thick`) dan permukaan kontras tinggi memisahkan sidebar, bilah filter, tabel data, dan alert tanpa bergantung pada bayangan buram yang tipis.
- **Aksesibilitas kontras tinggi:** Seluruh pasangan warna teks dan latar pada tema `default`, `dark`, dan `mint` diverifikasi secara terprogram agar memenuhi standar WCAG AA (`>= 4.5:1`), dilengkapi outline `:focus-visible` dan dukungan `prefers-reduced-motion`.
- **Namespace `wk-` bersih:** Seluruh kelas (`wk-*`), variabel CSS (`--wk-*`), dan simbol ikon (`#wk-icon-*`) dibuat dari nol agar tidak bertabrakan dengan stylesheet proyek lain.

## Status pra-1.0 dan batasan yang jujur

Wakuframe saat ini berada pada versi **`v0.2.0` (pra-1.0)**. Ada dua hal penting yang perlu diketahui:

1. **API masih dapat berubah sebelum `v1.0.0`:** Nama kelas, token CSS, dan hook JavaScript sudah terdokumentasi dan diuji, tetapi penyempurnaan sebelum rilis `1.0.0` masih mungkin terjadi.
2. **Batasan pengujian ditulis apa adanya:** Pengujian render Chromium headless (`320px` hingga `1440px`) dan emulasi sentuh `375px` sudah lolos, sedangkan Firefox, WebKit/Safari, dan runtime server Tier 2 belum diverifikasi di lingkungan build saat ini. Rincian lengkapnya tercatat di [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

Untuk langsung melihat hasilnya, Anda dapat membuka [Pusat Demo Langsung]({{root}}id/demo/index.html) atau membaca [jembatan dokumentasi]({{root}}id/docs/index.html).
