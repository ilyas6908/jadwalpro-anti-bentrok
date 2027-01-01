import React from 'react';
import {
  BookOpen,
  Wand2,
  Users,
  Calendar,
  Printer,
  Keyboard,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Settings,
  FileSpreadsheet,
  QrCode,
  Building2,
  CalendarRange,
} from 'lucide-react';

export default function GuideSection({ appVersion, buildNumber, appBuild, accent, onNavigate }) {
  const sections = [
    {
      icon: Wand2,
      title: '1. Alur Cepat Penyusunan Jadwal Anti-Bentrok',
      badge: 'Langkah Inti',
      steps: [
        'Buka tab Guru → isi nama guru, mapel, kode singkat, No. WA (+628...), target JP/minggu, batas JP/hari, ruangan khusus (jika ada), serta kelas yang diampu.',
        'Atau gunakan tombol Simulasi 24 Rombel (uji cepat struktur mapel VII-A s/d IX-H), Template Excel (.xlsx) / Import Excel langsung dari file Dapodik/Kurikulum, maupun Import CSV untuk memasukkan puluhan guru sekaligus.',
        'Masuk ke tab Jadwal atau klik pill Periode di header → pilih Tahun Pelajaran & Semester (Ganjil/Genap), Jumlah Hari (5 atau 6 hari), batas jam Jumat, serta centang Kunci Upacara/Pramuka bila perlu.',
        'Seret & lepas (Drag-and-Drop) kartu jadwal langsung di tampilan Per Kelas: sel target otomatis menyala hijau (aman) atau merah (bentrok guru/ruangan).',
        'Klik Generate untuk menyusun jadwal seluruh rombel tanpa bentrok guru maupun ruangan secara otomatis (0 bentrok memicu perayaan confetti), lalu gunakan Rapikan Gap untuk memadatkan jadwal.',
        'Klik Shift & Ekskul di tab Jadwal untuk mengatur jenjang kelas Shift Pagi/Siang serta jadwal ekstrakurikuler sore.',
      ],
    },
    {
      icon: CalendarRange,
      title: '2. Lintas Semester & Tahun Pelajaran + Preset Tema',
      badge: 'Baru v3.0.0',
      steps: [
        'Klik pill Periode di Header atas atau tombol Periode di tab Jadwal untuk membuka Manajer Lintas Semester & Tahun Pelajaran.',
        'Setiap periode menyimpan Jadwal, Master Guru, Daftar Rombel, Jadwal Ujian, & Log Piket secara terpisah sehingga arsip tahun/semester lama tidak pernah tertimpa.',
        'Gunakan 1-Klik Transisi Periode Berikutnya untuk membawa Master Guru & Rombel atau menyalin penuh jadwal dari semester sebelumnya, lalu pilih 4 Preset Tema Instan atau unduh Kartu Ringkasan PNG dari Beranda.',
      ],
    },
    {
      icon: Building2,
      title: '3. Blok JP Menyatu, Waktu Favorit, Team Teaching & Anti-Bentrok',
      badge: 'Baru v3.1.0',
      steps: [
        '100% Tanpa Google Apps Script (GAS): aplikasi berjalan murni sebagai React + Vite PWA modern di Vercel dengan penyimpanan lokal cepat (+ Cloud Sync Supabase opsional).',
        'Setiap guru kini mendukung Blok Berurutan (2–3 JP menyatu tanpa terpotong jam istirahat), Preferensi Waktu Favorit (Pagi Jam 1–4 / Siang Jam 5–8), serta catatan Team Teaching Partner.',
        'Jika guru memakai Ruangan Khusus (Lab IPA, Lab TIK, Lapangan PJOK, Ruang Seni, Perpustakaan), generator dan editor manual otomatis mencegah 2 kelas memakai ruangan yang sama pada jam yang sama.',
        'Kartu statistik Bento di Beranda menampilkan animasi hitung-naik, mini sparklines, dan peringatan Bentrok Guru maupun Ruangan secara real-time.',
      ],
    },
    {
      icon: FileSpreadsheet,
      title: '4. Ekspor Excel (.xlsx) 3-Sheet & Cetak Kop Surat Resmi',
      badge: 'Ekspor & Cetak',
      steps: [
        'Klik tombol Excel (.xlsx) di tab Jadwal untuk mengunduh workbook 3 sheet sekaligus, serta tombol Rekap Kelebihan JP (.xlsx) di tab Guru atau Piket untuk laporan kelebihan/kekurangan JP & log inval bulanan.',
        'Klik tombol Analitik di tab Jadwal untuk melihat Heatmap Kepadatan Jadwal dan deteksi otomatis jam kosong tengah kelas maupun jeda panjang guru.',
        'Gunakan Pintu Kelas (A4) untuk mencetak poster jadwal kelas A4 Landscape lengkap dengan QR Code tempel pintu ruang, serta Cetak Kartu Guru untuk kartu tugas mengajar personal.',
        'Di menu Lainnya → Pengaturan & Kop Sekolah, unggah Logo Kabupaten & Sekolah, isi Nomor SK Pembagian Tugas (opsional di kop cetak), atur PIN keamanan Admin (4–6 digit), dan cetak dokumen lengkap dengan footer waktu unduh/cetak.',
        'Aktifkan Mode Kiosk untuk tampilan TV informasi ruang guru lengkap dengan sakelar Bel Sekolah Otomatis berbasis Web Audio.',
      ],
    },
    {
      icon: QrCode,
      title: '5. Tautan Publik Per Kelas/Guru, QR Code & Mode Baca Publik',
      badge: 'Berbagi Aman',
      steps: [
        'Beralih antara Mode Admin (edit penuh) dan Mode Baca Publik (hanya baca untuk guru/siswa) lewat tombol peran di header atau laci Lainnya.',
        'Di tab Jadwal, klik Salin Link Publik untuk menyalin URL langsung ke kelas/guru aktif (?kelas=VII-A&mode=publik) beserta snapshot jadwal terkompresi (#jp=...) agar dapat dibuka di perangkat lain tanpa server database.',
        'QR Code di menu Pengaturan otomatis menyesuaikan tautan publik kelas/guru atau aplikasi.',
      ],
    },
    {
      icon: Users,
      title: '6. Deteksi Guru Kosong & Broadcast WhatsApp (+628)',
      badge: 'Komunikasi',
      steps: [
        'Di tab Jadwal tersedia panel Deteksi Guru Kosong Real-Time: pilih Hari dan Jam ke- untuk melihat daftar guru yang tidak mengajar/izin.',
        'Di tab Jadwal (mode Per Guru) atau pada kartu tiap guru, klik tombol Kalender .ics untuk mengunduh jadwal ke Google Calendar / Apple Calendar HP lengkap dengan pengingat 15 menit sebelum mengajar.',
        'Klik nama guru kosong atau tombol Kirim WA untuk langsung mengirim jadwal personal via WhatsApp (otomatis format +628XXXXXX).',
        'Gunakan tombol Broadcast WA untuk mengirim jadwal ke seluruh guru satu per satu dengan penanda status Terkirim.',
      ],
    },
    {
      icon: Calendar,
      title: '7. Kalender 1 Bulan, AI Ctrl+K, Tur Spotlight & PWA Multi-Device',
      badge: 'Produktivitas',
      steps: [
        'Di Beranda tersedia panel Live "Sekarang Mengajar Siapa?" yang memantau jam KBM berjalan secara real-time sekaligus tombol Bel Sekolah Otomatis & Suara Pengumuman TTS Bahasa Indonesia.',
        'Buka laci Lainnya → Guru Piket & Tugas Inval untuk menunjuk guru pengganti saat ada guru izin/berhalangan dan langsung kirim surat tugas ke WhatsApp.',
        'Buka laci Lainnya → Jadwal Ujian & Pengawas untuk mengatur jadwal PTS/PAS/ASAS dan mengacak pengawas ruang ujian anti-bentrok.',
        'Di tab Pengaturan tersedia kustomisasi teks pengumuman bel TTS ({jam} / {label}), unggah audio bel/lagu MP3 lokal (maks. 1 MB), serta opsi Cloud Sync Sekolah (Supabase REST opsional).',
        'Kalender 1 bulan interaktif tampil langsung di bawah kartu statistik Beranda; klik tanggal untuk melihat/menambah agenda (Admin) atau membaca detail (Publik).',
        'Agenda baru menyalakan badge merah berkedip pada Gelembung WA dan Lonceng Topbar.',
        'Pintasan: Ctrl + K (Pencarian Cepat & AI Query seperti "kosong senin jam 2" / "pindah genap"), Alt + H (Tooltip Hover), dan tombol Tur di Beranda untuk panduan sorot interaktif.',
        'Klik tombol Instal App di header atau menu Lainnya untuk memasang JadwalPro sebagai aplikasi native di HP Android, iPhone/iPad, Tablet, Windows, maupun Mac.',
      ],
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-500">
            <BookOpen className="w-4 h-4" /> Pusat Petunjuk & Dokumentasi JadwalPro
          </div>
          <h2 className="text-xl font-black">Panduan Lengkap Penggunaan Aplikasi</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Versi v{appVersion} • Build ke-{buildNumber || '?'} ({appBuild}) • Standar PAKETAPLIKASI.MD (25 Pilar)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('jadwal')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
          >
            Buka Editor Jadwal
          </button>
          <button
            onClick={() => onNavigate('beranda')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
          >
            <Sparkles className="w-3.5 h-3.5" /> Kembali ke Beranda
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <div
              key={sec.title}
              className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm leading-snug">{sec.title}</h3>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {sec.badge}
                </span>
              </div>
              <ul className="space-y-2">
                {sec.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl p-4 bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3 text-xs">
        <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-emerald-600 dark:text-emerald-300">
            Privasi & Keamanan Data Lokal + Mode Baca Publik
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Seluruh data jadwal, guru, dan logo tersimpan aman di perangkat Anda (localStorage). Saat membagikan link ke guru/wali murid dengan parameter ?mode=publik atau snapshot #jp=..., aplikasi otomatis terbuka dalam Mode Baca Publik tanpa akses edit atau hapus.
          </p>
        </div>
      </div>
    </div>
  );
}
