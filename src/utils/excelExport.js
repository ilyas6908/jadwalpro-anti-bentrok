import * as XLSX from 'xlsx';
import { PERIODS, formatWaDisplay, getInitials } from './scheduleHelpers.js';

/**
 * Ekspor Jadwal Lengkap ke file Excel (.xlsx) 3 Sheet:
 * 1. Jadwal Per Kelas
 * 2. Matriks Induk Sekolah
 * 3. Rekap Beban JP Guru
 */
export function exportScheduleToExcel({
  school,
  schoolYear,
  semester,
  activeDays,
  classes,
  teachers,
  schedules,
  periodTimes,
  teacherJpMap,
}) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Jadwal Per Kelas
  const rowsClass = [
    [`JADWAL PELAJARAN ${school.name.toUpperCase()} — ${schoolYear} (${semester})`],
    [`Kepala Sekolah: ${school.principal} | NPSN: ${school.npsn || '-'}`],
    [],
    ['Kelas', 'Hari', 'Jam Ke', 'Waktu', 'Mata Pelajaran / Kegiatan', 'Guru', 'Kode', 'Ruangan', 'Status'],
  ];

  classes.forEach((cls) => {
    activeDays.forEach((day) => {
      PERIODS.forEach((period) => {
        const sl = schedules.find(
          (s) => s.day === day && s.period === period && s.className === cls
        );
        if (!sl) return;
        const tc = !sl.isFixedEvent ? teachers.find((t) => t.id === sl.teacherId) : null;
        rowsClass.push([
          cls,
          day,
          period,
          periodTimes[period] || '',
          sl.isFixedEvent ? sl.eventLabel : tc?.subject || '-',
          sl.isFixedEvent ? 'Kegiatan Sekolah' : tc?.name || '-',
          sl.isFixedEvent ? sl.eventCode || 'KGT' : tc?.code || '-',
          sl.isFixedEvent ? 'Lapangan / Aula' : tc?.room || 'Reguler',
          sl.locked ? 'Terkunci' : 'Otomatis',
        ]);
      });
    });
  });

  const wsClass = XLSX.utils.aoa_to_sheet(rowsClass);
  wsClass['!cols'] = [
    { wch: 10 },
    { wch: 10 },
    { wch: 8 },
    { wch: 15 },
    { wch: 24 },
    { wch: 24 },
    { wch: 10 },
    { wch: 16 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, wsClass, 'Jadwal Per Kelas');

  // Sheet 2: Matriks Induk
  const matrixHeader = ['Hari', 'Jam', 'Waktu', ...classes];
  const rowsMatrix = [
    [`MATRIKS INDUK JADWAL ${school.name.toUpperCase()} (${schoolYear} - ${semester})`],
    [],
    matrixHeader,
  ];
  activeDays.forEach((day) => {
    PERIODS.forEach((period) => {
      const row = [day, `Jam ${period}`, periodTimes[period] || ''];
      classes.forEach((cls) => {
        const sl = schedules.find(
          (s) => s.day === day && s.period === period && s.className === cls
        );
        if (!sl) {
          row.push('-');
        } else if (sl.isFixedEvent) {
          row.push(sl.eventCode || sl.eventLabel);
        } else {
          const tc = teachers.find((t) => t.id === sl.teacherId);
          row.push(tc ? `${tc.code}${tc.room && tc.room !== 'Reguler' ? ` (${tc.room})` : ''}` : '-');
        }
      });
      rowsMatrix.push(row);
    });
  });

  const wsMatrix = XLSX.utils.aoa_to_sheet(rowsMatrix);
  XLSX.utils.book_append_sheet(wb, wsMatrix, 'Matriks Induk');

  // Sheet 3: Rekap JP Guru
  const rowsRekap = [
    [`REKAP BEBAN MENGAJAR GURU — ${school.name.toUpperCase()}`],
    [],
    ['Nama Guru', 'Mata Pelajaran', 'Kode', 'Ruangan Khusus', 'Maks JP/Hari', 'No. WhatsApp', 'Target JP', 'JP Terjadwal', 'Selisih'],
  ];
  teachers.forEach((t) => {
    const actual = teacherJpMap[t.id] || 0;
    const target = Number(t.maxJp) || 24;
    rowsRekap.push([
      t.name,
      t.subject,
      t.code,
      t.room || 'Reguler',
      Number(t.maxPerDay) || 2,
      formatWaDisplay(t.wa) || '-',
      target,
      actual,
      actual - target,
    ]);
  });

  const wsRekap = XLSX.utils.aoa_to_sheet(rowsRekap);
  wsRekap['!cols'] = [
    { wch: 26 },
    { wch: 20 },
    { wch: 10 },
    { wch: 16 },
    { wch: 12 },
    { wch: 16 },
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, wsRekap, 'Rekap JP Guru');

  const safeYear = String(schoolYear || '2026').replace(/[^\w-]+/g, '-');
  XLSX.writeFile(wb, `JadwalPro-${safeYear}-${semester}.xlsx`);
}

/**
 * Unduh Template Excel (.xlsx) untuk impor data guru Dapodik / Kurikulum.
 */
export function downloadExcelTeacherTemplate() {
  const wb = XLSX.utils.book_new();
  const rows = [
    ['Nama', 'Mapel', 'Kode', 'WA', 'TargetJP', 'MaksPerHari', 'Ruangan', 'Kelas'],
    ['Contoh Guru, S.Pd.', 'IPA', 'IPA1', '+6281234567890', 24, 2, 'Lab IPA', 'VII-A|VII-B|VII-C'],
    ['Contoh Guru 2, S.Kom.', 'Informatika', 'INF2', '+6281298765432', 20, 2, 'Lab TIK', 'VIII-A|VIII-B'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    { wch: 10 },
    { wch: 12 },
    { wch: 14 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Data Guru');
  XLSX.writeFile(wb, 'Template-Guru-JadwalPro.xlsx');
}

/**
 * Impor data guru langsung dari file Excel (.xlsx / .xls).
 */
export async function parseTeachersFromExcel(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return [];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });

  const pickField = (row, candidates) => {
    const keys = Object.keys(row);
    for (const cand of candidates) {
      const found = keys.find((k) => k.trim().toLowerCase() === cand.toLowerCase());
      if (found !== undefined && String(row[found]).trim() !== '') {
        return String(row[found]).trim();
      }
    }
    return '';
  };

  const imported = [];
  rows.forEach((row, idx) => {
    const name = pickField(row, ['Nama', 'Nama Guru', 'Nama Lengkap', 'PTK']);
    if (!name) return;
    const subject = pickField(row, ['Mapel', 'Mata Pelajaran', 'Bidang Studi']) || 'Umum';
    const code = pickField(row, ['Kode', 'Kode Guru', 'Inisial']) || getInitials(name);
    const waRaw = pickField(row, ['WA', 'No WA', 'No. WA', 'WhatsApp', 'HP', 'Telepon']);
    const maxJpRaw = pickField(row, ['TargetJP', 'Target JP', 'JP', 'MaxJP']);
    const maxDayRaw = pickField(row, ['MaksPerHari', 'Maks Per Hari', 'MaxPerDay']);
    const room = pickField(row, ['Ruangan', 'Ruang', 'Ruangan Khusus']) || 'Reguler';
    const clsRaw = pickField(row, ['Kelas', 'Rombel', 'Kelas Diampu']);

    imported.push({
      id: `t_xlsx_${Date.now()}_${idx}`,
      name,
      subject,
      code: code.toUpperCase(),
      wa: waRaw ? formatWaDisplay(waRaw) : '',
      maxJp: Math.max(1, Number(maxJpRaw) || 24),
      maxPerDay: Math.max(1, Math.min(8, Number(maxDayRaw) || 2)),
      room,
      assignedClasses: clsRaw
        ? clsRaw
            .split(/[|,;]+/)
            .map((c) => c.trim().toUpperCase())
            .filter(Boolean)
        : [],
      unavailableDays: [],
    });
  });

  return imported;
}

/**
 * Ekspor Laporan Kelebihan JP Guru & Log Piket/Inval ke Excel (.xlsx).
 */
export function exportMonthlyReportToExcel({
  school,
  schoolYear,
  semester,
  teachers,
  teacherJpMap,
  invalLogs,
}) {
  const wb = XLSX.utils.book_new();

  const rowsJp = [
    [`REKAP KELEBIHAN & BEBAN JP GURU — ${school.name.toUpperCase()}`],
    [`Periode: ${schoolYear} (${semester})`],
    [],
    ['Nama Guru', 'Mapel', 'Kode', 'Target JP', 'JP Terjadwal', 'Kelebihan JP', 'Kekurangan JP', 'Status'],
  ];

  teachers.forEach((t) => {
    const actual = teacherJpMap[t.id] || 0;
    const target = Number(t.maxJp) || 24;
    const excess = Math.max(0, actual - target);
    const deficit = Math.max(0, target - actual);
    const status = excess > 0 ? 'Lebih JP' : deficit > 0 ? 'Kurang JP' : 'Terpenuhi';
    rowsJp.push([t.name, t.subject, t.code, target, actual, excess, deficit, status]);
  });

  const wsJp = XLSX.utils.aoa_to_sheet(rowsJp);
  wsJp['!cols'] = [
    { wch: 26 },
    { wch: 20 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, wsJp, 'Rekap Kelebihan JP');

  const rowsInval = [
    [`LAPORAN PIKET & GURU PENGGANTI (INVAL) — ${school.name.toUpperCase()}`],
    [],
    ['Tanggal', 'Hari', 'Jam Ke', 'Kelas', 'Guru Berhalangan', 'Guru Pengganti (Inval)', 'Catatan Tugas'],
  ];
  invalLogs.forEach((l) => {
    rowsInval.push([l.date, l.day, l.period, l.className, l.absentName, l.subName, l.note]);
  });

  const wsInval = XLSX.utils.aoa_to_sheet(rowsInval);
  wsInval['!cols'] = [
    { wch: 12 },
    { wch: 10 },
    { wch: 8 },
    { wch: 10 },
    { wch: 24 },
    { wch: 24 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, wsInval, 'Log Piket & Inval');

  const safeYear = String(schoolYear || '2026').replace(/[^\w-]+/g, '-');
  XLSX.writeFile(wb, `Laporan-Piket-KelebihanJP-${safeYear}-${semester}.xlsx`);
}
