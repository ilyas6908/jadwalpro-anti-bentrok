import { isSpecialRoom } from './scheduleHelpers.js';

/**
 * Mengecek apakah terdapat jeda istirahat di antara periodStart dan periodEnd (inklusif).
 * Contoh: breakAfter = { 3: 'Istirahat 1' } -> rentang Jam 3..4 melewati istirahat -> true.
 */
export function hasBreakBetween(periodStart, periodEnd, breakAfter = {}) {
  for (let p = periodStart; p < periodEnd; p += 1) {
    if (breakAfter && breakAfter[p]) return true;
  }
  return false;
}

/**
 * Mendeteksi bentrok guru & bentrok ruangan khusus pada susunan jadwal.
 */
export function detectScheduleConflicts(schedules = [], teachers = []) {
  const teacherMap = new Map(teachers.map((t) => [t.id, t]));
  const seenTeacher = new Set();
  const seenRoom = new Set();
  let teacherConflicts = 0;
  let roomConflicts = 0;

  schedules.forEach((s) => {
    if (!s || !s.teacherId || s.isFixedEvent) return;
    const tk = `${s.day}|${s.period}|${s.teacherId}`;
    if (seenTeacher.has(tk)) teacherConflicts += 1;
    else seenTeacher.add(tk);

    const tc = teacherMap.get(s.teacherId);
    if (tc && isSpecialRoom(tc.room)) {
      const rk = `${s.day}|${s.period}|${tc.room.trim().toLowerCase()}`;
      if (seenRoom.has(rk)) roomConflicts += 1;
      else seenRoom.add(rk);
    }
  });

  return {
    teacherConflicts,
    roomConflicts,
    totalConflicts: teacherConflicts + roomConflicts,
  };
}

/**
 * Skor kecocokan waktu favorit guru ('pagi' = Jam 1-4, 'siang' = Jam 5-8, 'bebas' = netral).
 * Nilai lebih kecil = lebih diprioritaskan.
 */
export function getPreferredTimePenalty(teacher, period) {
  const pref = String(teacher?.preferredTime || 'bebas').toLowerCase();
  if (pref === 'pagi') return period <= 4 ? 0 : 10;
  if (pref === 'siang') return period >= 5 ? 0 : 10;
  return 2;
}

/**
 * Mengevaluasi keamanan swap/move saat drag-and-drop di tampilan Per Kelas.
 */
export function evaluateDragSwapStatus({
  draggedSlot,
  targetDay,
  targetPeriod,
  targetClass,
  schedules = [],
  teachers = [],
  fridayMaxPeriod = 6,
}) {
  if (!draggedSlot) return null;
  if (targetDay === 'Jumat' && targetPeriod > fridayMaxPeriod) return 'blocked';

  const { day: srcDay, period: srcPeriod, className: srcClass } = draggedSlot;
  if (srcDay === targetDay && srcPeriod === targetPeriod && srcClass === targetClass) {
    return 'self';
  }

  const teacherMap = new Map(teachers.map((t) => [t.id, t]));
  const srcItem = schedules.find(
    (s) => s.day === srcDay && s.period === srcPeriod && s.className === srcClass
  );
  const tgtItem = schedules.find(
    (s) => s.day === targetDay && s.period === targetPeriod && s.className === targetClass
  );

  const checkTeacherConflict = (item, d, p, cls) => {
    if (!item || item.isFixedEvent || !item.teacherId) return false;
    const tConf = schedules.some(
      (s) =>
        s.day === d &&
        s.period === p &&
        s.teacherId === item.teacherId &&
        s.className !== cls &&
        s.className !== srcClass &&
        !s.isFixedEvent
    );
    if (tConf) return true;

    const tc = teacherMap.get(item.teacherId);
    if (tc && isSpecialRoom(tc.room)) {
      const targetRoom = tc.room.trim().toLowerCase();
      const rConf = schedules.some((s) => {
        if (
          s.day !== d ||
          s.period !== p ||
          s.className === cls ||
          s.className === srcClass ||
          s.isFixedEvent
        ) {
          return false;
        }
        const other = teacherMap.get(s.teacherId);
        return (
          other &&
          isSpecialRoom(other.room) &&
          other.room.trim().toLowerCase() === targetRoom
        );
      });
      if (rConf) return true;
    }
    return false;
  };

  const srcConflict = checkTeacherConflict(srcItem, targetDay, targetPeriod, targetClass);
  const tgtConflict = checkTeacherConflict(tgtItem, srcDay, srcPeriod, srcClass);
  return srcConflict || tgtConflict ? 'conflict' : 'safe';
}

/**
 * Mesin Generator Jadwal Anti-Bentrok v3.1 (Pure Function, 100% Tanpa GAS).
 * Mendukung:
 * - Anti-Bentrok Guru & Ruangan Khusus
 * - Slot Terkunci (locked), Upacara Bendera & Pramuka
 * - Batas JP/Minggu (maxJp) & Maks JP/Hari/Kelas (maxPerDay)
 * - Blok Jam Berurutan (blockSize: 1 / 2 / 3 JP) tanpa terpotong istirahat (breakAfter)
 * - Preferensi Waktu Favorit ('pagi' / 'siang' / 'bebas')
 */
export function generateAntiBentrokSchedule({
  schedules = [],
  classes = [],
  teachers = [],
  activeDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  periods = [1, 2, 3, 4, 5, 6, 7, 8],
  fridayMaxPeriod = 6,
  lockUpacara = true,
  lockPramuka = true,
  breakAfter = {},
}) {
  const teacherMap = new Map(teachers.map((t) => [t.id, t]));
  const locked = schedules.filter((s) => s.locked);
  const next = locked.map((s) => ({ ...s }));
  const usedTeacher = new Set(
    locked.filter((s) => s.teacherId && !s.isFixedEvent).map((s) => `${s.day}|${s.period}|${s.teacherId}`)
  );
  const usedRoom = new Set();
  const usedClass = new Set(locked.map((s) => `${s.day}|${s.period}|${s.className}`));
  const countJp = {};
  const classDayTeacherCount = {};

  locked.forEach((s) => {
    if (s.teacherId && !s.isFixedEvent) {
      countJp[s.teacherId] = (countJp[s.teacherId] || 0) + 1;
      const cdt = `${s.day}|${s.className}|${s.teacherId}`;
      classDayTeacherCount[cdt] = (classDayTeacherCount[cdt] || 0) + 1;
      const tc = teacherMap.get(s.teacherId);
      if (tc && isSpecialRoom(tc.room)) {
        usedRoom.add(`${s.day}|${s.period}|${tc.room.trim().toLowerCase()}`);
      }
    }
  });

  if (lockUpacara && activeDays.includes('Senin')) {
    classes.forEach((cls) => {
      const cKey = `Senin|1|${cls}`;
      if (!usedClass.has(cKey)) {
        next.push({
          day: 'Senin',
          period: 1,
          className: cls,
          teacherId: '',
          locked: true,
          isFixedEvent: true,
          eventLabel: 'Upacara Bendera',
          eventCode: 'UPC',
        });
        usedClass.add(cKey);
      }
    });
  }

  if (lockPramuka && activeDays.includes('Sabtu') && periods.length > 0) {
    const lastPeriod = periods[periods.length - 1];
    classes.forEach((cls) => {
      const cKey = `Sabtu|${lastPeriod}|${cls}`;
      if (!usedClass.has(cKey)) {
        next.push({
          day: 'Sabtu',
          period: lastPeriod,
          className: cls,
          teacherId: '',
          locked: true,
          isFixedEvent: true,
          eventLabel: 'Pramuka / Ekskul',
          eventCode: 'PRM',
        });
        usedClass.add(cKey);
      }
    });
  }

  const eligible = teachers.filter((t) => (t.assignedClasses || []).length > 0);
  if (eligible.length === 0) {
    const conflicts = detectScheduleConflicts(next, teachers);
    return { nextSchedules: next, conflicts, placedCount: 0, noEligible: true };
  }

  const canPlaceSingle = (t, day, period, cls, enforceDailyCap) => {
    if (!t.assignedClasses.includes(cls)) return false;
    if ((t.unavailableDays || []).includes(day)) return false;
    if (day === 'Jumat' && period > fridayMaxPeriod) return false;
    if (usedClass.has(`${day}|${period}|${cls}`)) return false;
    if (usedTeacher.has(`${day}|${period}|${t.id}`)) return false;
    if ((countJp[t.id] || 0) >= (Number(t.maxJp) || 24)) return false;
    if (isSpecialRoom(t.room) && usedRoom.has(`${day}|${period}|${t.room.trim().toLowerCase()}`)) {
      return false;
    }
    if (enforceDailyCap) {
      const cdt = `${day}|${cls}|${t.id}`;
      if ((classDayTeacherCount[cdt] || 0) >= (Number(t.maxPerDay) || 2)) return false;
    }
    return true;
  };

  const placeSingle = (t, day, period, cls) => {
    next.push({ day, period, className: cls, teacherId: t.id, locked: false });
    usedClass.add(`${day}|${period}|${cls}`);
    usedTeacher.add(`${day}|${period}|${t.id}`);
    if (isSpecialRoom(t.room)) {
      usedRoom.add(`${day}|${period}|${t.room.trim().toLowerCase()}`);
    }
    countJp[t.id] = (countJp[t.id] || 0) + 1;
    const cdt = `${day}|${cls}|${t.id}`;
    classDayTeacherCount[cdt] = (classDayTeacherCount[cdt] || 0) + 1;
  };

  let placedCount = 0;

  // PASS 0: Blok Jam Berurutan (blockSize 2 atau 3 JP menyatu tanpa terpotong istirahat)
  const blockTeachers = eligible
    .filter((t) => Math.max(1, Math.min(3, Number(t.blockSize) || 1)) >= 2)
    .sort((a, b) => (Number(b.blockSize) || 1) - (Number(a.blockSize) || 1));

  blockTeachers.forEach((t) => {
    const bSize = Math.max(2, Math.min(3, Number(t.blockSize) || 2));
    const maxJp = Number(t.maxJp) || 24;
    const maxDay = Math.max(bSize, Number(t.maxPerDay) || bSize);

    (t.assignedClasses || []).forEach((cls) => {
      if (!classes.includes(cls)) return;
      if ((countJp[t.id] || 0) + bSize > maxJp) return;

      // Urutkan kandidat slot blok dengan prioritas preferredTime guru
      const slotOptions = [];
      activeDays.forEach((day) => {
        if ((t.unavailableDays || []).includes(day)) return;
        periods.forEach((startPeriod, pIdx) => {
          const endPeriod = startPeriod + bSize - 1;
          if (pIdx + bSize > periods.length) return;
          if (periods[pIdx + bSize - 1] !== endPeriod) return;
          if (day === 'Jumat' && endPeriod > fridayMaxPeriod) return;
          if (hasBreakBetween(startPeriod, endPeriod, breakAfter)) return;
          slotOptions.push({
            day,
            startPeriod,
            penalty: getPreferredTimePenalty(t, startPeriod),
          });
        });
      });

      slotOptions.sort((a, b) => a.penalty - b.penalty);

      for (const opt of slotOptions) {
        const cdt = `${opt.day}|${cls}|${t.id}`;
        if ((classDayTeacherCount[cdt] || 0) + bSize > maxDay) continue;
        let allFree = true;
        for (let k = 0; k < bSize; k += 1) {
          const p = opt.startPeriod + k;
          if (!canPlaceSingle(t, opt.day, p, cls, false)) {
            allFree = false;
            break;
          }
        }
        if (allFree) {
          for (let k = 0; k < bSize; k += 1) {
            placeSingle(t, opt.day, opt.startPeriod + k, cls);
            placedCount += 1;
          }
          break; // 1 blok utuh per kelas per guru pada pass utama
        }
      }
    });
  });

  // PASS 1A (Strict Preferred Match), PASS 1B (Regular + Daily Cap), PASS 2 (Relaxed Fallback)
  const runPass = (enforceDailyCap, strictPreferredOnly = false) => {
    activeDays.forEach((day) => {
      periods.forEach((period) => {
        if (day === 'Jumat' && period > fridayMaxPeriod) return;
        classes.forEach((cls) => {
          const cKey = `${day}|${period}|${cls}`;
          if (usedClass.has(cKey)) return;

          const candidates = eligible
            .filter((t) => {
              if (strictPreferredOnly) {
                const pref = String(t.preferredTime || 'bebas').toLowerCase();
                if (pref === 'pagi' && period > 4) return false;
                if (pref === 'siang' && period < 5) return false;
                if (pref === 'bebas') return false;
              }
              return canPlaceSingle(t, day, period, cls, enforceDailyCap);
            })
            .sort((a, b) => {
              const prefDiff = getPreferredTimePenalty(a, period) - getPreferredTimePenalty(b, period);
              if (prefDiff !== 0) return prefDiff;
              const aDayCnt = classDayTeacherCount[`${day}|${cls}|${a.id}`] || 0;
              const bDayCnt = classDayTeacherCount[`${day}|${cls}|${b.id}`] || 0;
              if (aDayCnt !== bDayCnt) return aDayCnt - bDayCnt;
              return (countJp[a.id] || 0) - (countJp[b.id] || 0);
            });

          if (candidates.length > 0) {
            placeSingle(candidates[0], day, period, cls);
            placedCount += 1;
          }
        });
      });
    });
  };

  runPass(true, true);
  runPass(true, false);
  runPass(false, false);

  const conflicts = detectScheduleConflicts(next, teachers);
  return { nextSchedules: next, conflicts, placedCount, noEligible: false };
}
