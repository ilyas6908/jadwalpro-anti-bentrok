import * as XLSX from 'xlsx';
import { PERIODS, formatWaDisplay } from './scheduleHelpers.js';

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
    [`Kepala Sekolah: ${school.principal} | NIP: ${school.npsn ? `NPSN ${school.npsn}` : school.nip}`],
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
