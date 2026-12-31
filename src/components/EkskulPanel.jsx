import React, { useState } from 'react';
import { Sparkles, Plus, Trash2, SunMedium, Sunset } from 'lucide-react';
import { DAYS_ALL } from '../utils/scheduleHelpers.js';

export default function EkskulAndShiftPanel({
  activeDays,
  classes,
  shiftConfig,
  setShiftConfig,
  ekskulList,
  setEkskulList,
  isPublicMode,
  accent,
  showToast,
}) {
  const [name, setName] = useState('');
  const [day, setDay] = useState(activeDays[activeDays.length - 1] || 'Sabtu');
  const [time, setTime] = useState('15:00 - 16:30');
  const [coach, setCoach] = useState('');
  const [location, setLocation] = useState('Lapangan Utama');

  const handleAddEkskul = (e) => {
    e.preventDefault();
    if (isPublicMode) return;
    if (!name.trim()) return showToast('Nama ekstrakurikuler wajib diisi.', 'error');
    setEkskulList((prev) => [
      ...prev,
      {
        id: `eks_${Date.now()}`,
        name: name.trim(),
        day,
        time: time.trim() || '15:00 - 16:30',
        coach: coach.trim() || '-',
        location: location.trim() || 'Sekolah',
      },
    ]);
    setName('');
    setCoach('');
    showToast('Jadwal ekstrakurikuler sore ditambahkan.', 'success');
  };

  const toggleSiangPrefix = (prefix) => {
    if (isPublicMode) return;
    setShiftConfig((prev) => {
      const curr = Array.isArray(prev.siangPrefixes) ? prev.siangPrefixes : [];
      const next = curr.includes(prefix) ? curr.filter((p) => p !== prefix) : [...curr, prefix];
      return { ...prev, siangPrefixes: next };
    });
  };

  const classPrefixes = Array.from(
    new Set(classes.map((c) => c.split('-')[0]).filter(Boolean))
  );

  return (
    <div className="no-print grid lg:grid-cols-2 gap-4">
      {/* Mode Multi-Shift Pagi & Siang */}
      <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-bold text-xs flex items-center gap-1.5">
            {shiftConfig.enabled ? (
              <Sunset className="w-4 h-4 text-amber-500" />
            ) : (
              <SunMedium className={`w-4 h-4 ${accent.text}`} />
            )}
            Mode Multi-Shift (Pagi & Siang)
          </h4>
          {!isPublicMode && (
            <button
              type="button"
              onClick={() =>
                setShiftConfig((p) => {
                  const next = !p.enabled;
                  showToast(`Mode Multi-Shift: ${next ? 'Aktif (Pagi & Siang)' : 'Semua Pagi'}`, 'info');
                  return { ...p, enabled: next };
                })
              }
              className={`px-2.5 py-1 rounded-full text-[10px] font-black transition ${
                shiftConfig.enabled
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {shiftConfig.enabled ? 'Aktif (Pagi & Siang)' : 'Semua Pagi'}
            </button>
          )}
        </div>

        <p className="text-[11px] text-slate-500">
          Jika sekolah menerapkan 2 shift (mis. Kelas VII/VIII Pagi, IX Siang), aktifkan multi-shift dan pilih jenjang yang masuk Shift Siang.
        </p>

        {shiftConfig.enabled && (
          <div className="space-y-2.5 pt-1 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">Shift Siang:</span>
              {classPrefixes.map((pref) => {
                const isSiang = (shiftConfig.siangPrefixes || []).includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    disabled={isPublicMode}
                    onClick={() => toggleSiangPrefix(pref)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                      isSiang
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Jenjang {pref} ({isSiang ? 'Siang' : 'Pagi'})
                  </button>
                );
              })}
            </div>
            {!isPublicMode && (
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-500">Mulai Shift Siang</span>
                  <input
                    type="time"
                    value={shiftConfig.siangStartTime || '12:30'}
                    onChange={(e) => setShiftConfig((p) => ({ ...p, siangStartTime: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-500">Durasi JP Siang (mnt)</span>
                  <input
                    type="number"
                    min={20}
                    max={60}
                    value={shiftConfig.siangJpDuration || 35}
                    onChange={(e) => setShiftConfig((p) => ({ ...p, siangJpDuration: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </label>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Jadwal Ekstrakurikuler Sore */}
      <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-xs flex items-center gap-1.5">
            <Sparkles className={`w-4 h-4 ${accent.text}`} /> Jadwal Ekstrakurikuler Sore ({ekskulList.length})
          </h4>
        </div>

        {!isPublicMode && (
          <form onSubmit={handleAddEkskul} className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
            <input
              placeholder="Nama Ekskul (cth: Futsal)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-2 sm:col-span-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
            >
              {DAYS_ALL.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input
              placeholder="15:00 - 16:30"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <input
              placeholder="Pembina"
              value={coach}
              onChange={(e) => setCoach(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <input
              placeholder="Lokasi (cth: Aula)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl font-bold text-white ${accent.btn}`}
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </form>
        )}

        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {ekskulList.length === 0 ? (
            <p className="text-[11px] text-slate-400">Belum ada jadwal ekstrakurikuler sore.</p>
          ) : (
            ekskulList.map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px]"
              >
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    {e.name} • <span className="text-teal-500">{e.day} ({e.time})</span>
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    Pembina: {e.coach} • Lokasi: {e.location}
                  </p>
                </div>
                {!isPublicMode && (
                  <button
                    type="button"
                    onClick={() => setEkskulList((prev) => prev.filter((x) => x.id !== e.id))}
                    className="p-1 text-rose-500 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
