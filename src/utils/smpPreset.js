/**
 * Paket Simulasi Kurikulum Merdeka SMP (24 Rombel: VII-A s/d IX-H).
 * Menggunakan nama generik (bukan data pribadi asli) untuk uji coba cepat
 * Generate Anti-Bentrok, Rapikan Gap, Heatmap, Ekspor Excel, & Kartu Guru.
 */
export function buildSmp24RombelPreset(classes = []) {
  const g7 = classes.filter((c) => c.startsWith('VII-'));
  const g8 = classes.filter((c) => c.startsWith('VIII-'));
  const g9 = classes.filter((c) => c.startsWith('IX-'));

  const splitHalf = (arr) => [arr.slice(0, 4), arr.slice(4)];
  const [g7a, g7b] = splitHalf(g7);
  const [g8a, g8b] = splitHalf(g8);
  const [g9a, g9b] = splitHalf(g9);

  const specs = [
    ['PAI & Budi Pekerti', 'PAI', 'Reguler', 24, 2, [g7, g8, g9]],
    ['Pendidikan Pancasila', 'PKN', 'Reguler', 24, 2, [g7, g8, g9]],
    ['Bahasa Indonesia', 'BIN', 'Reguler', 24, 2, [g7a, g7b, g8a, g8b, g9a, g9b]],
    ['Matematika', 'MTK', 'Reguler', 24, 2, [g7a, g7b, g8a, g8b, g9a, g9b]],
    ['Ilmu Pengetahuan Alam', 'IPA', 'Reguler', 24, 2, [g7a, g7b, g8a, g8b, g9a, g9b]],
    ['Ilmu Pengetahuan Sosial', 'IPS', 'Reguler', 24, 2, [g7a, g7b, g8a, g8b, g9a, g9b]],
    ['Bahasa Inggris', 'BIG', 'Reguler', 24, 2, [g7a, g7b, g8a, g8b, g9a, g9b]],
    ['PJOK', 'PJK', 'Lapangan PJOK', 24, 2, [g7, g8, g9]],
    ['Informatika', 'INF', 'Lab TIK', 24, 2, [g7, g8, g9]],
    ['Seni Budaya', 'SBD', 'Ruang Seni', 24, 2, [g7, g8, g9]],
    ['Bahasa Jawa', 'BJW', 'Reguler', 24, 1, [g7, g8, g9]],
  ];

  const list = [];
  let seq = 1;
  specs.forEach(([subject, prefix, room, maxJp, maxPerDay, groups]) => {
    groups.forEach((assigned, idx) => {
      if (!assigned.length) return;
      const num = idx + 1;
      list.push({
        id: `smp_${prefix}_${num}_${seq}`,
        name: `Guru ${subject} ${num}`,
        subject,
        code: `${prefix}${num}`,
        wa: '',
        maxJp,
        maxPerDay,
        room,
        assignedClasses: assigned,
        unavailableDays: [],
      });
      seq += 1;
    });
  });

  return list;
}
