# Product Requirements Document (PRD) — Redesign UI & Perbaikan Logika C4.5

## 1. Latar Belakang & Tujuan
Aplikasi Prediksi Nilai dan Rekomendasi Mata Kuliah (UNTAR) sudah memiliki fondasi Express + EJS + MongoDB + Passport yang berjalan. Update ini bertujuan untuk:
1. **Memperbaiki pengalaman visual:** Mengganti tampilan lama yang terlalu kaku menjadi **Modern Soft Bento** yang ramah mahasiswa, ringan, dan nyaman di desktop maupun HP.
2. **Memastikan keakuratan algoritma C4.5:** Memastikan halaman dashboard dan rekomendasi benar-benar menjalankan perhitungan 3 komponen utama C4.5 (**Entropy**, **Information Gain**, dan **Gain Ratio**) secara *real-time* dari data historis MongoDB.
3. **Menjaga stabilitas alur data & keamanan:** Memastikan alur `/IndexMhs` → `/Rekomendasi` → `/HasilRek` tidak mudah error (misalnya saat user langsung buka `/HasilRek` tanpa lewat `/IndexMhs`) serta mengamankan manajemen data Admin.

---

## 2. Peran Pengguna & Kebutuhan Fungsional

### A. Mahasiswa (Wajib Login — `isLoggedIn`)
| Rute | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/IndexMhs` | Dashboard & Mesin C4.5 | Menampilkan ringkasan profil/IPK singkat, tombol/panel hasil kalkulasi **C4.5** (*Entropy(S)*, *Information Gain*, *Split Info*, *Gain Ratio*, dan *Root Node* terpilih) dari seluruh data historis mahasiswa, serta CTA menuju pemilihan peminatan. |
| `/Rekomendasi` | Pilih Peminatan | Menampilkan 4 kartu peminatan interaktif (**Data Science**, **Intelligent Systems**, **Game Development**, **Advanced Programming**) lengkap dengan indikator kecocokan awal dari hasil C4.5. |
| `/HasilRek` | Hasil Prediksi & Rekomendasi | Menampilkan daftar mata kuliah terbaik pada peminatan terpilih, nilai minimum kelulusan/syarat, **prediksi nilai** mahasiswa (A/B/C), estimasi total SKS (membantu mahasiswa dengan jatah SKS terbatas), serta alasan/aturan pohon keputusan yang dipakai. |
| `/DNilaiMhs` | Daftar Nilai Saya | Menampilkan seluruh riwayat nilai mata kuliah milik mahasiswa yang sedang login, nilai rata-rata/IPK, dan visualisasi kekuatan per kategori mata kuliah. |
| `/DRek` | Katalog Mata Kuliah | Menampilkan katalog lengkap mata kuliah per peminatan (kode MK, nama, SKS, peminatan) dengan fitur filter peminatan dan pencarian cepat. |

**Perbaikan Alur Data (`/IndexMhs` → `/Rekomendasi` → `/HasilRek`):**
- Pertahankan dukungan `localStorage` jika masih dipakai oleh skrip lama, **tetapi** tambahkan *guard/fallback*: jika user membuka `/HasilRek` secara langsung dan `localStorage` kosong, tampilkan *empty state* yang ramah dengan tombol kembali ke `/IndexMhs` (atau hitung otomatis di sisi server dari session user agar tidak pernah crash/blank).

### B. Admin (Wajib Login sebagai `Admin` — `isAdmin`)
| Rute | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/datamatakuliah` | Manajemen Data Nilai (CRUD) | Melihat seluruh data nilai mahasiswa dalam tabel rapi dengan pencarian/filter, serta **Tambah**, **Ubah**, dan **Hapus** data nilai menggunakan modal yang bersih dan responsif. |
| Integrasi Langsung | Sinkronisasi Dataset C4.5 | Setiap perubahan data historis/nilai oleh Admin otomatis memengaruhi hasil perhitungan C4.5 di sisi mahasiswa (tanpa perlu restart server atau ubah angka hardcode). |

### C. Autentikasi & Keamanan
- Halaman Login & Register menggunakan Passport dengan tampilan Soft Bento yang seragam.
- Proteksi ketat: mahasiswa biasa tidak boleh bisa mengakses `/datamatakuliah` (harus redirect + pesan flash/alert).
- Penanganan koneksi MongoDB: aplikasi tidak boleh langsung crash tanpa pesan jelas saat database gagal terhubung.
- *Catatan Operasional:* Password MongoDB Atlas wajib dirotasi/diganti di `.env` karena riwayat git lama pernah mengekspos kredensial lama.

---

## 3. Kriteria Selesai (Acceptance Criteria)
- [ ] Seluruh halaman EJS (`/IndexMhs`, `/Rekomendasi`, `/HasilRek`, `/DNilaiMhs`, `/DRek`, `/datamatakuliah`, Login, Register) menggunakan design system **Modern Soft Bento** dari `public/css/app.css`.
- [ ] Light Mode & Dark Mode berjalan otomatis mengikuti sistem (`prefers-color-scheme`) sekaligus memiliki tombol toggle manual yang tersimpan di `localStorage`.
- [ ] Perhitungan C4.5 menggunakan data dinamis dari MongoDB (tidak ada angka hardcode `20` atau hasil fiktif), dan menampilkan breakdown **Entropy**, **Information Gain**, dan **Gain Ratio** secara akurat.
- [ ] Salah ketik `"Intelligent Systems"` sudah konsisten di seluruh tampilan, database seed, dan route.
- [ ] Fitur Tambah, Edit, dan Hapus data nilai di `/datamatakuliah` berfungsi penuh dengan validasi input dan modal tanpa error konsol.
- [ ] Layout responsif di ukuran layar HP (375px), tablet (768px), dan desktop (1280px+).
