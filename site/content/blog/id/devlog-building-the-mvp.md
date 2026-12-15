---
title: "Devlog: Membangun MVP hingga v0.2.0"
date: "2026-12-14"
summary: "Catatan santai di balik pembuatan Wakuframe v0.1.0 dan v0.2.0 — tata letak responsif, 34 ikon, polesan layar sentuh, 3 tema, dan bagian yang belum dites."
tags: [devlog, accessibility, qa]
lang: id
slug: devlog-building-the-mvp
---

Ini catatan jujur di balik pengerjaan Wakuframe dari `v0.1.0` sampai `v0.2.0` — apa yang aku kerjain, apa yang sempat bikin kaget, dan bagian mana yang memang belum sempat dites. Semua faktanya mengacu langsung ke [DECISIONS.md]({{root}}DECISIONS.md) dan [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

## Apa saja yang dikerjain

Di `v0.1.0`, targetku simpel: bikin kerangka admin yang beneran bisa dipakai tanpa dependensi eksternal dan tetap jalan saat dibuka langsung lewat `file://`.

Aku mulai dari sistem token terpusat (total 79 variabel CSS dari palet dasar sampai peran semantik) supaya CSS komponen tidak pernah menulis warna hex sembarangan. Setelah itu baru masuk ke shell responsif: di layar desktop (`>= 960px`) sidebar tampil sebagai rail tetap yang bisa diciutkan, sedangkan di layar kecil berubah jadi drawer off-canvas lengkap dengan pengunci gulir.

Karena `localStorage` bisa melempar `SecurityError` di mode privasi ketat atau lewat `file://`, penyimpanan status sidebar aku bungkus pakai `try/catch` supaya tetap aman kalau ditolak browser. Untuk ikon, 34 simbol geometris aku suntikkan sekali ke `<svg>` inline di DOM agar tidak pernah gagal dimuat secara lokal.

Masuk ke `v0.2.0`, aku nambahin tema `default`, `dark`, dan `mint`, urutan cascade CSS yang rapi, bundel modular per komponen, serta helper `Wakuframe.init(root)` dan `destroy(root)` biar fragmen dinamis seperti htmx atau Turbo bisa diinisialisasi ulang dengan bersih. Rincian lengkapnya ada di [dokumentasi JavaScript API]({{root}}docs/javascript-api/index.html) dan [Extending Wakuframe]({{root}}docs/extending/index.html).

## Dua hal yang lumayan bikin kaget

### 1. Tooltip tersembunyi yang bikin halaman melebar di 375px

Pemeriksaan statis kadang bikin kita merasa aman terlalu cepat. Waktu cek statis HTML dan CSS sudah hijau semua, aku coba render ulang semua halaman demo pakai Chromium headless dari lebar `320px` sampai `1440px`.

Ternyata elemen `.wk-tooltip::after` yang lagi tidak aktif masih nongkrong di luar layar dan diam-diam bikin halaman melebar ke samping di `320px` dan `375px`. Ditambah lagi ada URL `code` panjang yang tidak mau terpotong, anak grid yang butuh `min-width: 0`, dan beberapa kontrol di bawah `480px` yang belum turun baris. Begitu tooltip nonaktif diubah ke `display: none` dan pembungkusnya dibenahi, masalahnya beres — sekalian jadi pemicu polesan sentuh di `v0.2.0`: target sentuh minimal `44px`, input mobile `16px` agar iOS tidak auto-zoom, tabel bertumpuk mobile, dan navigasi bawah.

### 2. GitHub Pages error gara-gara tag template Python di README

Kejutan lain muncul waktu menayangkan situs statis dari root branch `main`. GitHub Pages secara bawaan menjalankan Jekyll, dan proses build-nya langsung error karena menemukan tag `{{ ... }}` dari contoh template Python di dalam folder `integrations/`.

Solusinya ternyata cukup menaruh satu berkas kosong bernama `.nojekyll` di root repositori supaya GitHub Pages langsung menyajikan HTML statis hasil build tanpa memproses file Markdown contoh integrasi. Lumayan bikin garuk kepala beberapa menit sebelum ketemu penyebabnya.

## Apa yang sudah terverifikasi sekarang

- **Audit statis & DOM tiruan:** Disiplin token warna, kontras tinggi di ketiga tema, integritas ID dan tautan di 6 halaman demo, serta batas ukuran berkas terkompresi (`<= 12 KB` CSS dan `<= 8 KB` JS).
- **Render Chromium headless:** Keenam halaman demo (`pages/*.html`) dan `integrations/plain-html/index.html` lolos di lebar `320px` sampai `1440px` tanpa error konsol dan tanpa geser samping, ditambah uji sentuh `375x812`.
- **Uji asap paket:** Pemasangan tarball ke proyek Vite terisolasi berhasil di-build, dan cek CLI PHP, `composer validate`, serta `php -l` juga lolos.

Angka dan matriks lengkapnya bisa dibaca di [dokumentasi Accessibility & Browsers]({{root}}docs/accessibility-browsers/index.html).

## Apa yang masih berantakan atau belum dites

Biar sama-sama enak dan tidak ada klaim berlebihan, ini bagian yang memang belum aku verifikasi:

- **Firefox dan Safari/WebKit:** Biner kedua browser ini belum terpasang di lingkungan build sekarang, jadi tampilan di Gecko maupun WebKit/iOS belum pernah dijalankan.
- **Runtime server lain:** Starter Python, Rails, Go, Java, .NET, Elixir/Phoenix, dan Hugo/Jekyll di `integrations/` belum dieksekusi langsung di sini, begitu juga server Next.js, Nuxt, SvelteKit, Astro, Express, atau aplikasi penuh Laravel/CodeIgniter. Paket publik di npm, Packagist, dan PyPI juga belum diterbitkan.
- **Batasan komponen statis:** Tooltip CSS murni belum mendeteksi tabrakan tepi layar otomatis, tombol `.wk-table-sort` menyediakan kontrol urut di sisi UI sementara pengurutan barisnya diserahkan ke backend/skrip aplikasi, dan formulir demo belum menyimpan data ke server.

Semua batasan ini tetap aku catat terbuka di [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md) sambil jalan menuju `1.0`.
