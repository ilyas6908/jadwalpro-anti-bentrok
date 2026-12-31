import React, { useMemo, useState } from 'react';
import { UserCheck, MessageCircle, Trash2, Copy, ClipboardList, FileSpreadsheet } from 'lucide-react';
import { formatWaDisplay, normalizeWa } from '../utils/scheduleHelpers.js';

export default function PiketInvalPanel({
  school,
  activeDays,
  teachers,
  schedules,
  periodTimes,
  invalLogs,
  setInvalLogs,
  onExportMonthlyReport,
  isPublicMode,
  accent,
  showToast,
}) {
  const [piketDate, setPiketDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [piketDay, setPiketDay] = useState(() => activeDays[0] || 'Senin');
  const [absentTeacherId, setAbsentTeacherId] = useState(() => teachers[0]?.id || '');
  const [selectedSubs, setSelectedSubs] = useState({});
  const [notesMap, setNotesMap] = useState({});

  const absentTeacher = teachers.find((t) => t.id === absentTeacherId);

  const affectedSlots = useMemo(() => {
    if (!absentTeacherId) return [];
    return schedules
      .filter((s) => s.day === piketDay && s.teacherId === absentTeacherId && !s.isFixedEvent)
      .sort((a, b) => a.period - b.period);
  }, [schedules, piketDay, absentTeacherId]);

  const getFreeTeachersForPeriod = (period) => {
    const busyIds = new Set(
      schedules
        .filter((s) => s.day === piketDay && s.period === period && s.teacherId)
        .map((s) => s.teacherId)
    );
    return teachers.filter(
      (t) =>
        t.id !== absentTeacherId &&
        !busyIds.has(t.id) &&
        !(Array.isArray(t.unavailableDays) && t.unavailableDays.includes(piketDay))
    );
  };

  const handleAssignInval = (slot) => {
    if (isPublicMode) return;
    const subId = selectedSubs[`${slot.period}|${slot.className}`];
    if (!subId) return showToast('Pilih guru pengganti (inval) terlebih dahulu.', 'error');
    const subTeacher = teachers.find((t) => t.id === subId);
    const note = (notesMap[`${slot.period}|${slot.className}`] || '').trim();

    const entry = {
      id: `inv_${Date.now()}_${slot.period}`,
      date: piketDate,
      day: piketDay,
      period: slot.period,
      className: slot.className,
      absentName: absentTeacher?.name || '-',
      subId: subTeacher?.id || '',
      subName: subTeacher?.name || '-',
      subWa: subTeacher?.wa || '',
      note: note || 'Mendampingi belajar & penugasan kelas',
    };

    setInvalLogs((prev) => [entry, ...prev]);
    showToast(`Inval Jam ${slot.period} (${slot.className}) ditugaskan ke ${subTeacher?.name}.`, 'success');
  };

  const handleSendInvalWA = (entry) => {
    const msg = [
      `*SURAT TUGAS GURU PENGGANTI (INVAL)*`,
      `${school.name}`,
      `Tanggal: ${entry.date} (${entry.day})`,
      `Kepada Yth: *${entry.subName}*`,
      '',
      `Mohon kesediaan menggantikan tugas mengajar:`,
      `• Guru Berhalangan: ${entry.absentName}`,
      `• Kelas: *${entry.className}*`,
      `• Jam Ke-${entry.period} (${periodTimes[entry.period] || ''})`,
      `• Catatan/Tugas: _${entry.note}_`,
      '',
      `Terima kasih atas kerja samanya.`,
    ].join('\n');

    const wa = normalizeWa(entry.subWa);
    const url = wa
      ? `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyDailyPiketRekap = async () => {
    const todays = invalLogs.filter((l) => l.date === piketDate);
    const lines = [
      `*LAPORAN PIKET & INVAL HARIAN — ${school.name.toUpperCase()}*`,
      `Tanggal: ${piketDate} (${piketDay})`,
      '',
      ...(todays.length
        ? todays.map(
            (l, i) =>
              `${i + 1}. Jam ${l.period} (${l.className}): ${l.absentName} → digantikan *${l.subName}* (${l.note})`
          )
        : ['Tidak ada penugasan inval tercatat pada tanggal ini.']),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Rekap Piket Harian disalin ke clipboard!', 'success');
    } catch {
      showToast('Gagal menyalin rekap piket.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-4 md:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-black text-base flex items-center gap-2">
              <UserCheck className={`w-5 h-5 ${accent.text}`} />
              Mode Guru Piket & Tugas Pengganti (Inval)
            </h2>
            <p className="text-xs text-slate-500">
              Pilih guru yang izin/berhalangan untuk menunjuk guru pengganti yang sedang kosong & kirim surat tugas WA.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onExportMonthlyReport && (
              <button
                onClick={onExportMonthlyReport}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Laporan Bulanan (.xlsx)
              </button>
            )}
            <button
              onClick={handleCopyDailyPiketRekap}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-teal-600 hover:text-white transition"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Rekap Piket
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">Tanggal Piket</span>
            <input
              type="date"
              value={piketDate}
              onChange={(e) => setPiketDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">Hari Jadwal</span>
            <select
              value={piketDay}
              onChange={(e) => setPiketDay(e.target.value)}
              className="w-full px-3 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {activeDays.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-500">Guru Izin / Berhalangan</span>
            <select
              value={absentTeacherId}
              onChange={(e) => setAbsentTeacherId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl font-bold bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/30"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Jam yang perlu pengganti */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-500">
            Jadwal Mengajar {absentTeacher?.name || '-'} pada Hari {piketDay} ({affectedSlots.length} jam)
          </h3>
          {affectedSlots.length === 0 ? (
            <p className="text-xs text-slate-400 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
              Guru ini tidak memiliki jam mengajar terjadwal pada hari {piketDay}.
            </p>
          ) : (
            <div className="space-y-2">
              {affectedSlots.map((sl) => {
                const slotKey = `${sl.period}|${sl.className}`;
                const freeList = getFreeTeachersForPeriod(sl.period);
                return (
                  <div
                    key={slotKey}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center gap-2.5"
                  >
                    <div className="min-w-[160px]">
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-teal-500/15 text-teal-600 dark:text-teal-300">
                        Jam {sl.period} • Kelas {sl.className}
                      </span>
                      <p className="text-[10px] text-slate-500 mt-0.5">{periodTimes[sl.period] || ''}</p>
                    </div>
                    {!isPublicMode && (
                      <div className="flex-1 flex flex-wrap gap-2 items-center">
                        <select
                          value={selectedSubs[slotKey] || ''}
                          onChange={(e) =>
                            setSelectedSubs((p) => ({ ...p, [slotKey]: e.target.value }))
                          }
                          className="flex-1 min-w-[180px] px-2.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        >
                          <option value="">-- Pilih Guru Pengganti Kosong ({freeList.length}) --</option>
                          {freeList.map((ft) => (
                            <option key={ft.id} value={ft.id}>
                              {ft.name} ({ft.code})
                            </option>
                          ))}
                        </select>
                        <input
                          value={notesMap[slotKey] || ''}
                          onChange={(e) =>
                            setNotesMap((p) => ({ ...p, [slotKey]: e.target.value }))
                          }
                          placeholder="Catatan / tugas kelas (opsional)..."
                          className="flex-1 min-w-[160px] px-2.5 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                        />
                        <button
                          onClick={() => handleAssignInval(sl)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                        >
                          Catat Inval
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Log Piket & Inval */}
      <div className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
        <h3 className="font-bold text-sm flex items-center gap-2">
          <ClipboardList className={`w-4 h-4 ${accent.text}`} /> Log Penugasan Piket & Inval ({invalLogs.length})
        </h3>
        {invalLogs.length === 0 ? (
          <p className="text-xs text-slate-400">Belum ada catatan guru pengganti (inval).</p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {invalLogs.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-bold">
                    {item.date} ({item.day}) • Jam {item.period} • Kelas {item.className}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {item.absentName} → digantikan <b className="text-teal-500">{item.subName}</b>
                    {item.subWa ? ` (${formatWaDisplay(item.subWa)})` : ''}
                  </p>
                  <p className="text-[10px] text-slate-500 italic">Catatan: {item.note}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleSendInvalWA(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Kirim WA Tugas
                  </button>
                  {!isPublicMode && (
                    <button
                      onClick={() => setInvalLogs((prev) => prev.filter((x) => x.id !== item.id))}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15"
                      title="Hapus log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
