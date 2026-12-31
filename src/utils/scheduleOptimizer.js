import { PERIODS, isSpecialRoom } from './scheduleHelpers.js';

/**
 * Mengoptimalkan jadwal agar tidak ada jam kosong di tengah kelas (compact)
 * dan mengurangi jeda kosong panjang guru tanpa menimbulkan bentrok guru/ruangan.
 */
export function optimizeScheduleGaps({
  schedules,
  classes,
  teachers,
  activeDays,
  fridayMaxPeriod,
}) {
  const next = schedules.map((s) => ({ ...s }));
  let movedCount = 0;

  const getTeacher = (id) => teachers.find((t) => t.id === id);

  const isTeacherOrRoomBusy = (teacherId, day, period, ignoreClass) => {
    if (!teacherId) return false;
    const tc = getTeacher(teacherId);
    const tcRoom = tc && isSpecialRoom(tc.room) ? tc.room.trim().toLowerCase() : '';

    return next.some((s) => {
      if (s.day !== day || s.period !== period || s.className === ignoreClass || s.isFixedEvent) {
        return false;
      }
      if (s.teacherId === teacherId) return true;
      if (tcRoom) {
        const other = getTeacher(s.teacherId);
        if (other && isSpecialRoom(other.room) && other.room.trim().toLowerCase() === tcRoom) {
          return true;
        }
      }
      return false;
    });
  };

  // Langkah 1: Padatkan jam kosong di tengah untuk setiap kelas & hari (hanya slot tidak terkunci)
  classes.forEach((cls) => {
    activeDays.forEach((day) => {
      const maxP = day === 'Jumat' ? fridayMaxPeriod : PERIODS.length;
      for (let targetP = 1; targetP <= maxP; targetP += 1) {
        const occupied = next.some(
          (s) => s.className === cls && s.day === day && s.period === targetP
        );
        if (occupied) continue;

        // Cari slot paling awal setelah targetP yang tidak terkunci dan aman dipindah ke targetP
        const candidateIdx = next.findIndex((s) => {
          if (s.className !== cls || s.day !== day || s.period <= targetP || s.locked || s.isFixedEvent) {
            return false;
          }
          return !isTeacherOrRoomBusy(s.teacherId, day, targetP, cls);
        });

        if (candidateIdx !== -1) {
          next[candidateIdx].period = targetP;
          movedCount += 1;
        }
      }
    });
  });

  // Langkah 2: Kurangi gap guru (>= 2 JP kosong) dengan menukar slot aman dalam kelas yang sama
  teachers.forEach((t) => {
    activeDays.forEach((day) => {
      const maxP = day === 'Jumat' ? fridayMaxPeriod : PERIODS.length;
      const tSlots = next
        .filter((s) => s.day === day && s.teacherId === t.id && !s.isFixedEvent && !s.locked)
        .sort((a, b) => a.period - b.period);

      if (tSlots.length < 2) return;
      const firstP = tSlots[0].period;
      const lastP = tSlots[tSlots.length - 1].period;
      if (lastP - firstP + 1 - tSlots.length < 2) return;

      // Coba geser slot terakhir lebih dekat ke firstP + 1..lastP - 1
      const lastSlot = tSlots[tSlots.length - 1];
      for (let targetP = firstP + 1; targetP < lastSlot.period; targetP += 1) {
        if (targetP > maxP) break;
        const occupantIdx = next.findIndex(
          (s) => s.className === lastSlot.className && s.day === day && s.period === targetP
        );
        if (occupantIdx === -1) {
          if (!isTeacherOrRoomBusy(t.id, day, targetP, lastSlot.className)) {
            lastSlot.period = targetP;
            movedCount += 1;
            break;
          }
        } else {
          const occ = next[occupantIdx];
          if (occ.locked || occ.isFixedEvent) continue;
          const canSwap =
            !isTeacherOrRoomBusy(t.id, day, targetP, lastSlot.className) &&
            !isTeacherOrRoomBusy(occ.teacherId, day, lastSlot.period, lastSlot.className);
          if (canSwap) {
            const oldP = lastSlot.period;
            lastSlot.period = targetP;
            occ.period = oldP;
            movedCount += 1;
            break;
          }
        }
      }
    });
  });

  return { nextSchedules: next, movedCount };
}
