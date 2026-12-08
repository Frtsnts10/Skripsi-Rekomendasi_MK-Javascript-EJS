# Ringkasan Aplikasi

**Nama:** Aplikasi Prediksi Nilai dan Rekomendasi Mata Kuliah (Universitas Tarumanagara)
**Jenis:** Aplikasi web tugas akhir (skripsi) Teknik Informatika
**Teknologi:** Node.js, Express, EJS, MongoDB (Mongoose), Passport untuk login

## Fungsi aplikasi

Aplikasi ini membantu mahasiswa memilih peminatan dan mata kuliah berdasarkan
riwayat nilai. Tujuannya supaya mahasiswa tidak salah ambil mata kuliah,
terutama yang jatah SKS-nya terbatas.

### Alur mahasiswa

1. Login, lalu masuk ke dashboard (`/IndexMhs`). Di halaman ini sistem
   menjalankan algoritma **C4.5** (entropy dan information gain) atas data
   nilai historis semua mahasiswa.
2. Memilih peminatan di `/Rekomendasi`: Data Science, Intelligence Systems,
   Game Development, atau Advanced Programming.
3. Melihat hasil di `/HasilRek`, yaitu mata kuliah terbaik di peminatan itu,
   nilai minimumnya, dan **prediksi nilai** mahasiswa tersebut.

Mahasiswa juga bisa melihat nilai sendiri (`/DNilaiMhs`) dan daftar mata
kuliah per peminatan (`/DRek`).

### Alur admin

Login dengan username `Admin`, lalu mengelola data nilai mahasiswa (tambah,
ubah, hapus) di `/datamatakuliah`.

## Pengembangan yang sudah dilakukan

- **Perbaikan bug:** fitur tambah/edit data nilai yang rusak, aplikasi yang
  crash saat start di Linux, aplikasi yang mati total saat database gagal
  terhubung, halaman `/DNilaiAdm` yang crash, salah ketik "Intelligent
  Systems" yang membuat satu peminatan tidak pernah menampilkan hasil, dan
  jumlah data historis yang di-hardcode 20.
- **Keamanan:** password database dan session secret dipindah ke `.env`, dan
  halaman admin sekarang wajib login.
- **Kerapian:** struktur folder dirapikan, file yang tidak terpakai dipisahkan
  ke `legacy/` dan `docs/`, serta README berisi panduan menjalankan aplikasi.
- **Desain UI baru:** semua halaman memakai satu design system bergaya Fluent
  (`public/css/app.css`) dengan warna aksen biru, kartu bersudut membulat, dan
  dukungan dark mode.

## Yang masih perlu dilakukan

- Ganti password MongoDB Atlas. Password lama masih terlihat di riwayat git.
- Uji alur lengkap dengan database asli; bagian ini belum teruji.

Cara menjalankan aplikasi ada di [README.md](README.md).
