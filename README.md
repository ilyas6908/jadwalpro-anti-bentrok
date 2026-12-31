# JadwalPro Anti-Bentrok — SMPN 1 Gondang (`v2.8.0` • `Build ke-9`)

Aplikasi web penyusun jadwal pelajaran sekolah anti-bentrok berbasis **React + Vite + Tailwind CSS** yang menerapkan seluruh standar **PAKETAPLIKASI.MD**.

## Fitur Utama
- **Generator Jadwal Anti-Bentrok + Optimasi Gap ("Rapikan Gap")**: Susun jadwal seluruh rombel tanpa bentrok guru/ruangan khusus/batas JP/hari, lalu padatkan jam kosong di tengah kelas & kurangi jeda tunggu guru otomatis.
- **Mode Multi-Shift (Pagi & Siang) & Jadwal Ekstrakurikuler Sore**: Atur jenjang shift pagi/siang beserta jam mulainya serta daftar ekstrakurikuler sore sekolah.
- **Ekspor Kalender Guru (`.ics`) + Impor/Ekspor Excel (`.xlsx`)**: Unduh jadwal guru ke Google/Apple Calendar (`.ics`), impor langsung guru dari Excel Dapodik, serta ekspor laporan Kelebihan JP & Piket Bulanan.
- **Analitik Heatmap Kepadatan, Live KBM & Bel MP3/TTS (`id-ID`)**: Pantau *Sekarang Mengajar Siapa?*, bunyikan bel MP3/Web Audio + suara pengumuman TTS, serta mode Guru Piket/Inval & Jadwal Ujian/Pengawas anti-bentrok.
- **PWA Multi-Device, Code-Splitting Ringan, Mode Admin ber-PIN & Cloud Sync (Opsional)**.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
npm run build
```
