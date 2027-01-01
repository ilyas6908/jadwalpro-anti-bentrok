import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, X, Check } from 'lucide-react';

const TOUR_STEPS = [
  {
    selector: '[data-tour="period"]',
    title: '1. Pengalih Lintas Semester & Tahun Pelajaran',
    desc: 'Klik pill periode ini kapan saja untuk berpindah Tahun Pelajaran (2025/2026 s/d seterusnya), berganti Semester Ganjil/Genap, atau menyalin master guru & jadwal antar periode.',
  },
  {
    selector: '[data-tour="hero-cta"]',
    title: '2. Mulai Susun Jadwal Anti-Bentrok',
    desc: 'Masuk ke editor jadwal untuk menjalankan Generate 1-Klik anti-bentrok guru & ruangan khusus, seret-lepas slot dengan highlight bentrok, hingga ekspor Excel (.xlsx).',
  },
  {
    selector: '[data-tour="stats"]',
    title: '3. Pantau Statistik Bento & Kartu Ringkasan PNG',
    desc: 'Pantau jumlah rombel, guru terdaftar, status 0 bentrok, serta cetak atau bagikan Kartu Ringkasan visual PNG ke WhatsApp.',
  },
  {
    selector: '[data-tour="calendar"]',
    title: '4. Kalender Agenda Sekolah & Notifikasi WA',
    desc: 'Klik tanggal mana saja untuk menambah agenda/pengumuman. Badge merah berkedip otomatis menyala di gelembung WhatsApp & lonceng topbar.',
  },
  {
    selector: '[data-tour="cmd-btn"]',
    title: '5. Pencarian Pintar & AI Quick-Prompt (Ctrl+K)',
    desc: 'Tekan Ctrl+K atau klik tombol Cari untuk mencari guru, melompat ke menu, atau bertanya cepat seperti "kosong senin jam 2" atau "cek bentrok".',
  },
];

export default function SpotlightTour({ open, onClose, accent }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState(null);

  const step = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];

  useEffect(() => {
    if (!open) {
      setStepIdx(0);
      return;
    }

    const updateRect = () => {
      const el = document.querySelector(step.selector);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        const r = el.getBoundingClientRect();
        setRect({
          top: Math.max(8, r.top - 6),
          left: Math.max(8, r.left - 6),
          width: r.width + 12,
          height: r.height + 12,
        });
      } else {
        setRect(null);
      }
    };

    const timer = setTimeout(updateRect, 120);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, stepIdx, step.selector, onClose]);

  if (!open) return null;

  const isLast = stepIdx >= TOUR_STEPS.length - 1;
  const cardTop =
    rect && rect.top + rect.height + 210 < window.innerHeight
      ? rect.top + rect.height + 14
      : Math.max(16, (rect?.top || 180) - 195);

  return (
    <div className="no-print fixed inset-0 z-[70]">
      {/* Backdrop click closes */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-[1px]" onClick={onClose} />

      {/* Highlight Box */}
      {rect && (
        <div
          className="fixed pointer-events-none rounded-2xl border-2 border-teal-400 shadow-[0_0_0_9999px_rgba(2,6,23,0.58)] transition-all duration-300"
          style={{
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          }}
        />
      )}

      {/* Floating Tour Card */}
      <div
        className="fixed left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-[75] rounded-2xl bg-white dark:bg-slate-900 border border-teal-500/40 shadow-2xl p-4 space-y-3"
        style={{ top: `${Math.min(Math.max(16, cardTop), Math.max(16, window.innerHeight - 230))}px` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-600 dark:text-teal-400">
            <Sparkles className="w-3.5 h-3.5" /> Tur Interaktif ({stepIdx + 1}/{TOUR_STEPS.length})
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            aria-label="Tutup tur"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div>
          <h4 className="font-bold text-sm">{step.title}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{step.desc}</p>
        </div>
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
          >
            Lewati Tur
          </button>
          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Kembali
              </button>
            )}
            <button
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((i) => i + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
            >
              {isLast ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Selesai
                </>
              ) : (
                <>
                  Lanjut <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
