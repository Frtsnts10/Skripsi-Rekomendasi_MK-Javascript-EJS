# Design System & Visual Direction — Modern Soft Bento

Dokumen ini mendefinisikan ulang tampilan antarmuka aplikasi UNTAR dari gaya Fluent yang kaku menjadi **Modern Soft Bento**: lebih cair, segar, berdimensi lembut, dan nyaman dipakai mahasiswa saat menyusun KRS.

---

## 1. Filosofi Visual
- **Soft & Organic:** Hindari sudut kotak tajam dan garis tabel yang padat/kaku. Gunakan kartu bento bersudut membulat besar (`rounded-3xl` / `20px–24px`), bayangan ambien tipis, dan ruang bernapas (*whitespace*) yang lega.
- **Subtle Ambient Depth:** Latar belakang memakai gradien halus yang tenang (bukan putih polos datar atau warna neon menyolok) dipadukan dengan *floating glassmorphic navbar*.
- **Data-Friendly:** Angka IPK, SKS, *Entropy*, *Information Gain*, dan *Gain Ratio* memakai font *monospace* (`tabular-nums`) agar rapi sejajar saat dibandingkan.

---

## 2. Design Tokens (`public/css/app.css`)
Semua warna, radius, jarak, dan bayangan didefinisikan sebagai CSS Custom Properties di `:root` dan `[data-theme="dark"]` (plus fallback `@media (prefers-color-scheme: dark)`).

### Light Mode Tokens (Default)
- **Canvas Background:** `#F4F6FB` (dengan ambient radial glow lembut indigo/sky di bagian atas)
- **Surface / Bento Card:** `#FFFFFF` (border `1px solid rgba(15, 23, 42, 0.07)`)
- **Surface Subtle / Pill:** `#F1F5F9`
- **Text Primary:** `#0F172A` (Slate 900)
- **Text Secondary:** `#475569` (Slate 600)
- **Text Muted:** `#94A3B8` (Slate 400)
- **Primary Accent:** `#4F46E5` (Indigo 600, hover `#4338CA`)
- **Secondary Accent:** `#0EA5E9` (Sky 500 — untuk gradien halus & highlight data)

### Dark Mode Tokens
- **Canvas Background:** `#0B0F19`
- **Surface / Bento Card:** `#131A2A` (border `1px solid rgba(255, 255, 255, 0.08)`)
- **Surface Subtle / Pill:** `#1E293B`
- **Text Primary:** `#F8FAFC`
- **Text Secondary:** `#CBD5E1`
- **Text Muted:** `#64748B`
- **Primary Accent:** `#6366F1` (Indigo 500, hover `#818CF8`)

### Semantic & Grade Status Colors
- **Grade A / Success / Direkomendasikan:** Emerald (`#10B981`, soft bg `rgba(16, 185, 129, 0.12)`)
- **Grade B / Info / Cocok:** Sky/Blue (`#0EA5E9`, soft bg `rgba(14, 165, 233, 0.12)`)
- **Grade C / Warning / Edit:** Amber (`#F59E0B`, soft bg `rgba(245, 158, 11, 0.12)`)
- **Danger / Hapus / Tidak Disarankan:** Rose (`#F43F5E`, soft bg `rgba(244, 63, 94, 0.12)`)

---

## 3. Tipografi & Bentuk
- **UI & Heading:** `Plus Jakarta Sans` (fallback `Inter`, `system-ui`) — ramah, modern, dan bersih untuk antarmuka akademik.
- **Angka & Rumus C4.5:** `JetBrains Mono` (`font-variant-numeric: tabular-nums`) untuk kode MK, SKS, nilai Entropy/Gain Ratio, dan IPK.
- **Border Radius:**
  - Bento Card: `20px` (`--radius-card`)
  - Button & Input: `12px` (`--radius-control`)
  - Badge / Pill: `9999px` (`--radius-pill`)
- **Shadow:** `--shadow-soft: 0 10px 30px -10px rgba(15, 23, 42, 0.06);`

---

## 4. Spesifikasi Komponen Kunci
1. **Floating Glass Navbar:** Mengambang di atas (`position: sticky; top: 12px; border-radius: 18px; backdrop-filter: blur(14px)`), berisi brand UNTAR TI, menu mahasiswa (`Dashboard`, `Rekomendasi`, `Nilai Saya`, `Katalog MK`), tombol toggle Light/Dark Mode, dan tombol Logout / badge akun.
2. **Bento Dashboard (`/IndexMhs`):**
   - **Hero Bento Card (lebar):** Sapaan mahasiswa, status alur 3 langkah (`1. Hitung C4.5 → 2. Pilih Peminatan → 3. Hasil & SKS`), dan tombol CTA utama.
   - **Metric Bento Cards (3–4 kartu kecil):** Total Data Historis (dinamis), Entropy(S), Root Node Terpilih, dan Rata-rata Nilai Mahasiswa.
   - **C4.5 Breakdown Card:** Tabel bersih menampilkan perbandingan *Entropy*, *Information Gain*, *Split Info*, dan *Gain Ratio* per atribut dengan highlight pada *Root Node* pemenang.
3. **Peminatan Cards (`/Rekomendasi`):** Grid 2x2 kartu interaktif dengan ikon/warna aksen berbeda per peminatan (*Data Science*, *Intelligent Systems*, *Game Development*, *Advanced Programming*), menampilkan skor kecocokan dan jumlah MK.
4. **Admin CRUD Table & Modal (`/datamatakuliah`):**
   - Pertahankan kompatibilitas class Bootstrap 4 (`.modal`, `.modal-dialog`, `.modal-content`, `.fade`, `.show`, `.btn`, `.form-control`, `.alert`) di `public/css/app.css` agar JavaScript modal eksisting tetap berjalan mulus tanpa error, namun dengan gaya visual Soft Bento (sudut membulat besar, backdrop blur, tombol lembut).
