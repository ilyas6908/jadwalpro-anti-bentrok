/**
 * Memutar nada bel sekolah lembut menggunakan Web Audio API (tanpa file MP3 eksternal).
 * @param {'lesson' | 'break'} type
 */
export function playSchoolBell(type = 'lesson') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const notes =
      type === 'break'
        ? [659.25, 523.25, 659.25, 523.25] // E5 - C5 - E5 - C5
        : [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6

    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.24);

      gain.gain.setValueAtTime(0.001, now + idx * 0.24);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.24 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.24 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.24);
      osc.stop(now + idx * 0.24 + 0.6);
    });
    setTimeout(() => ctx.close().catch(() => {}), 2000);
    return true;
  } catch {
    return false;
  }
}

/**
 * Mencari periode atau waktu istirahat aktif berdasarkan string "HH:MM - HH:MM".
 */
export function parseTimeRange(rangeStr = '') {
  const match = String(rangeStr).match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return { start, end, startStr: `${match[1].padStart(2, '0')}:${match[2]}` };
}
