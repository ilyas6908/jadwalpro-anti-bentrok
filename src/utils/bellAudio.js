/**
 * Memutar nada bel sekolah lembut menggunakan Web Audio API (atau audio MP3 kustom)
 * dan opsional membacakan pengumuman suara TTS Bahasa Indonesia.
 */
export function playSchoolBell(type = 'lesson', announcementText = '', customAudioDataUrl = '') {
  let played = false;

  if (customAudioDataUrl) {
    try {
      const audio = new Audio(customAudioDataUrl);
      audio.volume = 0.85;
      audio.play().catch(() => {});
      played = true;
    } catch {
      played = false;
    }
  }

  if (!played) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const notes =
          type === 'break'
            ? [659.25, 523.25, 659.25, 523.25]
            : [523.25, 659.25, 783.99, 1046.5];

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
        setTimeout(() => ctx.close().catch(() => {}), 2200);
        played = true;
      }
    } catch {
      played = false;
    }
  }

  if (announcementText) {
    setTimeout(() => speakAnnouncement(announcementText), customAudioDataUrl ? 2200 : 1250);
  }
  return played;
}

export function speakAnnouncement(text = '') {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.trim());
    utter.lang = 'id-ID';
    utter.rate = 0.96;
    utter.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utter.voice = idVoice;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function parseTimeRange(rangeStr = '') {
  const match = String(rangeStr).match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  return { start, end, startStr: `${match[1].padStart(2, '0')}:${match[2]}` };
}
