import { PERIODS, isSpecialRoom } from './scheduleHelpers.js';

const DAY_TO_OFFSET = {
  Senin: 0,
  Selasa: 1,
  Rabu: 2,
  Kamis: 3,
  Jumat: 4,
  Sabtu: 5,
};

function formatIcsDateTime(dateObj, hhmm) {
  const [hh, mm] = String(hhmm || '07:00').split(':').map((n) => String(Number(n) || 0).padStart(2, '0'));
  const yyyy = dateObj.getFullYear();
  const mon = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}${mon}${dd}T${hh}${mm}00`;
}

function getNextMonday() {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 1 : day === 1 ? 0 : 8 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Mengekspor jadwal mengajar pribadi guru ke file .ics (Google Calendar / Apple Calendar).
 */
export function exportTeacherScheduleToIcs({
  teacher,
  school,
  schoolYear,
  semester,
  activeDays,
  schedules,
  periodTimes,
}) {
  if (!teacher) return false;
  const monday = getNextMonday();
  const events = [];

  activeDays.forEach((day) => {
    const offset = DAY_TO_OFFSET[day] ?? 0;
    const baseDate = new Date(monday);
    baseDate.setDate(monday.getDate() + offset);

    PERIODS.forEach((period) => {
      const sl = schedules.find(
        (s) => s.day === day && s.period === period && s.teacherId === teacher.id && !s.isFixedEvent
      );
      if (!sl) return;
      const range = String(periodTimes[period] || '07:00 - 07:40');
      const match = range.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
      const startStr = match ? match[1] : '07:00';
      const endStr = match ? match[2] : '07:40';

      const dtStart = formatIcsDateTime(baseDate, startStr);
      const dtEnd = formatIcsDateTime(baseDate, endStr);
      const roomInfo = isSpecialRoom(teacher.room) ? `${sl.className} (${teacher.room})` : `Kelas ${sl.className}`;
      const uid = `jadwalpro-${teacher.id}-${day}-${period}-${Date.now()}@jadwalpro`;

      events.push(
        [
          'BEGIN:VEVENT',
          `UID:${uid}`,
          `DTSTAMP:${formatIcsDateTime(new Date(), '00:00')}Z`,
          `DTSTART:${dtStart}`,
          `DTEND:${dtEnd}`,
          'RRULE:FREQ=WEEKLY;COUNT=18',
          `SUMMARY:${teacher.subject} - ${sl.className} (Jam ${period})`,
          `LOCATION:${roomInfo} - ${school.name}`,
          `DESCRIPTION:Jadwal Mengajar ${teacher.name} (${schoolYear} ${semester})`,
          'BEGIN:VALARM',
          'TRIGGER:-PT15M',
          'ACTION:DISPLAY',
          `DESCRIPTION:Pengingat Mengajar ${teacher.subject} di ${sl.className}`,
          'END:VALARM',
          'END:VEVENT',
        ].join('\r\n')
      );
    });
  });

  if (events.length === 0) return false;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JadwalPro Anti-Bentrok//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const safeCode = (teacher.code || teacher.name || 'guru').replace(/[^\w-]+/g, '-');
  a.download = `Jadwal-${safeCode}-${semester}.ics`;
  a.click();
  return true;
}
