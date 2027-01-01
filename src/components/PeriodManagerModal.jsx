import React, { useState } from 'react';
import {
  CalendarRange,
  CheckCircle2,
  Copy,
  Plus,
  Sparkles,
  Trash2,
  X,
  ArrowRight,
} from 'lucide-react';
import { getNextAcademicPeriod, sortPeriodKeys } from '../utils/scheduleHelpers.js';

export default function PeriodManagerModal({
  open,
  onClose,
  schoolYear,
  semester,
  schoolYears,
  onAddSchoolYear,
  schedulesByPeriod,
  teachersByPeriod,
  classesByPeriod,
  examByPeriod,
  onSwitchPeriod,
  onClonePeriodData,
  onDeletePeriodArchive,
  isPublicMode,
  accent,
}) {
  const [newYearInput, setNewYearInput] = useState('');
  const [cloneOption, setCloneOption] = useState('carry_master');
  if (!open) return null;

  const activeKey = `${schoolYear}|${semester}`;
  const nextPeriod = getNextAcademicPeriod(schoolYear, semester);

  const allKeysSet = new Set([
    activeKey,
    ...Object.keys(schedulesByPeriod || {}),
    ...Object.keys(teachersByPeriod || {}),
    ...Object.keys(classesByPeriod || {}),
    ...Object.keys(examByPeriod || {}),
  ]);
  const allPeriodKeys = sortPeriodKeys([...allKeysSet]);

  const handleAddYear = (e) => {
    e.preventDefault();
    const clean = newYearInput.trim();
    if (!clean) return;
    onAddSchoolYear(clean);
    setNewYearInput('');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${accent.grad} flex items-center justify-center text-white`}
            >
              <CalendarRange className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-sm">Manajer Lintas Semester & Tahun Pelajaran</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Setiap periode menyimpan Jadwal, Master Guru, Rombel, Ujian, & Piket secara terpisah tanpa menimpa arsip lama.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Pemilih Periode Cepat */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold">Periode Aktif Sekarang:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-black border ${accent.pill}`}>
                {schoolYear} • Semester {semester}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Tahun Pelajaran</label>
                <select
                  value={schoolYear}
                  onChange={(e) => onSwitchPeriod(e.target.value, semester, 'carry_master')}
                  className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  {schoolYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-500">Semester</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['Ganjil', 'Genap'].map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => onSwitchPeriod(schoolYear, sem, 'carry_master')}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        semester === sem
                          ? `${accent.btn} text-white border-transparent`
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                      }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {!isPublicMode && (
              <form onSubmit={handleAddYear} className="flex flex-wrap gap-2 pt-1">
                <input
                  type="text"
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(e.target.value)}
                  placeholder="Tambah tahun pelajaran lain (mis. 2029/2030)"
                  className="flex-1 min-w-[200px] px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah & Aktifkan
                </button>
              </form>
            )}
          </div>

          {/* 1-Klik Naik / Lanjut Periode Berikutnya */}
          {!isPublicMode && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-500" /> Transisi ke Periode Berikutnya:{' '}
                    <span className="text-teal-600 dark:text-teal-300">
                      {nextPeriod.schoolYear} ({nextPeriod.semester})
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Arsip periode <b>{schoolYear} ({semester})</b> tetap aman tersimpan.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={cloneOption}
                  onChange={(e) => setCloneOption(e.target.value)}
                  className="flex-1 min-w-[220px] px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <option value="carry_master">
                    Bawa Master Guru & Rombel (Jadwal Mulai Kosong)
                  </option>
                  <option value="clone_all">
                    Duplikasi Penuh (Guru, Rombel & Jadwal Saat Ini)
                  </option>
                  <option value="fresh">Mulai Periode Baru Bersih</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchPeriod(nextPeriod.schoolYear, nextPeriod.semester, cloneOption);
                    onClose();
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white ${accent.btn}`}
                >
                  Buka {nextPeriod.schoolYear} ({nextPeriod.semester}) <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Arsip Semua Periode */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider">
              Arsip Semua Periode Tersimpan ({allPeriodKeys.length})
            </h4>
            <div className="space-y-2">
              {allPeriodKeys.map((pk) => {
                const [yr, sem] = pk.split('|');
                const isCurrent = pk === activeKey;
                const slotCount = Array.isArray(schedulesByPeriod[pk]) ? schedulesByPeriod[pk].length : 0;
                const tCount = Array.isArray(teachersByPeriod[pk]) ? teachersByPeriod[pk].length : null;
                const cCount = Array.isArray(classesByPeriod[pk]) ? classesByPeriod[pk].length : null;
                return (
                  <div
                    key={pk}
                    className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2 ${
                      isCurrent
                        ? 'bg-teal-500/10 border-teal-500/40'
                        : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs">
                          {yr} • Semester {sem}
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-600 text-white">
                            <CheckCircle2 className="w-3 h-3" /> Aktif
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {slotCount} slot jadwal • {tCount !== null ? `${tCount} guru` : 'Master global'} •{' '}
                        {cCount !== null ? `${cCount} kelas` : 'Rombel global'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => {
                            onSwitchPeriod(yr, sem, 'carry_master');
                            onClose();
                          }}
                          className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                          Buka Periode
                        </button>
                      )}
                      {!isCurrent && !isPublicMode && (slotCount > 0 || tCount !== null) && (
                        <button
                          type="button"
                          onClick={() => onClonePeriodData(pk)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-600 hover:text-white transition"
                        >
                          <Copy className="w-3 h-3" /> Salin ke Aktif
                        </button>
                      )}
                      {!isCurrent && !isPublicMode && (
                        <button
                          type="button"
                          onClick={() => onDeletePeriodArchive(pk)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10"
                          title="Hapus Arsip Periode Ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
