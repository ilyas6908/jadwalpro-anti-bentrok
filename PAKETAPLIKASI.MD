# PAKET APLIKASI — Blueprint Standar Otomatis (25 Pilar UI/UX Modern, Multi-Device, GitHub & Vercel)

> **Status:** Paket Standar Wajib Aktif (Tersinkron dengan `SKILL.md` & `GEMINI.md` Global)  
> **Pemilik:** Ilyas Auliya Alqarany (`ilyas6908` / `ilyas6908@gmail.com`)  
> **Aturan Otomatis:** Setiap kali membuat **aplikasi web baru** atau meningkatkan aplikasi yang sudah ada, **terapkan seluruh 25 Pilar di bawah ini secara otomatis** agar setiap aplikasi selalu tampil **profesional, modern, kekinian, keren, dan menarik perhatian**.

---

## Ringkasan Cepat (Checklist 25 Pilar Wajib)

### A. Pilar Tampilan Modern, Kekinian & Menarik Perhatian

- [ ] **1. Linear Magic Border** — Cahaya `conic-gradient` berputar mulus (`@property --magic-angle`) mengelilingi tepian kartu unggulan gelap tipis.
- [ ] **2. Gradient Text Effect** — Judul utama besar dengan `background-clip: text` multi-warna bergerak lembut.
- [ ] **3. Hero Banner Typing Text Effect** — Hero gelap modern (`#071019`) + pendar cahaya radial pojok kanan atas + headline mengetik bergantian (JS) + kursor `|` berkedip.
- [ ] **4. Dark/Light Mode Toggle + Accent Color Switcher** — Sakelar tema malam/siang halus (`[data-theme="dark"/"light"]`, ikon SVG matahari/bulan, `localStorage`) + pilihan warna aksen modern (Teal, Indigo, Emerald, Rose).
- [ ] **5. Font Family Mix (Editorial 2 Kolom)** — Serif klasik (*Playfair Display*) untuk headline besar + Sans-Serif bersih (*Plus Jakarta Sans*) untuk paragraf + blok Monospace (*JetBrains Mono*) berwarna di kolom sampingnya.
- [ ] **6. Avatar Initials Generator** — Ambil maks. 2 huruf inisial secara real-time (contoh `Raka Pratama` → `RP`) dalam lencana lingkaran bergradien.
- [ ] **7. Floating WhatsApp CTA** — Tombol lingkaran hijau `#25d366` pojok kanan bawah + gelembung sapaan buka/tutup + format nomor baku **`+628XXXXXX`**.
- [ ] **8. Calendar Grid 1 Bulan + Agenda/Pengumuman + Badge WA & Lonceng** — Grid 7 kolom (`Min–Sab`), panah prev/next, klik tanggal tambah agenda/pengumuman, **diletakkan tepat di bawah kartu statistik halaman utama**, badge lingkaran merah berkedip berisi angka di gelembung WA & lonceng topbar (non-admin hanya melihat isi penuh tanpa tombol Edit/Hapus).
- [ ] **9. Infinite Logo Slider (Marquee Mitra)** — Pita logo/kartu mitra horizontal tanpa putus, *gradient mask* pudar kiri/kanan, *pause on hover*, dan tautan klik langsung ke situs resmi masing-masing.
- [ ] **10. Smart Floating Menu Tooltip Engine** — Kartu petunjuk melayang modern (`.sim-hover-tip`, `role="tooltip"`) pada seluruh elemen navigasi, adaptif gelap/terang, *auto-flip* & *clamping*, anti-dobel `title`, ramah layar sentuh, dan sakelar **`Alt + H` / menu *Lainnya***.
- [ ] **11. Bottom Navigation Bar 5-Slot Pill-Glass Multi-Device** — Bilah gelap *teal-charcoal* (`#0F1D22`), 5 slot: `Beranda`/`Home`, 3 menu utama aplikasi, dan **`Lainnya`** (*drawer* menu sisa), item aktif berbentuk **kapsul pill kaca** (`border-radius: 16px`, `rgba(45,212,191,0.12)`, border `rgba(94,234,212,0.34)`, aksen `#5EEAD4`), responsif di **HP, Tablet, iOS, iPad, Android, PC, Laptop, Mac** (`env(safe-area-inset-bottom)`, target sentuh `>= 44px`).

### B. Pilar Operasional, GitHub, Vercel & Versi
- [ ] **12. Koneksi Akun GitHub & Vercel** — Verifikasi sesi `gh` & `vercel` ke akun `ilyas6908` (`ilyas6908@gmail.com`) tanpa pernah menyimpan token/kredensial di kode atau `.md`.
- [ ] **13. Auto-Push GitHub & Auto-Deploy Vercel** — Setiap selesai membuat/mengubah aplikasi: uji/cek sintaks & build → `git commit` & `git push origin main` → deploy produksi Vercel (`--prod --yes`) → verifikasi HTTP `200 OK` → laporkan URL aktif.
- [ ] **14. Auto-Update Petunjuk & Sinkron Versi Penuh** — Perbarui Petunjuk (`Guide`), tooltip hover, dan samakan seluruh angka versi (`sw.js`, `version.json`, `APP_VERSION`, `BUILD_NUMBER`, `APP_BUILD`, `index.html`) agar tidak pernah terjadi loop update.
- [ ] **15. Notifikasi Perubahan Versi, Changelog & Footer `Seri Versi / Build / @tahun`** — Siapkan cek `/version.json` & notifikasi rilis sekali tampil per versi baru (anti-loop), modal *Changelog*, pill **`Seri Versi vX.Y.Z • Build N • Cek Update`**, dan footer **`<Nama Aplikasi> by Ilyas Auliya Alqarany @<tahun berjalan>`** di bagian bawah halaman utama & di setiap dokumen cetak/Excel.

### C. Pilar Pengalaman Pengguna Kelas Profesional (SaaS Modern)
- [ ] **16. Bento Grid, Glassmorphism Halus & Scroll-Reveal** — Kartu statistik & fitur dengan tata letak *Bento Grid* rapi, efek kaca lembut (`backdrop-blur-md`), specular border tipis, animasi *micro-interaction* hover (`scale`, *magnetic glow*), serta hormati `prefers-reduced-motion`.
- [ ] **17. Command Palette (`Ctrl+K`), Skeleton Loading & Empty State Ilustratif** — Pencarian cepat global (`Ctrl+K` / `Cmd+K`) untuk menu/aksi/data, *skeleton shimmer* saat memuat data, dan *empty state* menarik dengan ikon + tombol aksi saat data kosong.
- [ ] **18. Onboarding Cepat 3-Langkah & Toast Undo** — Panduan mulai cepat untuk pengguna pertama kali (`localStorage`), plus notifikasi toast interaktif lengkap dengan tombol **Urungkan (`Undo`)** pada aksi hapus/reset agar aman dari salah klik.
- [ ] **19. PWA Multi-Device Installable + Mode Baca Publik & QR Dinamis** — Ikon PNG resmi (`192`, `512`, `maskable`), `manifest.json` lengkap, meta Apple/iOS/iPadOS, precache Service Worker, tombol **Instal App**, serta **Mode Baca Publik (`?mode=publik`)** & **QR Code** siap bagikan.
- [ ] **20. Dokumen Cetak Resmi & Ekspor Excel (`.xlsx`) Standar Instansi** — Kop surat 2 baris (Instansi Induk di baris 1, Dinas/Unit di baris 2, logo kiri/kanan, nomor SK opsional), tanda tangan pejabat, footer rata kiri (`<Nama Aplikasi> by Ilyas Auliya Alqarany @<tahun berjalan> • Seri Versi ...`) & rata kanan (`Waktu Unduh / Cetak: <Tanggal, Jam>`), serta *code-splitting* bundle agar muat cepat di HP.

### D. Pilar Flagship Interaktif & Multi-Periode (Next-Level SaaS)
- [ ] **21. Animated KPI Counter, Mini Sparklines & Live Sync Pulse** — Angka kartu statistik berhitung naik halus (*count-up animation*), dilengkapi grafik garis mini SVG (*sparkline*) atau *progress ring*, serta indikator status aktif/offline berkedip (*Live Pulse*).
- [ ] **22. Micro-Celebration Confetti & Shareable Summary Card (PNG)** — Efek perayaan ringan (partikel confetti halus) saat pencapaian optimal (mis. `0 bentrok`), ditambah tombol **"Buat Kartu Ringkasan (PNG)"** berbasis Canvas siap unduh atau bagikan via Web Share API ke WhatsApp/sosial media.
- [ ] **23. Interactive Spotlight Onboarding Tour** — Tur interaktif yang menyorot langsung elemen UI nyata di layar (*spotlight overlay* + gelembung langkah + lompat otomatis) agar pengguna baru langsung mahir dalam hitungan detik.
- [ ] **24. Drag-and-Drop Conflict Highlight & AI Smart Query (`Ctrl+K`)** — Fitur seret-lepas dengan penanda warna real-time hijau (aman) vs merah (bentrok), serta dukungan tanya-jawab bahasa alami di *Command Palette* (mis. cari slot/guru kosong atau pindah periode langsung).
- [ ] **25. Preset Tema Instan & Arsitektur Lintas Periode (Semester & Tahun Pelajaran)** — Pilihan *Theme Preset* instan (*Emerald School*, *Cyber Slate*, *Executive Navy*, *Warm Paper*), serta manajer multi-periode agar seluruh data operasional, master, & laporan terarsip rapi **lintas semester dan lintas tahun pelajaran** tanpa saling menimpa.

---

## Spesifikasi Teknis & Pola Implementasi

### 1. Linear Magic Border (Kartu Unggulan Berputar)
- Gunakan `@property --magic-angle` bertipe `<angle>` agar transisi sudut `conic-gradient` mulus 60fps.
- Gunakan `padding: 1.5px` di wrapper kartu luar + latar kartu gelap tipis di dalam.
- Hormati `@media (prefers-reduced-motion: reduce)` bila diperlukan.

```css
@property --magic-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}
.magic-border-card {
  position: relative;
  border-radius: 18px;
  padding: 1.5px;
  background: conic-gradient(from var(--magic-angle), transparent 60%, #38bdf8 78%, #a855f7 88%, #10b981 96%, transparent 100%);
  animation: magicBorderSpin 6s linear infinite;
}
.magic-border-inner {
  border-radius: 16.5px;
  background: var(--surface, #0b1220);
  padding: 20px;
}
@keyframes magicBorderSpin {
  to { --magic-angle: 360deg; }
}
```

### 2. Gradient Text Effect (Headline Besar Bergerak)
- Ukuran besar (`clamp(2.2rem, 5vw, 4rem)`), tebal (`800`), `background-size: 220% auto`, animasi geser lembut tanpa bikin pusing.

```css
.gradient-hero-text {
  font-size: clamp(2rem, 4.8vw, 3.8rem);
  font-weight: 800;
  line-height: 1.08;
  background: linear-gradient(120deg, #38bdf8, #818cf8, #c084fc, #2dd4bf, #38bdf8);
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: gradTextFlow 8s ease-in-out infinite;
}
@keyframes gradTextFlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
```

### 3. Hero Banner Typing Text Effect
- Latar gelap modern dengan `radial-gradient` pendar cahaya halus di pojok kanan atas (`circle at 92% 8%`).
- JavaScript mengetik dan menghapus bergantian array judul fitur unggulan aplikasi.
- Sertakan kursor ketik `|` berkedip (`@keyframes caretBlink`).

```css
.hero-dark-banner {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  background:
    radial-gradient(480px circle at 92% 8%, rgba(56, 189, 248, 0.24), transparent 65%),
    radial-gradient(360px circle at 12% 95%, rgba(16, 185, 129, 0.14), transparent 65%),
    #071019;
  color: #f1f5f9;
}
.typing-caret {
  display: inline-block;
  width: 2.5px;
  height: 1em;
  margin-left: 3px;
  vertical-align: -0.12em;
  background: #38bdf8;
  animation: caretBlink 0.9s steps(1) infinite;
}
@keyframes caretBlink { 50% { opacity: 0; } }
```

### 4. Dark / Light Mode Toggle
- Gunakan atribut `[data-theme="dark"]` dan `[data-theme="light"]` pada `<html>` (`document.documentElement`).
- Definisikan CSS custom properties (`--bg`, `--surface`, `--surface-soft`, `--text`, `--text-muted`, `--border`, `--accent`).
- Transisi halus `transition: background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease;`.
- Ikon **SVG matahari** (untuk mode terang) dan **SVG bulan** (untuk mode gelap), tersedia di topbar **dan** kartu ringkasan bila perlu.
- Simpan pilihan pengguna di `localStorage` dan ikuti preferensi sistem saat kunjungan pertama.

### 5. Font Family Mix (Editorial Modern 2 Kolom)
- Muat kombinasi font elegan (mis. Google Fonts `Playfair Display` / `Fraunces` untuk Serif, `Inter` / `Plus Jakarta Sans` untuk Sans-Serif, `JetBrains Mono` untuk Monospace) dengan fallback sistem yang aman.
- Tata letak 2 kolom (`grid-template-columns: 1.25fr 1fr`, menjadi 1 kolom di HP `max-width: 768px`):
  - **Kiri:** Headline **Serif** klasik besar + paragraf penjelasan **Sans-Serif** bersih.
  - **Kanan:** Blok **Monospace** berwarna (ringkasan sistem, metrik cepat, versi/status, atau cuplikan konfigurasi aplikasi).

### 6. Avatar Initials Generator (Real-Time)
- Ambil maksimal **2 huruf inisial** kapital dari nama lengkap pengguna (contoh: `"Raka Pratama"` → `"RP"`, `"Ilyas"` → `"I"`).
- Perbarui otomatis pada event `input` secara real-time di dalam lencana lingkaran bergradien elegan.

```js
function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
```

### 7. Floating WhatsApp CTA
- Posisi `fixed` di pojok kanan bawah (di atas bottom dock bar pada layar HP: `bottom: calc(74px + env(safe-area-inset-bottom))`).
- Ikon lingkaran hijau WhatsApp (`#25d366`) dengan pendar lembut; saat diklik membuka/menutup **gelembung sapaan interaktif** berisi:
  - Daftar Agenda / Pengumuman aktif (jika ada) + tombol *Tandai Dibaca* & *Bagikan WA*.
  - Nomor admin dengan format baku universal **`+628XXXXXX`** (helper normalisasi otomatis mengubah `08...`, `628...`, atau `+62 8...` menjadi `+628...`).
  - Tombol CTA **Chat Admin WhatsApp** (`https://wa.me/628...`).

### 8. Calendar Grid 1 Bulan Interaktif + Agenda/Pengumuman di Bawah Statistik
- **Lokasi Wajib:** Bagian **Agenda & Pengumuman** diletakkan **tepat di bawah kartu statistik pada halaman utama**.
- **Desain Kalender 1 Bulan:**
  - Ringkas, modern, dengan bingkai warna mengalir halus (*flowing gradient border* opsional).
  - Header nama bulan & tahun + tombol panah **bulan sebelumnya (`‹`)** dan **bulan berikutnya (`›`)**.
  - Header nama hari 7 kolom: **`Min Sen Sel Rab Kam Jum Sab`**.
  - Grid 7 kolom tombol tanggal yang menyorot **hari ini** dan **tanggal pilihan**, serta memberi titik indikator pada tanggal yang memiliki agenda/pengumuman.
- **Klik Tanggal → Tambah Agenda / Pengumuman:**
  - Memilih tanggal langsung menyaring agenda pada tanggal tersebut dan membuka/memfokuskan formulir tambah agenda/pengumuman (kategori: `Agenda`, `Pengumuman`, dll. + judul, isi, opsional tenggat/target peran).
  - Pengguna umum/non-admin hanya melihat **isi penuh** agenda/pengumuman (tanpa tombol Edit/Hapus admin).
- **Notifikasi Terintegrasi:**
  - Jumlah agenda/pengumuman yang belum dibaca menempel pada **gelembung WhatsApp** berupa **titik/lingkaran merah berkedip berisi angka** (`1`, `2`, `3`, ...).
  - Disarankan ikut menempel pada ikon **lonceng notifikasi** di bar atas (sebelah kiri tombol *Lainnya*).

### 9. Infinite Logo Slider (Marquee Mitra)
- Menampilkan daftar logo/kartu mitra atau klien secara **horizontal tanpa putus** (duplikasi 2 pass dalam flex track, animasi `translateX(0) -> translateX(-50%)`).
- Efek pudar lembut (*gradient mask*) di tepi kiri dan kanan (`mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)`).
- Berhenti sejenak saat kursor diarahkan (`.marquee-wrap:hover .marquee-track { animation-play-state: paused; }`).
- **Tautan Aktif:** Setiap item mitra dapat diklik langsung menuju halaman web resminya (`target="_blank" rel="noopener noreferrer"`).
- Opsional dekorasi: sinar melingkar berputar pada tepi/kartu dan kilau bintang halus.

### 10. Smart Floating Menu Tooltip Engine (Petunjuk Hover)
- Kartu petunjuk melayang modern (`.sim-hover-tip`, `role="tooltip"`) pada **seluruh elemen navigasi**:
  - Sidebar kiri, tab workspace, seluruh sub-tab dalam halaman.
  - Topbar, tombol aksi cepat, menu overflow (*Lainnya*).
  - Bottom dock bar & seluruh item laci (*drawer*).
  - Kartu portal/peran, filter kategori, navigasi kalender, dan tautan mitra.
- Berisi: **Judul**, **Badge Kategori**, **Penjelasan Singkat Fungsi (1–2 kalimat bahasa Indonesia)**, dan **Hint/Pintasan**.
- Adaptif Mode Gelap & Mode Terang, delay awal `~170ms` (pindah antar-menu `~40ms`), *auto-flip* & *viewport clamping*, sembunyikan atribut `title` bawaan sementara agar tidak dobel, dukung fokus keyboard (`focusin`/`Escape`), otomatis nonaktif di layar sentuh (`@media (hover: none), (pointer: coarse)`).
- Sakelar hidup/mati tersimpan di `localStorage` via **`Alt + H`** dan/atau tombol toggle **Petunjuk Hover Menu: Aktif/Nonaktif** di menu *Lainnya*.

### 11. Bottom Navigation Bar 5-Slot Pill-Glass Multi-Device
- Bilah gelap *teal-charcoal* (`#0F1D22`) dengan item aktif kapsul **Pill-Glass** (`border-radius: 16px`, `rgba(45,212,191,0.12)`, border `rgba(94,234,212,0.34)`, aksen `#5EEAD4`, adaptif terang/gelap), `env(safe-area-inset-bottom)`, dan tata letak 5 tombol selalu sejajar rapi:
  1. **Home** (Beranda / Dashboard)
  2. **Menu Utama 1** (sesuai domain aplikasi)
  3. **Menu Utama 2** (sesuai domain aplikasi)
  4. **Menu Utama 3** (sesuai domain aplikasi)
  5. **Lainnya** (membuka *drawer* panel berisi seluruh menu lainnya)
- **Wajib Multi-Device:** HP Android/iOS, Tablet/iPad, PC, Laptop, Mac:
  - Gunakan `padding-bottom: max(8px, env(safe-area-inset-bottom))` agar aman di iPhone/iPad berponi (*home indicator*).
  - Ukuran sentuh minimal `44px`, posisi `fixed; bottom: 0; left: 0; right: 0`, dan beri `padding-bottom` cukup pada `body`/`main` agar konten bawah tidak tertutup.
  - Sorot tombol aktif secara konsisten sinkron dengan sidebar/header.

---

## 12. Koneksi Akun GitHub & Vercel (`ilyas6908@gmail.com`)

> **Keamanan Wajib:** Jangan pernah menulis token, password, atau API key ke dalam file ini, kode sumber, maupun repositori publik. Gunakan login resmi CLI.

Perintah verifikasi / login dari terminal Antigravity IDE:
```powershell
# 1. Cek status GitHub CLI
gh auth status
# Jika belum login:
# gh auth login --web

# 2. Pastikan identitas commit Git lokal sesuai
git config --global user.name "ilyas6908"
git config --global user.email "ilyas6908@gmail.com"

# 3. Cek status Vercel CLI
vercel whoami
# Jika belum login:
# vercel login
```

---

## 13. Alur Otomatis Push GitHub & Deploy Vercel (Setiap Perubahan)

Setiap kali aplikasi selesai dibuat atau diperbarui:
1. **Validasi & Cek Sintaks** — jalankan `node --check` pada berkas JS / build / test suite proyek.
2. **Naikkan Versi Cache** — bila memakai `sw.js` dan `version.json`, naikkan nomor versi agar browser pengguna langsung memuat pembaruan.
3. **Commit & Push ke GitHub (`main`)**:
   ```powershell
   # Repo baru:
   # git init; git branch -M main
   # gh repo create <nama-repo> --public --source=. --remote=origin --push

   # Setiap pembaruan:
   git add <file-yang-diubah>
   git commit -m "feat/fix: <ringkasan perubahan>"
   git push origin main
   ```
4. **Buat Domain & Deploy Produksi Vercel**:
   ```powershell
   vercel deploy --prod --yes
   ```
5. **Verifikasi Live** — uji respons `200 OK` pada URL produksi Vercel dan pastikan perubahan terbaru sudah tampil di server.
6. **Laporkan Hasil** — sampaikan commit hash, ID deployment Vercel, serta **link URL domain Vercel yang siap dibuka**.

---

## 14. Auto-Update Petunjuk, Sinkron Versi & Penjaga Privasi
- **Selalu Perbarui Petunjuk Dalam Aplikasi:** setiap ada fitur baru atau perubahan alur di aplikasi mana pun, otomatis perbarui **halaman/menu Petunjuk (`Guide`)**, **tooltip hover**, dan **`version.json`** agar panduan selalu sinkron dengan fitur terbaru.
- **Sinkronisasi Versi Penuh (Anti-Loop):** setiap menaikkan versi, samakan semua konstanta & cache-bust (`sw.js`, `version.json`, `APP_VERSION`, `APP_BUILD`, `?v=` di HTML) agar tidak pernah muncul loop notifikasi update.
- Jangan pernah meng-commit data sensitif/pribadi (seperti `seed-data.js` berisi data siswa/KTP/KK asli) ke repositori publik.
- Selalu sanitasi URL eksternal (izinkan hanya `https://`, `http://`, atau rute relatif aman) serta escape input pengguna (`esc()` / `textContent`) untuk mencegah XSS.
- Format semua nomor telepon/WhatsApp secara seragam menjadi **`+628XXXXXX`**.

---

## 15. Notifikasi Perubahan Aplikasi, Riwayat Versi & Footer `Versi / Build ke-N` (Wajib Semua Aplikasi)
- **Pencatatan Versi & Build Terstruktur:** setiap perubahan aplikasi wajib menaikkan `APP_VERSION`, `BUILD_NUMBER` (`Build ke-N`), `APP_BUILD`, `version.json` (`version`, `buildNumber`, `build`, `notes`, `changelog`), dan `sw.js`, serta menambahkan entri baru pada **Riwayat Versi (Changelog)** di dalam aplikasi.
- **Notifikasi Perubahan Otomatis (Anti-Loop):**
  - Aplikasi memeriksa `/version.json?t=<timestamp>` (`cache: 'no-store'`) saat dibuka & berkala; bila `version` atau `buildNumber` di server lebih baru daripada `APP_VERSION`/`BUILD_NUMBER` lokal, tampilkan notifikasi **"Versi Baru Tersedia (vX.Y.Z • Build ke-N)"** beserta tombol **Muat Ulang**.
  - Saat pengguna pertama kali membuka versi baru (`localStorage.getItem('<app>_seen_version') !== currentKey`), tampilkan notifikasi/banner **"Pembaruan Aplikasi: Versi X.Y.Z (Build ke-N)"** berisi ringkasan perubahan terbaru dan simpan kunci versi di `localStorage` ketika ditutup agar tidak pernah muncul berulang kali (*anti-loop*).
- **Footer Wajib di Bagian Bawah Halaman & Dokumen Cetak:**
  - Di halaman utama (tepat di atas *Bottom Navigation Bar*, `no-print`): tampilkan pill monospaced **`Seri Versi vX.Y.Z • Build N • Cek Update`** (klik untuk cek `/version.json` langsung & buka Riwayat Versi) bersama footer **`<Nama Aplikasi> by Ilyas Auliya Alqarany @<tahun berjalan>`**.
  - Pada seluruh **dokumen cetak / PDF & Excel**: sertakan footer bawah (rata kiri: **`<Nama Aplikasi> by Ilyas Auliya Alqarany @<tahun berjalan> • Seri Versi vX.Y.Z • Build N`**, rata kanan: **`Waktu Unduh / Cetak: <Tanggal, Jam>`**).

---

## 16. Bento Grid, Glassmorphism Halus & Scroll-Reveal
- Susun kartu statistik & fitur di Beranda menggunakan tata letak **Bento Grid** modern dengan proporsi konsisten.
- Terapkan efek kaca halus (`backdrop-filter: blur(12px)`) dan *specular border* tipis agar tampak modern di tema gelap maupun terang.
- Beri animasi *micro-interaction* hover (`translateY(-2px)`, *glow* halus) dan hormati `@media (prefers-reduced-motion: reduce)`.

## 17. Command Palette (`Ctrl+K`), Skeleton Loading & Empty State Ilustratif
- Sediakan pencarian cepat global (`Ctrl+K` / `Cmd+K`) untuk membuka menu, menjalankan aksi cepat, atau mencari data.
- Tampilkan *skeleton shimmer* saat data/halaman sedang dimuat dan *empty state* yang komunikatif (ikon, judul, tombol aksi CTA) saat daftar masih kosong.

## 18. Onboarding Cepat 3-Langkah & Toast Undo
- Bantu pengguna baru memahami alur utama dalam 10 detik melalui kartu *Quick-Start* 3 langkah (tersimpan di `localStorage` bila sudah ditutup).
- Lindungi aksi hapus/reset data menggunakan toast interaktif berisi tombol **Urungkan (`Undo`)** agar pengguna tidak kehilangan data akibat salah klik.

## 19. PWA Multi-Device Installable + Mode Baca Publik & QR Dinamis
- Wajib lengkapi ikon PNG resmi (`192x192`, `512x512`, `maskable`), `manifest.json` lengkap, meta Apple/iOS/iPadOS (`apple-touch-icon`, `apple-mobile-web-app-capable`), precache Service Worker, dan tombol **Instal App**.
- Sediakan **Mode Baca Publik (`?mode=publik`)** dan **QR Code dinamis** agar aplikasi dapat dipantau lintas perangkat tanpa harus login admin.

## 20. Dokumen Cetak Resmi & Ekspor Excel (`.xlsx`) Standar Instansi + Code-Splitting
- Dokumen cetak mendukung **kop surat 2 baris** (Instansi Induk di baris 1, Dinas/Unit di baris 2, logo kiri/kanan, nomor SK opsional), blok tanda tangan pejabat, dan footer seragam (`@<tahun berjalan>` rata kiri, waktu unduh/cetak tanggal & jam rata kanan).
- Ekspor `.xlsx` multi-sheet wajib memakai **code-splitting** (`dynamic import()` / `manualChunks`) agar bundle awal tetap ringan dan cepat dibuka di HP.

## 21. Animated KPI Counter, Mini Sparklines & Live Sync Pulse
- Angka KPI pada kartu statistik beranda menganimasikan hitung-naik (`requestAnimationFrame`) dan menghormati `prefers-reduced-motion`.
- Sertakan grafik mini SVG (*sparkline* / *progress ring*) ringan serta badge indikator **Live / Offline Ready Pulse**.

## 22. Micro-Celebration Confetti & Shareable Summary Card (PNG)
- Tampilkan burst confetti kanvas ringan saat pencapaian utama (seperti Generate Jadwal `0 bentrok`), otomatis bersih dalam 1.5–2 detik.
- Sediakan generator **Kartu Ringkasan (PNG)** berbasis `<canvas>` (memuat nama instansi, periode, statistik utama, dan footer `@<tahun berjalan>`) siap unduh/bagikan ke WhatsApp.

## 23. Interactive Spotlight Onboarding Tour
- Sediakan tombol **Tur Interaktif** yang menyorot elemen nyata di antarmuka secara berurutan dengan backdrop redup, scroll otomatis, dan tombol Lanjut/Lewati.

## 24. Drag-and-Drop Conflict Highlight & AI Smart Query (`Ctrl+K`)
- Saat menyeret kartu jadwal/slot, evaluasi calon target secara real-time untuk memberi sorotan hijau (aman) atau merah (bentrok guru/ruangan).
- Perluas *Command Palette* (`Ctrl+K`) dengan parser bahasa alami untuk pertanyaan cepat (mis. *"kosong senin jam 3"*, *"bentrok"*, *"pindah genap"*).

## 25. Preset Tema Instan & Arsitektur Lintas Periode (Semester & Tahun Pelajaran)
- Sediakan minimal 4 **Preset Tema** (*Emerald School*, *Cyber Slate*, *Executive Navy*, *Warm Paper*) untuk ganti nuansa satu klik.
- Untuk aplikasi akademik/operasional periodik, wajib mendukung **Manajer Lintas Periode**: master data, jadwal, ujian, piket, & laporan tersimpan terpisah per `Tahun Pelajaran | Semester` dengan opsi duplikasi master antar periode serta arsip riwayat yang tidak saling menimpa.
