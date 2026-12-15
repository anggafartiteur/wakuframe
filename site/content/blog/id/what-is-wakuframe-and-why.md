---
title: "Apa Itu Wakuframe dan Mengapa Membuat Kit UI Admin Baru?"
date: "2026-12-13"
summary: "Cerita kenapa aku bikin kit UI admin neo-brutalist ringan pakai HTML, CSS, dan sedikit JavaScript — plus arti status pra-1.0 saat ini."
tags: [architecture, neo-brutalism, release]
lang: id
slug: what-is-wakuframe-and-why
---

Kalau pernah bikin panel admin internal buat proyek PHP, Python, Go, atau Rails, pasti pernah ngerasain hal yang sama: niatnya cuma butuh sidebar, tabel, sama formulir yang rapi, eh malah habis waktu ngurusin bundler dan konfigurasi framework.

Dari situ aku kepikiran bikin Wakuframe. Ini kit UI admin bergaya neo-brutalist berlisensi MIT yang dibuat dari nol pakai HTML, CSS, dan sedikit JavaScript, tanpa dependensi runtime tambahan sama sekali.

## Kenapa masih pakai HTML, CSS, dan JS polos?

Kebanyakan dashboard CRUD dan alat back-office sebenarnya tidak butuh router sisi klien atau virtual DOM. Halamannya sudah dirender langsung dari backend — entah pakai Blade, Twig, Jinja2, ERB, Razor, atau file `.html` statis biasa.

Jadi aku merancang Wakuframe supaya gampang diselipkan ke alur kerja seperti itu:

- **Cukup pasang dua berkas:** Tinggal tautkan satu CSS dan satu JS dari `dist/`, langsung jalan. Kalau proyekmu pakai bundler, tersedia juga entry modul standar.
- **Bisa dibuka langsung lewat `file://`:** Banyak tools modern langsung error waktu file HTML dibuka langsung dari disk lokal. Di Wakuframe, modul interaktif (`sidebar`, `dropdown`, `modal`, `tabs`, `toast`, `tooltip`) menempel ke `window.Wakuframe`, dan 34 ikon geometris disuntikkan inline supaya tidak mentok aturan loading SVG lokal.
- **Nol dependensi eksternal:** Bahkan skrip build dan pengecekan otomatisnya cuma mengandalkan modul bawaan Node.js.

Kalau mau lihat struktur berkas dan cara pasangnya, langsung cek [panduan Quick Start]({{root}}docs/quick-start/index.html) atau [jembatan dokumentasi]({{root}}id/docs/index.html).

## Kenapa gaya neo-brutalist?

Jujur, selain memang suka tampilan garis tegas, gaya neo-brutalist ternyata kepakai banget buat layar admin yang padat data.

Garis batas yang tebal, permukaan kontras tinggi, dan bayangan keras bikin mata cepat nangkep mana sidebar, mana bilah filter, dan mana peringatan penting. Tidak perlu nebak-nebak garis abu-abu tipis di atas latar yang hampir sama warnanya.

Semua pasangan warna di tema `default`, `dark`, dan `mint` juga dicek kontrasnya, fokus keyboard kelihatan jelas, dan seluruh kelas pakai awalan `wk-` supaya tidak bentrok sama CSS lain di proyekmu. Detail variabel dan temanya ada di [dokumentasi Tokens & Theming]({{root}}docs/tokens-theming/index.html).

## Status pra-1.0 dan batasan yang jujur

Wakuframe masih berada di tahap pra-1.0, jadi ada dua hal yang aku tulis apa adanya:

1. **Masih bisa berubah sebelum `v1.0.0`:** Nama kelas, variabel CSS, dan helper JavaScript sudah didokumentasikan, tapi aku masih merapikan beberapa bagian sebelum mengunci `1.0.0`.
2. **Cakupan pengujian belum semuanya lengkap:** Render Chromium headless (`320px` sampai `1440px`) dan uji sentuh `375px` sudah lolos, begitu juga starter `plain-html`, uji paket Vite, dan cek CLI PHP. Namun Firefox, Safari/WebKit, serta runtime server di luar Node dan PHP belum dites di lingkungan build saat ini. Daftar lengkapnya aku catat di [KNOWN-ISSUES.md]({{root}}KNOWN-ISSUES.md).

Kalau mau lihat komponennya langsung, mampir saja ke [Pusat Demo Langsung]({{root}}id/demo/index.html) atau [jembatan dokumentasi]({{root}}id/docs/index.html).
