import React, { useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Trash2, CheckCheck, Megaphone } from 'lucide-react';

const CATEGORIES = ['Agenda', 'Pengumuman', 'Rapat', 'Libur'];

export default function CalendarAgendaCard({
  calDate,
  setCalDate,
  selectedDateStr,
  setSelectedDateStr,
  agendas,
  readAgendaIds,
  onAddAgenda,
  onDeleteAgenda,
  onMarkAllRead,
  accent,
  compact = false,
  readOnly = false,
}) {
  const [agendaTitle, setAgendaTitle] = useState('');
  const [agendaNote, setAgendaNote] = useState('');
  const [agendaCat, setAgendaCat] = useState('Agenda');
  const [showAllDates, setShowAllDates] = useState(false);
  const titleInputRef = useRef(null);

  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = calDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const todayStr = new Date().toISOString().slice(0, 10);

  const unreadCount = agendas.filter((a) => !readAgendaIds.includes(a.id)).length;

  const visibleAgendas = showAllDates
    ? agendas
    : agendas.filter((a) => a.date === selectedDateStr);

  const handleDateClick = (dateStr) => {
    setSelectedDateStr(dateStr);
    setShowAllDates(false);
    if (!readOnly) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 40);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (readOnly || !agendaTitle.trim()) return;
    onAddAgenda({
      date: selectedDateStr,
      title: agendaTitle.trim(),
      note: agendaNote.trim(),
      category: agendaCat,
    });
    setAgendaTitle('');
    setAgendaNote('');
  };

  return (
    <div className="calendar-flow-frame">
      <div className="rounded-[18.5px] bg-white dark:bg-slate-900 p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className={`w-4 h-4 ${accent.text}`} />
            <h3 className="font-bold text-sm">
              Kalender 1 Bulan & Agenda / Pengumuman
            </h3>
            {unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse">
                {unreadCount} Baru
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              data-tip-title="Tandai Semua Dibaca"
              data-tip-cat="Notifikasi"
              data-tip-desc="Menandai seluruh agenda & pengumuman aktif sudah dibaca sehingga badge merah berkedip hilang."
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white transition"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Tandai Dibaca
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Grid Kalender 1 Bulan */}
          <div className="rounded-2xl p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="font-extrabold text-sm capitalize">{monthName}</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setCalDate(new Date(year, month - 1, 1))}
                  data-tip-title="Bulan Sebelumnya"
                  data-tip-cat="Kalender"
                  data-tip-desc="Mundur satu bulan pada grid kalender agenda sekolah."
                  className="p-1.5 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalDate(new Date(year, month + 1, 1))}
                  data-tip-title="Bulan Berikutnya"
                  data-tip-cat="Kalender"
                  data-tip-desc="Maju satu bulan pada grid kalender agenda sekolah."
                  className="p-1.5 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dNum = idx + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
                const hasAgenda = agendas.some((a) => a.date === dateStr);
                const isSelected = selectedDateStr === dateStr;
                const isToday = todayStr === dateStr;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => handleDateClick(dateStr)}
                    data-tip-title={`Tanggal ${dateStr}`}
                    data-tip-cat="Kalender"
                    data-tip-desc={
                      readOnly
                        ? 'Klik tanggal untuk melihat agenda & pengumuman sekolah pada hari ini.'
                        : 'Klik tanggal untuk melihat atau menambahkan agenda & pengumuman pada hari ini.'
                    }
                    className={`relative h-9 rounded-xl text-xs font-bold transition flex items-center justify-center ${
                      isSelected
                        ? `${accent.btn} text-white shadow-sm`
                        : isToday
                        ? 'ring-1 ring-sky-500 text-sky-600 dark:text-sky-300 bg-sky-500/10'
                        : 'hover:bg-slate-200/80 dark:hover:bg-slate-800'
                    }`}
                  >
                    {dNum}
                    {hasAgenda && (
                      <span
                        className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-rose-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[10px] text-slate-500 dark:text-slate-400">
              {readOnly
                ? 'Klik tanggal bertitik merah untuk membaca agenda/pengumuman lengkap.'
                : 'Klik tanggal untuk menyaring & menambah agenda/pengumuman.'}
            </p>
          </div>

          {/* Panel Tambah & Daftar Agenda/Pengumuman */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Megaphone className={`w-3.5 h-3.5 ${accent.text}`} />
                {showAllDates ? 'Semua Agenda & Pengumuman' : `Agenda Tanggal ${selectedDateStr}`}
              </span>
              <button
                type="button"
                onClick={() => setShowAllDates((v) => !v)}
                className="text-[11px] font-bold text-teal-500 hover:underline"
              >
                {showAllDates ? 'Filter Tanggal Dipilih' : `Lihat Semua (${agendas.length})`}
              </button>
            </div>

            {!readOnly && (
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAgendaCat(cat)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                        agendaCat === cat
                          ? `${accent.btn} text-white border-transparent`
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    ref={titleInputRef}
                    value={agendaTitle}
                    onChange={(e) => setAgendaTitle(e.target.value)}
                    placeholder={`Tambah ${agendaCat.toLowerCase()} untuk ${selectedDateStr}...`}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    data-tip-title="Simpan Agenda"
                    data-tip-cat="Agenda"
                    data-tip-desc="Menambahkan agenda atau pengumuman baru pada tanggal terpilih."
                    className={`px-3 py-2 rounded-xl text-xs font-bold text-white shrink-0 ${accent.btn}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {!compact && (
                  <input
                    value={agendaNote}
                    onChange={(e) => setAgendaNote(e.target.value)}
                    placeholder="Catatan / keterangan singkat (opsional)..."
                    className="w-full px-3 py-1.5 rounded-xl text-[11px] bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 outline-none"
                  />
                )}
              </form>
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
              {visibleAgendas.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700">
                  Belum ada agenda pada tanggal {selectedDateStr}.
                </p>
              ) : (
                visibleAgendas.map((a) => {
                  const isUnread = !readAgendaIds.includes(a.id);
                  return (
                    <div
                      key={a.id}
                      className={`flex items-start justify-between gap-2 p-2.5 rounded-xl text-xs border transition ${
                        isUnread
                          ? 'bg-rose-500/5 border-rose-500/30'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-teal-500/15 text-teal-600 dark:text-teal-300">
                            {a.category || 'Agenda'}
                          </span>
                          {isUnread && (
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          )}
                          <span className="text-[10px] text-slate-500">{a.date}</span>
                        </div>
                        <p className="font-bold leading-snug">{a.title}</p>
                        {a.note && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">{a.note}</p>
                        )}
                      </div>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() => onDeleteAgenda(a.id)}
                          className="p-1 text-rose-500 hover:text-rose-600 shrink-0"
                          title="Hapus agenda"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
