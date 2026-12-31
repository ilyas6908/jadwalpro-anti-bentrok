# JadwalPro Anti-Bentrok — SMPN 1 Gondang (`v2.5.0`)

Aplikasi web penyusun jadwal pelajaran sekolah anti-bentrok berbasis **React + Vite + Tailwind CSS** yang menerapkan seluruh standar **PAKETAPLIKASI.MD**.

## Fitur Utama
- **Generator Jadwal Anti-Bentrok 1-Klik (Guru + Ruangan Khusus + Batas JP/Hari)**: Mendukung sistem 5/6 hari, pembatasan jam Jumat, penguncian slot tetap, anti-bentrok ruangan praktik (`Lab IPA`, `Lab TIK`, `Lapangan PJOK`), batas maksimal JP per hari, drag-and-drop, dan Undo.
- **Analitik Heatmap Kepadatan & Deteksi Gap**: Peta kepadatan Hari × Jam, deteksi jam kosong di tengah jadwal kelas, dan deteksi jeda kosong panjang guru (`>= 2 JP`).
- **Impor Langsung Excel (`.xlsx`) & Ekspor Laporan Lengkap**: Impor guru dari Excel/CSV, ekspor workbook jadwal 3-sheet (`.xlsx`), serta laporan bulanan **Kelebihan JP & Log Piket/Inval (`.xlsx`)**.
- **Live KBM, Bel Otomatis MP3 Kustom & Suara Pengumuman TTS (`id-ID`)**: Pantau *Sekarang Mengajar Siapa?* secara real-time, unggah audio bel MP3/WAV kustom, dan ubah teks pengumuman TTS.
- **Mode Guru Piket & Inval + Jadwal Ujian & Pengawas Anti-Bentrok**: Tunjuk guru pengganti & kirim surat tugas WA, serta acak pengawas ruang PTS/PAS/ASAS tanpa bentrok.
- **Cetak Kop Surat 2 Baris, Kartu Mengajar Guru, Mode Admin ber-PIN, PWA Multi-Device & Cloud Sync (Opsional)**.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
npm run build
```
