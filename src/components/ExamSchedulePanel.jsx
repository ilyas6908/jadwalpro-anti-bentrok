import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Wand2,
  Printer,
  RotateCcw,
  Plus,
  Trash2,
  MessageCircle,
} from 'lucide-react';
import { formatWaDisplay, normalizeWa } from '../utils/scheduleHelpers.js';

export default function ExamSchedulePanel({
  school,
  classes,
  teachers,
  examConfig,
  setExamConfig,
  examAssignments,
  setExamAssignments,
  isPublicMode,
  accent,
  renderLetterhead,
  renderSignatureBlock,
  showToast,
}) {
  const [newDayDate, setNewDayDate] = useState('Senin, 7 Des 2026');
  const [newS1, setNewS1] = useState('Bahasa Indonesia');
  const [newS2, setNewS2] = useState('Matematika');

  const proctorLoadMap = useMemo(() => {
    const map = {};
    Object.values(examAssignments).forEach((tId) => {
      if (tId) map[tId] = (map[tId] || 0) + 1;
    });
    return map;
  }, [examAssignments]);

  const handleAddExamDay = (e) => {
    e.preventDefault();
    if (isPublicMode || !newDayDate.trim()) return;
    const id = `ex_${Date.now()}`;
    setExamConfig((prev) => ({
      ...prev,
      days: [
        ...prev.days,
        {
          id,
          label: newDayDate.trim(),
          sessions: [
            { num: 1, time: '07:30 - 09:00', subject: newS1.trim() || 'Mapel 1' },
            { num: 2, time: '09:30 - 11:00', subject: newS2.trim() || 'Mapel 2' },
          ],
        },
      ],
    }));
    showToast(`Hari ujian "${newDayDate.trim()}" ditambahkan.`, 'success');
  };

  const handleDeleteExamDay = (dayId) => {
    if (isPublicMode) return;
    setExamConfig((prev) => ({
      ...prev,
      days: prev.days.filter((d) => d.id !== dayId),
    }));
  };

  const handleAutoAssignProctors = () => {
    if (isPublicMode) return;
    if (teachers.length === 0) {
      return showToast('Tambahkan data guru terlebih dahulu.', 'error');
    }
    const next = {};
    const loadCount = {};

    examConfig.days.forEach((day) => {
      day.sessions.forEach((sess) => {
        const usedThisSession = new Set();
        classes.forEach((cls) => {
          const key = `${day.id}|${sess.num}|${cls}`;
          const candidates = teachers
            .filter((t) => !usedThisSession.has(t.id))
            .sort((a, b) => (loadCount[a.id] || 0) - (loadCount[b.id] || 0));
          if (candidates.length > 0) {
            const pick = candidates[0];
            next[key] = pick.id;
            usedThisSession.add(pick.id);
            loadCount[pick.id] = (loadCount[pick.id] || 0) + 1;
          }
        });
      });
    });

    setExamAssignments(next);
    showToast('Rotasi pengawas ruang ujian anti-bentrok berhasil disusun!', 'success');
  };

  const handleSendProctorWA = (teacher) => {
    if (!teacher) return;
    const lines = [
      `*JADWAL PENGAWAS ${examConfig.title.toUpperCase()}*`,
      `${school.name}`,
      `Pengawas: *${teacher.name}* (${teacher.code})`,
      '',
    ];
    let count = 0;
    examConfig.days.forEach((day) => {
      day.sessions.forEach((sess) => {
        classes.forEach((cls) => {
          const key = `${day.id}|${sess.num}|${cls}`;
          if (examAssignments[key] === teacher.id) {
            count += 1;
            lines.push(`• ${day.label} | Sesi ${sess.num} (${sess.time}) — *${sess.subject}* di Ruang *${cls}*`);
          }
        });
      });
    });
    if (count === 0) lines.push('_Belum ada tugas mengawas terjadwal._');
    else lines.push('', `*Total Mengawas: ${count} Sesi*`);

    const wa = normalizeWa(teacher.wa);
    const url = wa
      ? `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`
      : `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4">
      <div className="no-print rounded-2xl p-4 md:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-black text-base flex items-center gap-2">
              <ClipboardCheck className={`w-5 h-5 ${accent.text}`} />
              Jadwal Ujian & Rotasi Pengawas Anti-Bentrok
            </h2>
            <p className="text-xs text-slate-500">
              Susun jadwal PTS / PAS / ASAS dan rotasi pengawas ruang otomatis tanpa bentrok antar ruang.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!isPublicMode && (
              <>
                <button
                  onClick={handleAutoAssignProctors}
                  data-tip-title="Rotasi Pengawas Otomatis"
                  data-tip-cat="Ujian"
                  data-tip-desc="Membagi pengawas ujian ke seluruh ruang secara merata dan anti-bentrok."
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                >
                  <Wand2 className="w-3.5 h-3.5" /> Acak Pengawas Anti-Bentrok
                </button>
                <button
                  onClick={() => {
                    setExamAssignments({});
                    showToast('Penugasan pengawas dikosongkan.', 'info');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Jadwal Ujian
            </button>
          </div>
        </div>

        {!isPublicMode && (
          <div className="grid md:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-slate-500">Nama Kegiatan Ujian</span>
              <input
                value={examConfig.title}
                onChange={(e) => setExamConfig((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
              />
            </label>
            <form onSubmit={handleAddExamDay} className="space-y-1 text-xs">
              <span className="font-semibold text-slate-500">Tambah Hari & Mapel Ujian</span>
              <div className="flex flex-wrap gap-1.5">
                <input
                  value={newDayDate}
                  onChange={(e) => setNewDayDate(e.target.value)}
                  placeholder="Hari, Tanggal"
                  className="flex-1 min-w-[120px] px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <input
                  value={newS1}
                  onChange={(e) => setNewS1(e.target.value)}
                  placeholder="Mapel Sesi 1"
                  className="w-28 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <input
                  value={newS2}
                  onChange={(e) => setNewS2(e.target.value)}
                  placeholder="Mapel Sesi 2"
                  className="w-28 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
                <button type="submit" className={`px-3 py-2 rounded-xl text-white font-bold ${accent.btn}`}>
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Tabel Matriks Pengawas Ujian */}
      <div className="overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="hidden print:block">
          {renderLetterhead(`JADWAL PENGAWAS ${examConfig.title.toUpperCase()}`)}
        </div>

        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800">
              <th className="p-2 border border-slate-200 dark:border-slate-700 text-left min-w-[140px]">Hari / Sesi</th>
              {classes.map((cls) => (
                <th key={cls} className="p-2 border border-slate-200 dark:border-slate-700 min-w-[82px]">
                  R. {cls}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {examConfig.days.map((day) =>
              day.sessions.map((sess, sIdx) => (
                <tr key={`${day.id}-${sess.num}`}>
                  <td className="p-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold">{day.label}</span>
                      {!isPublicMode && sIdx === 0 && (
                        <button
                          onClick={() => handleDeleteExamDay(day.id)}
                          className="no-print text-rose-500 hover:text-rose-600"
                          title="Hapus hari ujian"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="text-[10px] text-teal-600 dark:text-teal-300 font-bold">
                      Sesi {sess.num}: {sess.subject}
                    </div>
                    <div className="text-[9px] text-slate-500">{sess.time}</div>
                  </td>
                  {classes.map((cls) => {
                    const key = `${day.id}|${sess.num}|${cls}`;
                    const assignedId = examAssignments[key] || '';
                    const tc = teachers.find((t) => t.id === assignedId);
                    return (
                      <td key={cls} className="p-1.5 border border-slate-200 dark:border-slate-700 text-center">
                        {isPublicMode ? (
                          <span className="font-bold">{tc ? tc.code : '-'}</span>
                        ) : (
                          <select
                            value={assignedId}
                            onChange={(e) =>
                              setExamAssignments((prev) => ({ ...prev, [key]: e.target.value }))
                            }
                            className="w-full px-1 py-1 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          >
                            <option value="">-</option>
                            {teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.code} ({t.name.split(',')[0]})
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="hidden print:block">{renderSignatureBlock()}</div>
      </div>

      {/* Ringkasan Beban Mengawas & Kirim WA Pengawas */}
      <div className="no-print rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
        <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
          Distribusi Tugas Mengawas & Kirim WhatsApp Pengawas
        </h3>
        <div className="flex flex-wrap gap-2">
          {teachers.map((t) => (
            <button
              key={t.id}
              onClick={() => handleSendProctorWA(t)}
              data-tip-title={`Kirim Jadwal Mengawas ke ${t.name}`}
              data-tip-cat="WA Pengawas"
              data-tip-desc={`WA: ${formatWaDisplay(t.wa) || 'Belum diisi'} • Total ${proctorLoadMap[t.id] || 0} sesi.`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t.name}</span>
              <span className="px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-600 dark:text-teal-300 text-[10px] font-black">
                {proctorLoadMap[t.id] || 0} sesi
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
