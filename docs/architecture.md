# Architecture & Existing Codebase Map — UNTAR C4.5 App

Dokumen ini memetakan kondisi repositori eksisting agar perubahan UI dan perbaikan logika C4.5 berjalan rapi tanpa merusak fitur yang sudah stabil.

---

## 1. Struktur Folder Eksisting
```text
root/
├── app.js            # Entry point: Express, session, Passport, koneksi MongoDB
├── routes/           # Daftar route Mahasiswa, Admin, dan Auth
├── controllers/      # Logika CRUD data nilai & pemrosesan halaman
├── middleware/       # Pengecekan login (isLoggedIn) dan admin (isAdmin)
├── models/           # Skema MongoDB (Mongoose 6): akun, data nilai, data historis
├── views/            # Halaman EJS (Mahasiswa, Admin, Login/Register, Partials)
├── public/css/       # Design system tunggal (app.css)
├── services/         # Mesin algoritma C4.5 server-side
├── docs/             # Draft algoritma lama (referensi - jangan dihapus)
└── legacy/           # View lama (referensi - jangan dipakai)
```

### Hasil Audit Repo (Phase 0)

**Daftar file di `routes/`:**
- `routes/index.js` — Auth (GET/POST Login, GET/POST Register, GET Logout), semua rute mahasiswa (IndexMhs, Rekomendasi, HasilRek, DNilaiMhs, DRek, inputNilai, input), rute admin (IndexAdmin, DNilaiAdm).
- `routes/datamatakuliah.js` — CRUD data nilai admin: GET /, POST /, PUT /, DELETE /:id. Semua dilindungi `isAdmin`.

**Daftar file di `controllers/`:**
- `controllers/usercontroller.js` — Logika CRUD: `viewmatakuliah` (render tabel), `add` (create dokumen baru), `edit` (update by id), `destroy` (delete by id). Membangun array `matkul` dari `body.nama_MK${i}/nilai${i}/hasil${i}` untuk 9 MK (MATKUL_COUNT=9).

**Daftar skema & field di `models/`:**
- `models/ModelLogin.js` — Model `DataLogin`: `{ username: String, password: String }` + passportLocalMongoose plugin.
- `models/DataTest.js` — Model `datauser`: `{ Nama: String, NIM: String, matkul: [{ Kode_MK, nama_MK, nilai, hasil }] }`. Menyimpan nilai mahasiswa saat ini.
- `models/DataHistori.js` — Model `datahistori`: `{ Nama: String, NIM: String, Rek: Boolean, Kelompok: [{ nama_Kel: String, MK: [{ Kode_MK, nama_MK, Nilai, hasil }] }] }`. Dataset historis untuk C4.5. Target class = `Rek` (Boolean). Atribut = field `hasil` per `MK`.

**Daftar template di `views/`:**
- `Login.ejs`, `Register.ejs` — Auth
- `Home.ejs` — Landing page publik
- `IndexMhs.ejs` — Dashboard mahasiswa (4377 baris; berisi *seluruh* pohon keputusan C4.5 inline sebagai EJS server-side + JS client-side)
- `IndexAdmin.ejs` — Dashboard admin
- `Rekomendasi.ejs` — Pemilihan peminatan (4 track)
- `HasilRek.ejs` — Hasil rekomendasi MK
- `DNilaiMhs.ejs` — Daftar nilai mahasiswa
- `DNilaiAdm.ejs` — Daftar nilai admin
- `DRek.ejs` — Katalog MK
- `input.ejs`, `inputNilai.ejs` — Form input nilai
- `index.ejs`, `table.ejs`, `modal.ejs` — Admin CRUD (`/datamatakuliah`)
- `views/partials/head.ejs`, `navbar.ejs`, `footer.ejs` — Shared partials (dibuat di Phase 2)

**Lokasi kode C4.5 saat ini:**
- Seluruh perhitungan C4.5 (Entropy, Gain, loop per level 1–5) ada **inline di `views/IndexMhs.ejs`** sebagai blok `<% ... %>` EJS server-side (~baris 196–1446).
- Prediksi nilai mahasiswa (pANM*) dihitung dalam `<script>` JS client-side di baris ~3875–3964 menggunakan pendekatan rata-rata berbasis Mhs1–Mhs10 (bukan C4.5 murni).
- **Target:** Pindahkan seluruh logika ke `services/c45Engine.js` (server-side Node.js), kirim hasilnya ke template via `res.render`.

---

## 2. Alur Rute & Data Antar Halaman

### Alur Saat Ini
`/IndexMhs` (C4.5 inline EJS + JS client-side localStorage) → `/Rekomendasi` (dropdown) → `/HasilRek` (baca localStorage)

### Target Peningkatan Arsitektur
1. **`services/c45Engine.js`:** Entropy, Information Gain, Split Info, Gain Ratio, Decision Tree, predictStudent — semua di Node.js, hasilnya dikirim ke EJS via `res.render`.
2. **Fallback aman:** `/HasilRek` membaca `req.query.peminatan` atau `req.session.peminatan` jika localStorage kosong; tampilkan empty-state jika keduanya kosong.
3. **EJS Partials:** `views/partials/head.ejs`, `navbar.ejs`, `footer.ejs` agar font, CSS, dan toggle dark mode konsisten.

---

## 3. Aturan Keamanan & Operasional
- **Environment Variables:** `MONGODB_URI` (utama) atau `DATABASEURL` (fallback) + `SESSION_SECRET` + `PORT`. `.env.example` tersedia, `.env` masuk `.gitignore`.
- **Graceful DB Error Handling:** `mongoose.connect().catch(err => console.error(...))` sudah ada di `app.js`.
- **Proteksi Role:** `isLoggedIn` untuk semua rute mahasiswa; `isAdmin` untuk semua endpoint mutasi admin.
