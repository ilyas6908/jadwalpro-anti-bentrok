import React, { useEffect, useState } from 'react';
import { History, RefreshCw, Sparkles, X, CheckCircle2 } from 'lucide-react';
import {
  APP_VERSION,
  BUILD_NUMBER,
  APP_BUILD,
  CHANGELOG_HISTORY,
} from '../utils/scheduleHelpers.js';

const SEEN_VERSION_KEY = 'jp_seen_version';

export default function VersionStatusAndModal({ accent }) {
  const currentKey = `${APP_VERSION}|${BUILD_NUMBER}`;
  const [serverUpdate, setServerUpdate] = useState(null);
  const [showWhatsNew, setShowWhatsNew] = useState(() => {
    try {
      return localStorage.getItem(SEEN_VERSION_KEY) !== currentKey;
    } catch {
      return false;
    }
  });
  const [showChangelogModal, setShowChangelogModal] = useState(false);

  // Cek /version.json dari server secara berkala (anti-loop: hanya muncul jika buildNumber server > BUILD_NUMBER lokal)
  useEffect(() => {
    let active = true;
    const checkServerVersion = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !data) return;
        const srvBuildNum = Number(data.buildNumber || 0);
        const isNewer =
          srvBuildNum > BUILD_NUMBER ||
          (srvBuildNum === 0 && data.version && data.version !== APP_VERSION && data.build !== APP_BUILD);
        if (isNewer) {
          setServerUpdate(data);
        }
      } catch {
        // abaikan gangguan jaringan sementara
      }
    };

    checkServerVersion();
    const timer = setInterval(checkServerVersion, 5 * 60 * 1000);
    window.addEventListener('focus', checkServerVersion);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', checkServerVersion);
    };
  }, []);

  const dismissWhatsNew = () => {
    try {
      localStorage.setItem(SEEN_VERSION_KEY, currentKey);
    } catch {
      // ignore
    }
    setShowWhatsNew(false);
  };

  const handleHardReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore
    }
    window.location.reload();
  };

  const latestEntry = CHANGELOG_HISTORY[0];

  return (
    <>
      {/* Notifikasi Versi Baru dari Server (jika ada build lebih baru di Vercel) */}
      {serverUpdate && (
        <div className="no-print fixed bottom-[calc(132px+env(safe-area-inset-bottom))] left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-40 rounded-2xl p-3.5 bg-slate-900 text-white border border-sky-500/50 shadow-2xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-sky-400 animate-spin" />
              <div>
                <p className="text-xs font-black">
                  Versi Baru Tersedia: v{serverUpdate.version} (Build ke-{serverUpdate.buildNumber || '?'})
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">
                  {serverUpdate.notes}
                </p>
              </div>
            </div>
            <button onClick={() => setServerUpdate(null)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={handleHardReload}
            className={`w-full py-1.5 rounded-xl text-xs font-bold text-white ${accent.btn}`}
          >
            Muat Ulang Aplikasi Sekarang
          </button>
        </div>
      )}

      {/* Notifikasi Rilis Versi Saat Ini (sekali tampil per versi/build baru, anti-loop) */}
      {showWhatsNew && !serverUpdate && latestEntry && (
        <div className="no-print fixed top-16 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-40 rounded-2xl p-3.5 bg-white dark:bg-slate-900 border border-teal-500/40 shadow-2xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-500 shrink-0" />
              <div>
                <p className="text-xs font-black">
                  Pembaruan Tersedia — Versi {APP_VERSION} (Build ke-{BUILD_NUMBER})
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  {latestEntry.summary}
                </p>
              </div>
            </div>
            <button
              onClick={dismissWhatsNew}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              title="Tutup notifikasi versi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => {
                dismissWhatsNew();
                setShowChangelogModal(true);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Riwayat Versi
            </button>
            <button
              onClick={dismissWhatsNew}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold text-white ${accent.btn}`}
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Footer Wajib di Bagian Bawah Halaman: Versi & Build ke-N */}
      <footer className="no-print max-w-7xl mx-auto px-4 pt-2 pb-4">
        <div className="rounded-2xl px-4 py-2.5 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            <b>JadwalPro Anti-Bentrok</b> • Versi <b>{APP_VERSION}</b> • <b>Build ke-{BUILD_NUMBER}</b> ({APP_BUILD})
          </span>
          <button
            type="button"
            onClick={() => setShowChangelogModal(true)}
            data-tip-title="Riwayat Perubahan Versi"
            data-tip-cat="Changelog"
            data-tip-desc="Lihat seluruh catatan perubahan aplikasi dari Build ke-1 hingga Build terbaru."
            className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400 hover:underline"
          >
            <History className="w-3.5 h-3.5" /> Catatan Perubahan ({CHANGELOG_HISTORY.length} rilis)
          </button>
        </div>
      </footer>

      {/* Modal Riwayat Versi (Changelog) */}
      {showChangelogModal && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowChangelogModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div>
                <h4 className="font-black text-sm flex items-center gap-1.5">
                  <History className={`w-4 h-4 ${accent.text}`} /> Riwayat Versi & Catatan Build
                </h4>
                <p className="text-[11px] text-slate-500">
                  Versi Aktif: <b>v{APP_VERSION}</b> • <b>Build ke-{BUILD_NUMBER}</b> ({APP_BUILD})
                </p>
              </div>
              <button onClick={() => setShowChangelogModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {CHANGELOG_HISTORY.map((item, idx) => (
                <div
                  key={`${item.version}-${item.buildNumber}`}
                  className={`p-3 rounded-xl border text-xs ${
                    idx === 0
                      ? 'bg-teal-500/10 border-teal-500/40'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-black flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${idx === 0 ? 'text-teal-500' : 'text-slate-400'}`} />
                      Versi {item.version} • Build ke-{item.buildNumber}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {item.date} ({item.build})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowChangelogModal(false)}
              className={`w-full py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
