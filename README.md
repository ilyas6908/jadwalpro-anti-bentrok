# JadwalPro Anti-Bentrok — SMPN 1 Gondang (`v2.2.0`)

Aplikasi web penyusun jadwal pelajaran sekolah anti-bentrok berbasis **React + Vite + Tailwind CSS** yang menerapkan seluruh standar **PAKETAPLIKASI.MD**.

## Fitur Utama
- **Generator Jadwal Anti-Bentrok 1-Klik (Guru + Ruangan Khusus + Batas JP/Hari)**: Mendukung sistem 5/6 hari, pembatasan jam Jumat, penguncian slot tetap (Upacara, Pramuka, Kokurikuler, P5), anti-bentrok ruangan praktik (`Lab IPA`, `Lab TIK`, `Lapangan PJOK`, `Ruang Seni`), batas maksimal JP per hari per kelas, serta edit manual & drag-and-drop.
- **Ekspor Excel (`.xlsx`) 3-Sheet**: Unduh workbook lengkap berisi sheet *Jadwal Per Kelas*, *Matriks Induk*, dan *Rekap JP Guru*.
- **Mode Admin vs Mode Baca Publik & Link QR Per Kelas/Guru**: Bagikan tautan publik (`?kelas=VII-A&mode=publik` / `?guru=MTK1&mode=publik`) atau tautan snapshot lintas perangkat (`#jp=...`) lengkap dengan QR Code dinamis.
- **Deteksi Guru Kosong Real-Time & Broadcast WhatsApp (`+628XXXXXX`)**: Cek guru yang tersedia pada hari & jam tertentu lalu kirim jadwal personal via WhatsApp.
- **Kalender 1 Bulan Interaktif & Agenda**: Grid `Min–Sab` langsung di bawah kartu statistik Beranda, terhubung ke badge merah berkedip di Gelembung WhatsApp & Lonceng Notifikasi Topbar.
- **Standar UI/UX PAKETAPLIKASI.MD**: Linear Magic Border (`@property`), Gradient Text Effect, Hero Banner Typing Effect, Dark/Light Mode Toggle, Editorial 2-Kolom Font Mix, Real-Time Avatar Initials, Infinite Marquee Mitra, Smart Floating Menu Tooltip Engine (`Alt + H`), Bottom Nav 5-Slot + Drawer `Lainnya`, serta Pusat Petunjuk (`Guide`).

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
npm run build
```
