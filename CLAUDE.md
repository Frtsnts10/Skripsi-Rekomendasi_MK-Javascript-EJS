# CLAUDE.md — Aplikasi Prediksi Nilai & Rekomendasi Mata Kuliah (UNTAR)

File ini adalah panduan utama untuk Claude Code saat merombak tampilan UI (menuju **Modern Soft Bento**) dan memperbaiki logika **Algoritma C4.5** pada proyek skripsi Teknik Informatika Universitas Tarumanagara. Baca file ini beserta seluruh dokumentasi di folder `/docs` sebelum menulis atau mengubah kode apa pun.

## 1. Ringkasan Proyek
- **Aplikasi:** Aplikasi Prediksi Nilai dan Rekomendasi Mata Kuliah (Universitas Tarumanagara — Teknik Informatika).
- **Tujuan Utama:** Membantu mahasiswa memilih peminatan (*Data Science*, *Intelligent Systems*, *Game Development*, *Advanced Programming*) dan mata kuliah berdasarkan riwayat nilai historis, terutama bagi mahasiswa dengan jatah SKS terbatas.
- **Target Update Ini:**
  1. Merombak UI dari gaya Microsoft Fluent yang kaku menjadi **Modern Soft Bento** (lebih cair, segar, responsif, mendukung Light & Dark mode).
  2. Memperbaiki mesin perhitungan **C4.5** agar benar-benar menghitung **Entropy**, **Information Gain**, **Split Information**, dan **Gain Ratio** secara dinamis dari seluruh data historis di MongoDB (tidak lagi hardcode 20 data atau angka statis).

## 2. Tech Stack & Lingkungan
- **Runtime & Framework:** Node.js + Express.js
- **View Engine:** EJS (`views/`)
- **Database:** MongoDB + Mongoose 6 (`models/`)
- **Authentication:** Passport.js + Express Session (`middleware/isLoggedIn`, `isAdmin`)
- **Styling:** Single design system berbasis CSS Variables di `public/css/app.css` (plus vanilla JS modular di `public/js/` jika diperlukan).

## 3. Referensi Dokumentasi Wajib (`/docs`)
Baca dokumen berikut sebelum mulai mengerjakan kode:
1. `@docs/architecture.md` — Peta struktur folder eksisting (`app.js`, `routes/`, `controllers/`, `models/`, `views/`) dan daftar hal yang harus diaudit dulu.
2. `@docs/algorithm.md` — Rumus matematis resmi **C4.5** (*Entropy*, *Information Gain*, *Split Info*, *Gain Ratio*), *Decision Tree*, dan alur data historis.
3. `@docs/prd.md` — Kebutuhan fungsional tiap halaman (Mahasiswa & Admin), perbaikan alur data, keamanan, dan *Acceptance Criteria*.
4. `@docs/design.md` — Sistem desain **Modern Soft Bento**, token warna Light/Dark mode, tipografi, komponen kartu, dan kompatibilitas modal/JS.
5. `@docs/plan.md` — Urutan eksekusi bertahap dari Phase 0 sampai Phase 4.

## 4. Aturan Teknis & Guardrails
- **Audit Dulu (Phase 0):** Inspeksi `package.json`, `app.js`, `routes/`, `controllers/`, `models/`, dan `views/` eksisting sebelum mengubah satu baris kode pun.
- **Jangan Rusak Auth & Middleware:** Pertahankan alur register/login Passport serta proteksi `isLoggedIn` (halaman mahasiswa) dan `isAdmin` (khusus akun `Admin` pada `/datamatakuliah`).
- **Jangan Sentuh Folder Referensi:** Biarkan folder `docs/` (draft algoritma lama) dan `legacy/` tetap utuh sebagai referensi historis, jangan impor kode dari `legacy/`.
- **Keamanan Kredensial:** Jangan pernah menaruh URI MongoDB, password, atau session secret secara *hardcode* di kode. Pastikan semua kredensial dibaca dari `.env`.
- **Kompatibilitas Modal & CRUD:** Jika mengubah class CSS di `public/css/app.css`, pastikan JavaScript modal Tambah/Edit/Hapus di halaman `/datamatakuliah` tetap berfungsi mulus (atau refaktor JS modal secara bersih tanpa memutus aksi form).
- **Dinamis dari Database:** Jumlah data historis untuk C4.5 harus dibaca dinamis (`data.length`) dari koleksi MongoDB, bukan di-hardcode.

## 5. Cara Eksekusi
Kerjakan bertahap mengikuti **Phase 0 sampai Phase 4** di `@docs/plan.md`. Konfirmasi temuan Phase 0 dan uji aplikasi setiap selesai satu fase sebelum lanjut ke fase berikutnya.
