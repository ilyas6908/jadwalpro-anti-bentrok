import React, { useEffect, useState } from 'react';
import { History, RefreshCw, Sparkles, X, CheckCircle2 } from 'lucide-react';
import {
  APP_VERSION,
  BUILD_NUMBER,
  APP_BUILD,
  CHANGELOG_HISTORY,
} from '../utils/scheduleHelpers.js';

const SEEN_VERSION_KEY = 'jp_seen_version';

export default function VersionStatusAndModal({ accent, showToast }) {
  const currentKey = `${APP_VERSION}|${BUILD_NUMBER}`;
  const [serverUpdate, setServerUpdate] = useState(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(() => {
    try {
      return localStorage.getItem(SEEN_VERSION_KEY) !== currentKey;
    } catch {
      return false;
    }
  });
  const [showChangelogModal, setShowChangelogModal] = useState(false);

  const checkServerVersion = async (manual = false) => {
    if (manual) setCheckingUpdate(true);
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) {
        if (manual && showToast) showToast('Gagal memeriksa pembaruan server.', 'error');
        return;
      }
      const data = await res.json();
      if (!data) return;
      const srvBuildNum = Number(data.buildNumber || 0);
      const isNewer =
        srvBuildNum > BUILD_NUMBER ||
        (srvBuildNum === 0 && data.version && data.version !== APP_VERSION && data.build !== APP_BUILD);
      if (isNewer) {
        setServerUpdate(data);
        if (manual && showToast) {
          showToast(`Versi baru v${data.version} (Build ${data.buildNumber || '?'}) tersedia!`, 'info');
        }
      } else if (manual) {
        if (showToast) {
          showToast(`Aplikasi sudah versi terbaru (v${APP_VERSION} • Build ${BUILD_NUMBER}).`, 'success');
        }
        setShowChangelogModal(true);
      }
    } catch {
      if (manual && showToast) showToast('Tidak dapat menjangkau server pembaruan.', 'error');
    } finally {
      if (manual) setCheckingUpdate(false);
    }
  };

  useEffect(() => {
    checkServerVersion(false);
    const timer = setInterval(() => checkServerVersion(false), 5 * 60 * 1000);
    const onFocus = () => checkServerVersion(false);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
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

  const currentYear = new Date().getFullYear();
  const latestEntry = CHANGELOG_HISTORY[0];

  return (
    <>
      {/* Notifikasi Versi Baru dari Server */}
      {serverUpdate && (
        <div className="no-print fixed bottom-[calc(132px+env(safe-area-inset-bottom))] left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-40 rounded-2xl p-3.5 bg-slate-900 text-white border border-sky-500/50 shadow-2xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-sky-400 animate-spin" />
              <div>
                <p className="text-xs font-black">
                  Versi Baru Tersedia: v{serverUpdate.version} (Build {serverUpdate.buildNumber || '?'})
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
                  Pembaruan Aplikasi — Versi {APP_VERSION} (Build {BUILD_NUMBER})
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

      {/* Footer Bawah Halaman: Pill Seri Versi • Build • Cek Update + Attribution */}
      <footer className="no-print max-w-7xl mx-auto px-4 pt-2 pb-5 flex flex-col items-center gap-2.5 text-center">
        <button
          type="button"
          onClick={() => checkServerVersion(true)}
          disabled={checkingUpdate}
          data-tip-title="Cek Pembaruan & Riwayat Versi"
          data-tip-cat="Versi Aplikasi"
          data-tip-desc="Klik untuk mengecek pembaruan versi terbaru dari server dan melihat catatan perubahan (Changelog)."
          className="font-editorial-mono inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-tight bg-slate-900/95 dark:bg-[#0d1f23] text-slate-100 border border-teal-500/35 hover:border-teal-400 shadow-sm transition cursor-pointer disabled:opacity-60"
        >
          <span>
            {checkingUpdate
              ? `Mengecek v${APP_VERSION} • Build ${BUILD_NUMBER}...`
              : `Seri Versi v${APP_VERSION} • Build ${BUILD_NUMBER} • Cek Update`}
          </span>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            <b className="text-slate-700 dark:text-slate-200">JadwalPro Anti-Bentrok</b> by{' '}
            <b className="text-teal-600 dark:text-teal-400">Ilyas Auliya Alqarany @{currentYear}</b>
          </span>
          <span>•</span>
          <button
            type="button"
            onClick={() => setShowChangelogModal(true)}
            className="inline-flex items-center gap-1 font-semibold hover:text-teal-500 transition"
          >
            <History className="w-3 h-3" /> Riwayat ({CHANGELOG_HISTORY.length} rilis)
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
                  Seri Versi <b>v{APP_VERSION}</b> • <b>Build {BUILD_NUMBER}</b> ({APP_BUILD})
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
                      Seri Versi v{item.version} • Build {item.buildNumber}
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
