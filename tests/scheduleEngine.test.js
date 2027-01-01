import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateAntiBentrokSchedule,
  detectScheduleConflicts,
  evaluateDragSwapStatus,
  hasBreakBetween,
} from '../src/utils/scheduleEngine.js';
import { getNextAcademicPeriod, sortPeriodKeys } from '../src/utils/scheduleHelpers.js';

test('hasBreakBetween detects istirahat break inside consecutive block', () => {
  const breaks = { 3: 'Istirahat 1', 6: 'Istirahat 2' };
  assert.equal(hasBreakBetween(1, 2, breaks), false);
  assert.equal(hasBreakBetween(1, 3, breaks), false);
  assert.equal(hasBreakBetween(3, 4, breaks), true);
  assert.equal(hasBreakBetween(5, 7, breaks), true);
  assert.equal(hasBreakBetween(7, 8, breaks), false);
});

test('generateAntiBentrokSchedule menghasilkan 0 bentrok guru dan ruangan khusus', () => {
  const classes = ['VII-A', 'VII-B', 'VII-C'];
  const teachers = [
    {
      id: 't1',
      name: 'Pak Budi',
      subject: 'Matematika',
      code: 'MTK1',
      maxJp: 18,
      maxPerDay: 2,
      room: 'Reguler',
      assignedClasses: classes,
      unavailableDays: [],
      preferredTime: 'pagi',
      blockSize: 1,
    },
    {
      id: 't2',
      name: 'Bu Sari',
      subject: 'IPA',
      code: 'IPA1',
      maxJp: 18,
      maxPerDay: 2,
      room: 'Lab IPA',
      assignedClasses: classes,
      unavailableDays: ['Rabu'],
      preferredTime: 'bebas',
      blockSize: 2,
    },
    {
      id: 't3',
      name: 'Pak Andi',
      subject: 'PJOK',
      code: 'PJK1',
      maxJp: 18,
      maxPerDay: 2,
      room: 'Lapangan PJOK',
      assignedClasses: classes,
      unavailableDays: [],
      preferredTime: 'pagi',
      blockSize: 2,
    },
  ];

  const breakAfter = { 3: 'Istirahat 1', 6: 'Istirahat 2' };
  const result = generateAntiBentrokSchedule({
    schedules: [],
    classes,
    teachers,
    activeDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    periods: [1, 2, 3, 4, 5, 6, 7, 8],
    fridayMaxPeriod: 6,
    lockUpacara: true,
    lockPramuka: true,
    breakAfter,
  });

  assert.equal(result.conflicts.teacherConflicts, 0, 'Harus 0 bentrok guru');
  assert.equal(result.conflicts.roomConflicts, 0, 'Harus 0 bentrok ruangan khusus');
  assert.ok(result.placedCount > 0, 'Harus menempatkan slot jadwal');

  // Pastikan Bu Sari tidak mengajar hari Rabu (unavailableDays)
  const sariRabu = result.nextSchedules.filter((s) => s.teacherId === 't2' && s.day === 'Rabu');
  assert.equal(sariRabu.length, 0);

  // Pastikan tidak ada pelajaran di hari Jumat melebihi fridayMaxPeriod (6)
  const jumatOverflow = result.nextSchedules.filter((s) => s.day === 'Jumat' && s.period > 6);
  assert.equal(jumatOverflow.length, 0);

  // Pastikan Upacara Bendera Senin Jam 1 terkunci untuk semua kelas
  classes.forEach((cls) => {
    const upc = result.nextSchedules.find((s) => s.day === 'Senin' && s.period === 1 && s.className === cls);
    assert.ok(upc && upc.isFixedEvent && upc.eventCode === 'UPC');
  });

  // Pastikan blok 2 JP Bu Sari (Lab IPA) berada di rentang yang tidak terpotong istirahat
  const sariSlots = result.nextSchedules.filter((s) => s.teacherId === 't2' && s.className === 'VII-A');
  assert.ok(sariSlots.length >= 2, 'Bu Sari harus punya blok 2 JP di VII-A');
  const byDay = {};
  sariSlots.forEach((sl) => {
    byDay[sl.day] = [...(byDay[sl.day] || []), sl.period].sort((a, b) => a - b);
  });
  const hasValidBlock = Object.values(byDay).some((arr) => {
    for (let i = 0; i < arr.length - 1; i += 1) {
      if (arr[i + 1] === arr[i] + 1 && !hasBreakBetween(arr[i], arr[i + 1], breakAfter)) {
        return true;
      }
    }
    return false;
  });
  assert.equal(hasValidBlock, true, 'Blok 2 JP Lab IPA tidak boleh terpotong istirahat');
});

test('generateAntiBentrokSchedule memprioritaskan preferredTime pagi dan siang', () => {
  const classes = ['VII-A'];
  const teachers = [
    { id: 'pagi', name: 'Guru Pagi', maxJp: 2, maxPerDay: 2, assignedClasses: classes, preferredTime: 'pagi', blockSize: 1 },
    { id: 'siang', name: 'Guru Siang', maxJp: 2, maxPerDay: 2, assignedClasses: classes, preferredTime: 'siang', blockSize: 1 },
  ];
  const { nextSchedules } = generateAntiBentrokSchedule({
    schedules: [],
    classes,
    teachers,
    activeDays: ['Senin'],
    periods: [1, 2, 3, 4, 5, 6, 7, 8],
    fridayMaxPeriod: 6,
    lockUpacara: false,
    lockPramuka: false,
    breakAfter: {},
  });

  const pagiSlots = nextSchedules.filter((s) => s.teacherId === 'pagi').map((s) => s.period);
  const siangSlots = nextSchedules.filter((s) => s.teacherId === 'siang').map((s) => s.period);
  assert.ok(pagiSlots.every((p) => p <= 4), `Guru pagi harus dapat jam 1-4, dapat: ${pagiSlots}`);
  assert.ok(siangSlots.every((p) => p >= 5), `Guru siang harus dapat jam 5-8, dapat: ${siangSlots}`);
});

test('evaluateDragSwapStatus mendeteksi aman, bentrok, dan jam terblokir Jumat', () => {
  const teachers = [
    { id: 't1', name: 'Guru A', room: 'Lab IPA' },
    { id: 't2', name: 'Guru B', room: 'Reguler' },
  ];
  const schedules = [
    { day: 'Senin', period: 1, className: 'VII-A', teacherId: 't1', locked: false },
    { day: 'Senin', period: 2, className: 'VII-B', teacherId: 't1', locked: false },
    { day: 'Senin', period: 3, className: 'VII-A', teacherId: 't2', locked: false },
  ];

  // Memindah t1 dari Senin 1 ke Senin 2 saat t1 sudah mengajar VII-B -> conflict
  assert.equal(
    evaluateDragSwapStatus({
      draggedSlot: { day: 'Senin', period: 1, className: 'VII-A' },
      targetDay: 'Senin',
      targetPeriod: 2,
      targetClass: 'VII-A',
      schedules,
      teachers,
      fridayMaxPeriod: 6,
    }),
    'conflict'
  );

  // Menukar t1 (Senin 1) dengan t2 (Senin 3) -> safe
  assert.equal(
    evaluateDragSwapStatus({
      draggedSlot: { day: 'Senin', period: 1, className: 'VII-A' },
      targetDay: 'Senin',
      targetPeriod: 3,
      targetClass: 'VII-A',
      schedules,
      teachers,
      fridayMaxPeriod: 6,
    }),
    'safe'
  );

  // Menaruh di Jumat Jam 7 saat batas Jumat 6 -> blocked
  assert.equal(
    evaluateDragSwapStatus({
      draggedSlot: { day: 'Senin', period: 1, className: 'VII-A' },
      targetDay: 'Jumat',
      targetPeriod: 7,
      targetClass: 'VII-A',
      schedules,
      teachers,
      fridayMaxPeriod: 6,
    }),
    'blocked'
  );
});

test('getNextAcademicPeriod dan sortPeriodKeys mendukung lintas semester & tahun pelajaran', () => {
  assert.deepEqual(getNextAcademicPeriod('2026/2027', 'Ganjil'), {
    schoolYear: '2026/2027',
    semester: 'Genap',
  });
  assert.deepEqual(getNextAcademicPeriod('2026/2027', 'Genap'), {
    schoolYear: '2027/2028',
    semester: 'Ganjil',
  });
  assert.deepEqual(
    sortPeriodKeys(['2025/2026|Genap', '2027/2028|Ganjil', '2026/2027|Ganjil', '2026/2027|Genap']),
    ['2027/2028|Ganjil', '2026/2027|Genap', '2026/2027|Ganjil', '2025/2026|Genap']
  );
});

test('detectScheduleConflicts menghitung bentrok guru & ruangan dengan akurat', () => {
  const teachers = [
    { id: 't1', room: 'Lab TIK' },
    { id: 't2', room: 'Lab TIK' },
  ];
  const schedules = [
    { day: 'Selasa', period: 2, className: 'VII-A', teacherId: 't1' },
    { day: 'Selasa', period: 2, className: 'VII-B', teacherId: 't2' }, // bentrok ruangan
    { day: 'Selasa', period: 2, className: 'VII-C', teacherId: 't1' }, // bentrok guru + ruangan
  ];
  const res = detectScheduleConflicts(schedules, teachers);
  assert.equal(res.teacherConflicts, 1);
  assert.equal(res.roomConflicts, 2);
  assert.equal(res.totalConflicts, 3);
});
