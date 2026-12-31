import React, { useMemo } from 'react';
import { Flame, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PERIODS } from '../utils/scheduleHelpers.js';

export default function ScheduleAnalyticsPanel({
  activeDays,
  fridayMaxPeriod,
  classes,
  teachers,
  schedules,
  accent,
}) {
  // 1. Heatmap kepadatan kelas aktif per Hari × Jam
  const heatmap = useMemo(() => {
    const map = {};
    activeDays.forEach((day) => {
      PERIODS.forEach((p) => {
        const count = schedules.filter((s) => s.day === day && s.period === p).length;
        map[`${day}|${p}`] = count;
      });
    });
    return map;
  }, [activeDays, schedules]);

  // 2. Deteksi kelas dengan jam kosong di tengah (gap)
  const classMidGaps = useMemo(() => {
    const gaps = [];
    classes.forEach((cls) => {
      activeDays.forEach((day) => {
        const maxP = day === 'Jumat' ? fridayMaxPeriod : PERIODS.length;
        const filled = schedules
          .filter((s) => s.className === cls && s.day === day && s.period <= maxP)
          .map((s) => s.period)
          .sort((a, b) => a - b);
        if (filled.length < 2) return;
        const minP = filled[0];
        const topP = filled[filled.length - 1];
        for (let p = minP + 1; p < topP; p += 1) {
          if (!filled.includes(p)) {
            gaps.push({ cls, day, period: p });
          }
        }
      });
    });
    return gaps;
  }, [classes, activeDays, fridayMaxPeriod, schedules]);

  // 3. Deteksi guru dengan jeda tunggu panjang (>= 2 jam kosong di antara jam mengajar pada hari yang sama)
  const teacherLongGaps = useMemo(() => {
    const alerts = [];
    teachers.forEach((t) => {
      activeDays.forEach((day) => {
        const periods = schedules
          .filter((s) => s.day === day && s.teacherId === t.id && !s.isFixedEvent)
          .map((s) => s.period)
          .sort((a, b) => a - b);
        if (periods.length < 2) return;
        const span = periods[periods.length - 1] - periods[0] + 1;
        const idleCount = span - periods.length;
        if (idleCount >= 2) {
          alerts.push({
            id: t.id,
            name: t.name,
            code: t.code,
            day,
            idleCount,
            range: `Jam ${periods[0]}–${periods[periods.length - 1]}`,
          });
        }
      });
    });
    return alerts;
  }, [teachers, activeDays, schedules]);

  return (
    <div className="no-print rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold flex items-center gap-1.5">
          <Flame className={`w-4 h-4 ${accent.text}`} /> Analitik Heatmap Kepadatan & Deteksi Jam Kosong / Gap Guru
        </h4>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
            Gap Kelas: {classMidGaps.length}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-semibold">
            Gap Panjang Guru: {teacherLongGaps.length}
          </span>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-[10px] border-collapse">
          <thead>
            <tr className="text-slate-500">
              <th className="p-1.5 text-left">Hari \ Jam</th>
              {PERIODS.map((p) => (
                <th key={p} className="p-1.5 text-center">J{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeDays.map((day) => (
              <tr key={day}>
                <td className="p-1.5 font-bold">{day}</td>
                {PERIODS.map((p) => {
                  const isBlocked = day === 'Jumat' && p > fridayMaxPeriod;
                  const count = heatmap[`${day}|${p}`] || 0;
                  const ratio = classes.length > 0 ? count / classes.length : 0;
                  let cellCls = 'bg-slate-100 dark:bg-slate-800 text-slate-400';
                  if (isBlocked) {
                    cellCls = 'bg-slate-200/50 dark:bg-slate-800/30 text-slate-400';
                  } else if (ratio >= 0.85) {
                    cellCls = 'bg-emerald-500 text-white font-black';
                  } else if (ratio >= 0.5) {
                    cellCls = 'bg-teal-500/70 text-white font-bold';
                  } else if (ratio > 0) {
                    cellCls = 'bg-amber-500/30 text-amber-800 dark:text-amber-200 font-bold';
                  }
                  return (
                    <td key={p} className="p-0.5 text-center">
                      <div
                        className={`rounded-md py-1 px-1 ${cellCls}`}
                        title={isBlocked ? 'Jumat Pulang Awal' : `${day} Jam ${p}: ${count}/${classes.length} kelas aktif`}
                      >
                        {isBlocked ? '×' : `${count}`}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ringkasan Temuan Gap */}
      <div className="grid md:grid-cols-2 gap-3 text-[11px]">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <p className="font-bold flex items-center gap-1.5">
            {classMidGaps.length === 0 ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
            )}
            Jam Kosong di Tengah Kelas ({classMidGaps.length})
          </p>
          {classMidGaps.length === 0 ? (
            <p className="text-slate-500 text-[10px]">
              Rapi! Tidak ada jam kosong terselip di tengah jadwal siswa.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
              {classMidGaps.slice(0, 12).map((g, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300 font-semibold text-[10px]"
                >
                  {g.cls} • {g.day} J{g.period}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
          <p className="font-bold flex items-center gap-1.5">
            {teacherLongGaps.length === 0 ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            )}
            Jeda Kosong Panjang Guru ≥ 2 JP ({teacherLongGaps.length})
          </p>
          {teacherLongGaps.length === 0 ? (
            <p className="text-slate-500 text-[10px]">
              Ideal! Tidak ada guru dengan jeda menunggu terlalu panjang dalam satu hari.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
              {teacherLongGaps.slice(0, 10).map((g, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold text-[10px]"
                >
                  {g.code} ({g.day} {g.range}, jeda {g.idleCount} JP)
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
