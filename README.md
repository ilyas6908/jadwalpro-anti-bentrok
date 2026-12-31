# JadwalPro Anti-Bentrok — SMPN 1 Gondang (`v2.4.0`)

Aplikasi web penyusun jadwal pelajaran sekolah anti-bentrok berbasis **React + Vite + Tailwind CSS** yang menerapkan seluruh standar **PAKETAPLIKASI.MD**.

## Fitur Utama
- **Generator Jadwal Anti-Bentrok 1-Klik (Guru + Ruangan Khusus + Batas JP/Hari)**: Mendukung sistem 5/6 hari, pembatasan jam Jumat, penguncian slot tetap, anti-bentrok ruangan praktik (`Lab IPA`, `Lab TIK`, `Lapangan PJOK`), batas maksimal JP per hari, drag-and-drop, dan Undo.
- **Live KBM, Bel Otomatis & Pengumuman Suara TTS Bahasa Indonesia**: Pantau *Sekarang Mengajar Siapa?* secara real-time lengkap dengan bel otomatis Web Audio & pengumuman suara TTS `id-ID`.
- **Mode Guru Piket & Inval**: Pilih guru berhalangan, tunjuk guru pengganti yang sedang kosong, catat log piket harian, dan kirim surat tugas inval via WhatsApp.
- **Jadwal Ujian & Rotasi Pengawas Anti-Bentrok**: Susun jadwal PTS/PAS/ASAS serta acak pengawas ruang tanpa bentrok antar ruang dan cetak dokumennya.
- **Cetak Kop Surat 2 Baris, Kartu Mengajar Guru & Ekspor Excel (`.xlsx`) 3-Sheet**: Cetak jadwal kelas maupun kartu personal guru ber-QR Code, serta unduh Excel 3 sheet.
- **Mode Admin ber-PIN, Mode Baca Publik, PWA Multi-Device & Cloud Sync (Opsional)**: Instal langsung di Android/iOS/iPad/PC/Mac, bagikan link snapshot (`#jp=...`), atau hubungkan ke Supabase Anda sendiri.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
npm run build
```
