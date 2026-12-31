import React from 'react';
import {
  BookOpen,
  Wand2,
  Users,
  Calendar,
  MessageCircle,
  Printer,
  Keyboard,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Settings,
} from 'lucide-react';

export default function GuideSection({ appVersion, appBuild, accent, onNavigate }) {
  const sections = [
    {
      icon: Wand2,
      title: '1. Alur Cepat Penyusunan Jadwal Anti-Bentrok',
      badge: 'Langkah Inti',
      steps: [
        'Buka tab Guru → isi nama guru, mapel, kode singkat, No. WA (+628...), target JP/minggu, serta kelas yang diampu dan hari tidak tersedia.',
        'Atau gunakan Import CSV lewat template resmi untuk memasukkan puluhan guru sekaligus.',
        'Masuk ke tab Jadwal → pilih Semester, Jumlah Hari (5 atau 6 hari), batas jam Jumat, serta centang Kunci Upacara/Pramuka bila perlu.',
        'Klik Generate untuk menyusun seluruh jadwal VII-A s/d IX-H tanpa bentrok jam mengajar secara otomatis.',
      ],
    },
    {
      icon: Sparkles,
      title: '2. Edit Manual, Drag & Drop, Undo & Slot Kegiatan Khusus',
      badge: 'Editor Interaktif',
      steps: [
        'Klik sel jadwal mana saja pada mode Per Kelas atau Matriks Induk untuk mengisi manual, mengganti guru, atau mengunci slot kegiatan (Upacara, Pramuka, P5, Kokurikuler).',
        'Seret dan lepaskan (drag & drop) kartu mapel yang tidak terkunci untuk menukar posisi jam antar hari/jam.',
        'Klik ikon gembok pada kartu jadwal agar slot tetap terkunci saat melakukan Generate ulang.',
        'Gunakan tombol Undo untuk mengembalikan hingga 5 riwayat perubahan jadwal terakhir.',
      ],
    },
    {
      icon: Users,
      title: '3. Deteksi Guru Kosong & Broadcast Jadwal WhatsApp',
      badge: 'Komunikasi',
      steps: [
        'Di tab Jadwal tersedia panel Deteksi Guru Kosong Real-Time: pilih Hari dan Jam ke- untuk melihat daftar guru yang tidak mengajar/izin.',
        'Klik nama guru kosong atau tombol Kirim WA untuk langsung mengirim jadwal personal via WhatsApp.',
        'Semua nomor otomatis dinormalisasi ke format baku internasional +628XXXXXX.',
        'Gunakan tombol Broadcast WA untuk mengirim jadwal ke seluruh guru satu per satu dengan penanda status Terkirim.',
      ],
    },
    {
      icon: Calendar,
      title: '4. Kalender 1 Bulan Interaktif, Agenda & Notifikasi Terpadu',
      badge: 'Beranda & Kalender',
      steps: [
        'Kalender 1 bulan interaktif tampil langsung di bawah kartu statistik Beranda (dan tersedia penuh di tab Kalender).',
        'Klik tanggal mana saja pada grid Min–Sab untuk menyaring agenda serta langsung menuliskan Agenda atau Pengumuman baru.',
        'Agenda/Pengumuman baru yang belum dibaca akan menyalakan lencana lingkaran merah berkedip pada Gelembung WhatsApp dan Lonceng Topbar.',
        'Klik "Tandai Dibaca" pada gelembung WA atau panel notifikasi lonceng untuk mereset angka notifikasi.',
      ],
    },
    {
      icon: Printer,
      title: '5. Kop Surat Resmi, Mode Kiosk TV & Backup JSON',
      badge: 'Dokumen & Deploy',
      steps: [
        'Buka menu Lainnya → Pengaturan & Kop Sekolah untuk mengubah Identitas Sekolah, Kepala Sekolah, NIP, mengunggah Logo Kabupaten & Logo Sekolah, serta memilih preset jam (Normal, Jumat, Ramadan).',
        'Klik Cetak untuk mencetak jadwal aktif atau Cetak Semua Kelas untuk mencetak jadwal seluruh rombel sekaligus lengkap dengan tanda tangan Kepala Sekolah.',
        'Aktifkan Mode Kiosk untuk tampilan layar penuh bersih di TV informasi ruang guru.',
        'Gunakan Export JSON secara berkala untuk mencadangkan seluruh data jadwal dan Restore JSON untuk memulihkannya.',
      ],
    },
    {
      icon: Keyboard,
      title: '6. Pintasan Keyboard & Petunjuk Hover Menu',
      badge: 'Produktivitas',
      steps: [
        'Tekan Ctrl + K (atau Cmd + K di Mac) untuk membuka Command Palette pencarian cepat menu, aksi, dan jadwal guru.',
        'Tekan Alt + H (atau gunakan sakelar di menu Lainnya) untuk menghidupkan/mematikan Smart Floating Menu Tooltip pada seluruh tombol navigasi.',
        'Gunakan tombol matahari/bulan di header atau menu Lainnya untuk berpindah antara Mode Gelap dan Mode Terang (tersimpan otomatis).',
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
            Versi v{appVersion} (Build {appBuild}) • Diperbarui otomatis mengikuti standar PAKETAPLIKASI.MD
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
            onClick={() => onNavigate('deploy')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
          >
            <Settings className="w-3.5 h-3.5" /> Pengaturan & Kop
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
            Privasi & Keamanan Data Lokal
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Seluruh data jadwal, daftar guru, logo sekolah, dan agenda tersimpan aman di penyimpanan lokal browser (localStorage) perangkat Anda tanpa mengirim data sensitif ke server eksternal. Gunakan fitur Export JSON untuk cadangan lintas perangkat.
          </p>
        </div>
      </div>
    </div>
  );
}
