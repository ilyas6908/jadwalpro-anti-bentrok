import React, { useEffect, useMemo, useState } from 'react';
import { Radio, Clock, Volume2, VolumeX, BellRing } from 'lucide-react';
import { DAYS_ALL, PERIODS, isSpecialRoom } from '../utils/scheduleHelpers.js';
import { parseTimeRange } from '../utils/bellAudio.js';

const ID_WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function LiveNowCard({
  activeDays,
  fridayMaxPeriod,
  periodTimes,
  breakAfter,
  schedules,
  teachers,
  classes,
  bellEnabled,
  onToggleBell,
  ttsEnabled,
  onToggleTts,
  onTestBell,
  accent,
}) {
  const [now, setNow] = useState(() => new Date());
  const [previewDay, setPreviewDay] = useState('');
  const [previewPeriod, setPreviewPeriod] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const currentDayName = ID_WEEKDAYS[now.getDay()];
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const timeClockStr = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const detectedStatus = useMemo(() => {
    if (!activeDays.includes(currentDayName)) {
      return { kind: 'off', label: `Hari ${currentDayName} (Libur KBM)`, period: null };
    }
    const maxP = currentDayName === 'Jumat' ? fridayMaxPeriod : PERIODS.length;
    for (const p of PERIODS) {
      if (p > maxP) continue;
      const r = parseTimeRange(periodTimes[p]);
      if (r && currentMins >= r.start && currentMins < r.end) {
        return { kind: 'lesson', label: `Sedang Berlangsung • Jam ${p} (${periodTimes[p]})`, period: p };
      }
      if (breakAfter[p]) {
        const br = parseTimeRange(breakAfter[p]);
        if (br && currentMins >= br.start && currentMins < br.end) {
          return { kind: 'break', label: breakAfter[p], period: null };
        }
      }
    }
    return { kind: 'outside', label: 'Di Luar Jam KBM Aktif', period: null };
  }, [activeDays, currentDayName, fridayMaxPeriod, periodTimes, breakAfter, currentMins]);

  const effectiveDay = previewDay || (activeDays.includes(currentDayName) ? currentDayName : activeDays[0] || 'Senin');
  const effectivePeriod = previewPeriod || detectedStatus.period || 1;
  const isLiveMatch = !previewDay && !previewPeriod && detectedStatus.kind === 'lesson';

  const activeSlots = useMemo(
    () =>
      classes
        .map((cls) => {
          const sl = schedules.find(
            (s) => s.day === effectiveDay && s.period === effectivePeriod && s.className === cls
          );
          if (!sl) return null;
          const tc = !sl.isFixedEvent ? teachers.find((t) => t.id === sl.teacherId) : null;
          return { cls, sl, tc };
        })
        .filter(Boolean),
    [classes, schedules, effectiveDay, effectivePeriod, teachers]
  );

  return (
    <div className="rounded-2xl p-4 md:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
              isLiveMatch
                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-500 border border-sky-500/30'
            }`}
          >
            <Radio className={`w-3 h-3 ${isLiveMatch ? 'animate-pulse' : ''}`} />
            {isLiveMatch ? 'Live KBM' : 'Pantau Jam'}
          </span>
          <div className="min-w-0">
            <h3 className="font-bold text-sm truncate">Sekarang Mengajar Siapa?</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {currentDayName}, {timeClockStr} • {detectedStatus.label}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={effectiveDay}
            onChange={(e) => setPreviewDay(e.target.value)}
            data-tip-title="Pilih Hari Pantauan"
            data-tip-cat="Live KBM"
            data-tip-desc="Ganti hari untuk melihat siapa yang mengajar pada hari & jam tersebut."
            className="px-2 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800"
          >
            {DAYS_ALL.slice(0, activeDays.length).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            value={effectivePeriod}
            onChange={(e) => setPreviewPeriod(Number(e.target.value))}
            data-tip-title="Pilih Jam Pantauan"
            data-tip-cat="Live KBM"
            data-tip-desc="Pilih Jam Ke- untuk meninjau daftar kelas & guru yang sedang mengajar."
            className="px-2 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800"
          >
            {PERIODS.map((p) => (
              <option key={p} value={p}>Jam {p}</option>
            ))}
          </select>
          {(previewDay || previewPeriod > 0) && (
            <button
              type="button"
              onClick={() => {
                setPreviewDay('');
                setPreviewPeriod(0);
              }}
              className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-200 dark:bg-slate-800 hover:bg-teal-600 hover:text-white transition"
            >
              Sekarang
            </button>
          )}
          <button
            type="button"
            onClick={onToggleBell}
            data-tip-title={bellEnabled ? 'Matikan Bel Otomatis' : 'Aktifkan Bel Otomatis'}
            data-tip-cat="Bel Sekolah"
            data-tip-desc="Memutar nada bel pergantian jam & istirahat otomatis sesuai jadwal waktu."
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
              bellEnabled
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {bellEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Bel: {bellEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={onToggleTts}
            data-tip-title={ttsEnabled ? 'Matikan Suara Pengumuman TTS' : 'Aktifkan Suara Pengumuman TTS'}
            data-tip-cat="Bel Sekolah"
            data-tip-desc="Membacakan pengumuman pergantian jam dalam Bahasa Indonesia setelah nada bel berbunyi."
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
              ttsEnabled
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            TTS: {ttsEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={onTestBell}
            data-tip-title="Tes Suara Bel"
            data-tip-cat="Bel Sekolah"
            data-tip-desc="Uji bunyi bel pergantian jam pelajaran sekolah."
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-slate-950 transition"
          >
            <BellRing className="w-3.5 h-3.5" /> Tes
          </button>
        </div>
      </div>

      {activeSlots.length === 0 ? (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500 flex items-center gap-2">
          <Clock className={`w-4 h-4 ${accent.text}`} />
          <span>
            Belum ada jadwal terisi untuk <b>{effectiveDay} Jam {effectivePeriod}</b> ({periodTimes[effectivePeriod] || '-'}).
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {activeSlots.slice(0, 12).map(({ cls, sl, tc }) => (
            <div
              key={cls}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px]"
            >
              <div className="flex items-center justify-between font-black text-teal-600 dark:text-teal-300">
                <span>{cls}</span>
                <span>{sl.isFixedEvent ? sl.eventCode : tc?.code || '-'}</span>
              </div>
              <p className="font-semibold truncate mt-0.5">
                {sl.isFixedEvent ? sl.eventLabel : tc?.subject || '-'}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {sl.isFixedEvent ? 'Kegiatan Sekolah' : tc?.name || '-'}
              </p>
              {!sl.isFixedEvent && tc && isSpecialRoom(tc.room) && (
                <span className="inline-block mt-0.5 text-[9px] font-bold text-sky-500">
                  {tc.room}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
