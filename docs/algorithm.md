# Spesifikasi Algoritma C4.5 — Prediksi Nilai & Rekomendasi Mata Kuliah

Dokumen ini menjadi *single source of truth* untuk perbaikan mesin perhitungan **C4.5** agar tidak lagi menggunakan angka statis atau jumlah data historis hardcode (`20`).

---

## 1. Tiga Tahap Matematis Utama C4.5

Misalkan $S$ adalah seluruh dataset historis mahasiswa (dengan jumlah total $|S| = N$ yang diambil dinamis dari MongoDB), dan $C = \{c_1, c_2, \dots, c_k\}$ adalah kelas target (misalnya kategori nilai/hasil: `A`, `B`, `C` atau `Direkomendasikan` / `Pertimbangkan`).

### Tahap 1: Entropy — Mengukur Ketidakpastian Data
$$\text{Entropy}(S) = -\sum_{i=1}^{k} p_i \log_2(p_i)$$

- $p_i = \frac{|S_i|}{|S|}$ adalah proporsi data pada kelas ke-$i$.
- Konvensi matematis: jika $p_i = 0$, maka $0 \log_2(0) = 0$ (wajib dijaga di kode agar tidak menghasilkan `NaN`).

### Tahap 2: Information Gain — Mengukur Pengurangan Ketidakpastian per Atribut
Untuk setiap atribut (misalnya nilai mata kuliah prasyarat atau kategori nilai dasar) $A$ yang memiliki nilai diskrit $v \in \text{Values}(A)$:

$$\text{Gain}(S, A) = \text{Entropy}(S) - \sum_{v \in \text{Values}(A)} \frac{|S_v|}{|S|} \cdot \text{Entropy}(S_v)$$

- $S_v$ adalah subset data di mana atribut $A$ bernilai $v$.

### Tahap 3: Split Information & Gain Ratio (Ciri Khas C4.5)
Untuk mengatasi bias *Information Gain* terhadap atribut dengan banyak cabang, C4.5 menormalkan nilai Gain menggunakan **Split Information**:

$$\text{SplitInfo}(S, A) = -\sum_{v \in \text{Values}(A)} \frac{|S_v|}{|S|} \log_2\left(\frac{|S_v|}{|S|}\right)$$

$$\text{GainRatio}(S, A) = \frac{\text{Gain}(S, A)}{\text{SplitInfo}(S, A)}$$

- **Guard Edge Case:** Jika $\text{SplitInfo}(S, A) = 0$ (semua baris memiliki nilai atribut yang sama), tetapkan $\text{GainRatio}(S, A) = 0$ (jangan biarkan `Infinity` atau `NaN`).
- **Pemilihan Node:** Atribut dengan nilai **Gain Ratio tertinggi** dipilih sebagai **Root Node** (dan secara rekursif menjadi *decision node* berikutnya pada sub-cabang).

---

## 2. Diskretisasi Nilai & Pemetaan Prediksi
Jika data historis menyimpan nilai angka (0–100), konversikan secara konsisten ke kategori diskrit sebelum masuk ke C4.5 (sesuaikan dengan skema existing di `models/` setelah audit Phase 0):
- **Tinggi (`A`):** $\ge 80$
- **Sedang (`B`):** $68 - 79$
- **Cukup/Rendah (`C`):** $< 68$

*(Catatan untuk Claude: Cek skema nilai di `models/` dan file referensi di `docs/` lama saat Phase 0. Jika database sudah menyimpan grade huruf seperti `A`, `A-`, `B+`, `B`, `C`, gunakan pemetaan yang selaras dengan data asli di MongoDB.)*

---

## 3. Arsitektur Modul Algoritma (Disarankan)
Pisahkan logika C4.5 dari controller/view agar bersih, mudah diuji (*unit testable*), dan bisa dipakai ulang:
- Buat modul terpusat, misalnya `services/c45Engine.js` (atau `utils/c45.js`), yang mengekspor fungsi murni:
  1. `calculateEntropy(dataset, targetKey)`
  2. `calculateInformationGain(dataset, attributeKey, targetKey)`
  3. `calculateSplitInfo(dataset, attributeKey)`
  4. `calculateGainRatio(dataset, attributeKey, targetKey)`
  5. `buildDecisionTree(dataset, attributes, targetKey, maxDepth)`
  6. `predictStudent(tree, studentProfile)` — mengembalikan `{ predictedGrade, confidence, decisionPath }`
- Kembalikan juga objek **ringkasan perhitungan (*calculation breakdown*)** agar halaman `/IndexMhs` bisa menampilkan tabel transparansi: *Entropy(S)*, *Information Gain*, *Split Info*, *Gain Ratio*, dan *Root Node* terpilih.

---

## 4. Rekomendasi Mata Kuliah & Manajemen SKS (`/HasilRek`)
Setelah mahasiswa memilih salah satu dari 4 peminatan di `/Rekomendasi`:
1. Filter mata kuliah dari katalog peminatan terpilih.
2. Hitung prediksi nilai untuk tiap mata kuliah berdasarkan *Decision Tree* C4.5 dan riwayat nilai mahasiswa yang login.
3. Urutkan mata kuliah berdasarkan **prioritas rekomendasi** (prediksi nilai tertinggi & selisih aman terhadap nilai minimum syarat).
4. Tampilkan indikator **Total SKS Terpilih** agar mahasiswa dengan jatah SKS terbatas bisa mensimulasikan/memilih kombinasi mata kuliah terbaik tanpa melebihi batas SKS.
