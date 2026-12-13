# Ringkasan Aplikasi

**Nama:** Aplikasi Prediksi Nilai dan Rekomendasi Mata Kuliah (Universitas Tarumanagara)
**Jenis:** Aplikasi web tugas akhir (skripsi) Teknik Informatika
**Teknologi:** Node.js, Express, EJS, MongoDB (Mongoose 6), Passport untuk login

## Tujuan

Membantu mahasiswa memilih peminatan dan mata kuliah berdasarkan riwayat
nilai, supaya tidak salah ambil mata kuliah, terutama mahasiswa yang jatah
SKS-nya terbatas.

## Fungsi

### Mahasiswa

| Halaman | Fungsi |
|---|---|
| `/IndexMhs` | Dashboard. Menjalankan algoritma **C4.5** (entropy dan information gain) atas nilai historis semua mahasiswa untuk menghasilkan prediksi nilai. |
| `/Rekomendasi` | Memilih peminatan: Data Science, Intelligence Systems, Game Development, atau Advanced Programming. |
| `/HasilRek` | Menampilkan mata kuliah terbaik di peminatan itu, nilai minimumnya, dan **prediksi nilai** mahasiswa. |
| `/DNilaiMhs` | Daftar nilai milik mahasiswa yang login, beserta rata-ratanya. |
| `/DRek` | Katalog mata kuliah per peminatan (kode dan SKS). |

Urutan alur rekomendasi: `/IndexMhs` → `/Rekomendasi` → `/HasilRek`. Data
dioper antarhalaman lewat `localStorage` browser, jadi urutannya harus
seperti itu.

### Admin

Login dengan username `Admin`, lalu mengelola data nilai mahasiswa (tambah,
ubah, hapus) di `/datamatakuliah`.

### Akun

Register dan login dengan Passport. Halaman mahasiswa wajib login, dan
halaman admin hanya bisa dibuka oleh akun `Admin`.

## Konsep desain

Tampilannya bergaya **Fluent** (bahasa desain Microsoft): bersih, tenang, dan
fokus ke isi.

- **Satu design system** di `public/css/app.css`, dipakai oleh semua halaman.
  Warna, jarak, sudut, dan bayangan didefinisikan sebagai variabel CSS,
  sehingga tampilan konsisten dan mudah diubah dari satu tempat.
- **Warna:** satu warna aksen biru (`#0f6cbd`) untuk tombol utama dan link, di
  atas latar abu-abu muda dan permukaan putih. Merah, kuning, dan hijau hanya
  dipakai untuk status (hapus, edit, berhasil).
- **Bentuk:** kartu dan tombol bersudut membulat (6–16px) dengan bayangan
  halus untuk memberi kedalaman.
- **Tipografi:** font Inter (mirip Segoe UI, font khas Fluent) dengan hierarki
  judul yang jelas.
- **Dark mode** otomatis mengikuti pengaturan perangkat.
- **Responsif:** layout menyesuaikan layar HP.
- **Komponen:** top bar, hero, kartu, tombol (primary/secondary/outline),
  form, tabel, alert, dan modal. Nama class-nya sengaja sama dengan Bootstrap 4
  supaya JavaScript modal yang sudah ada tetap berfungsi.

## Struktur kode

```
app.js            Entry point, konfigurasi Express, session, Passport, MongoDB
routes/           Daftar route
controllers/      Logika CRUD data nilai
middleware/       Pengecekan login (isLoggedIn) dan admin (isAdmin)
models/           Skema MongoDB: akun, data nilai, data historis
views/            Halaman EJS
public/css/       Design system
docs/             Draft algoritma lama (referensi)
legacy/           View lama yang tidak dipakai (referensi)
```

## Pengembangan yang sudah dilakukan

- **Perbaikan bug:** fitur tambah/edit data nilai, crash saat start di Linux,
  aplikasi mati saat database gagal terhubung, halaman `/DNilaiAdm` yang
  crash, salah ketik "Intelligent Systems", dan jumlah data historis yang
  di-hardcode 20.
- **Keamanan:** kredensial dipindah ke `.env`, halaman admin wajib login, dan
  dependency diupdate (temuan `npm audit` turun dari 29 jadi 2 level sedang).
- **Kerapian:** struktur folder dirapikan dan README berisi panduan menjalankan
  aplikasi.
- **UI baru** dengan design system di atas.

## Yang masih perlu dilakukan

- Ganti password MongoDB Atlas, karena password lama masih terlihat di riwayat
  git.
- Uji alur lengkap dengan database asli.

Cara menjalankan aplikasi ada di [README.md](README.md).
