# Execution Plan & Checklist — Redesign Soft Bento & Perbaikan C4.5

Jalankan pengerjaan secara bertahap dari **Phase 0 sampai Phase 4**. Laporkan hasil setiap fase dan verifikasi aplikasi sebelum berpindah ke fase berikutnya.

---

## Phase 0: Audit Codebase Eksisting (Wajib Pertama)
- [ ] Baca `CLAUDE.md` dan seluruh file di `/docs`.
- [ ] Inspeksi `package.json`, `app.js`, `routes/`, `controllers/`, `middleware/`, `models/`, `views/`, dan `public/css/app.css`.
- [ ] Lengkapi bagian `[AUTO-FILL BY CLAUDE]` pada `docs/architecture.md`.
- [ ] Petakan struktur field koleksi data historis & data nilai di MongoDB agar sesuai dengan input algoritma C4.5.
- [ ] Pastikan tidak ada lagi typo `"Intelligence Systems"` (harus `"Intelligent Systems"`) dan tidak ada angka hardcode `20` pada jumlah data historis.

## Phase 1: Perbaikan Mesin Algoritma C4.5 (`services/c45Engine.js`)
- [ ] Buat modul `services/c45Engine.js` yang mengimplementasikan secara akurat:
  - [ ] `calculateEntropy()` (aman terhadap `p = 0`).
  - [ ] `calculateInformationGain()`.
  - [ ] `calculateSplitInfo()` & `calculateGainRatio()` (aman terhadap pembagian nol).
  - [ ] `buildDecisionTree()` & `predictStudent()`.
- [ ] Hubungkan `services/c45Engine.js` ke controller `/IndexMhs`, `/Rekomendasi`, dan `/HasilRek` menggunakan seluruh data historis dari MongoDB secara dinamis.
- [ ] Tambahkan *unit test* sederhana (atau skrip verifikasi Node.js) untuk memastikan angka *Entropy*, *Information Gain*, dan *Gain Ratio* valid secara matematis dan tidak menghasilkan `NaN`/`Infinity`.

## Phase 2: Design System Modern Soft Bento (`public/css/app.css` & Partials)
- [ ] Rombak `public/css/app.css` menjadi token **Modern Soft Bento** sesuai `docs/design.md` (Light & Dark mode, kartu `rounded-3xl`, bayangan lembut, gradien latar halus, font `Plus Jakarta Sans` + `JetBrains Mono`).
- [ ] Pastikan class kompatibilitas Bootstrap 4 untuk modal, alert, form, dan tombol tetap berjalan mulus untuk JS eksisting.
- [ ] Rapikan/buat EJS partials (`views/partials/head.ejs`, `navbar.ejs`, `footer.ejs`) dengan *floating glassmorphic navbar* dan toggle Light/Dark Mode persisten (`localStorage`).

## Phase 3: Implementasi UI per Halaman (EJS)
- [ ] **Auth (Login & Register):** Perbarui tampilan menjadi kartu Soft Bento terpusat dengan validasi/alert yang jelas.
- [ ] **Dashboard (`/IndexMhs`):** Tampilkan hero 3 langkah, 4 kartu metrik C4.5 dinamis, serta tabel breakdown **Entropy, Information Gain, Split Info, dan Gain Ratio** dengan sorotan pada *Root Node*.
- [ ] **Pilih Peminatan (`/Rekomendasi`):** Buat grid 2x2 kartu interaktif untuk 4 peminatan (*Data Science*, *Intelligent Systems*, *Game Development*, *Advanced Programming*).
- [ ] **Hasil Rekomendasi (`/HasilRek`):** Tampilkan daftar mata kuliah rekomendasi, nilai minimum, prediksi nilai, alasan pohon keputusan, serta ringkasan SKS + *fallback* aman jika `localStorage` kosong.
- [ ] **Daftar Nilai (`/DNilaiMhs`) & Katalog (`/DRek`):** Rapikan tabel menjadi tampilan modern, tampilkan rata-rata nilai di kartu header, dan tambahkan filter/pencarian cepat di `/DRek`.
- [ ] **Admin CRUD (`/datamatakuliah`):** Perbarui tabel manajemen data nilai dan modal Tambah/Edit/Hapus dengan gaya Soft Bento, pastikan seluruh operasi CRUD terhubung bersih ke MongoDB.

## Phase 4: QA, Keamanan & Verifikasi Akhir
- [ ] Uji alur lengkap Mahasiswa: Login → `/IndexMhs` → `/Rekomendasi` → `/HasilRek` → `/DNilaiMhs` → `/DRek` → Logout.
- [ ] Uji akses paksa: pastikan akun Mahasiswa biasa ditolak saat membuka `/datamatakuliah`.
- [ ] Uji alur lengkap Admin: Login `Admin` → Tambah nilai → Edit nilai → Hapus nilai → cek bahwa angka di `/IndexMhs` ikut berubah dinamis.
- [ ] Uji responsivitas di layar HP (375px), tablet (768px), dan desktop (1280px+) pada Light Mode & Dark Mode.
- [ ] Verifikasi `.env.example` tersedia, `.env` masuk `.gitignore`, dan tidak ada kredensial/password lama yang tersisa di kode.
