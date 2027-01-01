import { APP_VERSION, BUILD_NUMBER } from './scheduleHelpers.js';

/**
 * Pilar 22: Micro-Celebration Confetti Canvas Overlay (otomatis bersih 1.6 detik).
 */
export function launchConfettiCelebration() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;

  const existing = document.getElementById('jp-confetti-canvas');
  if (existing) existing.remove();

  const canvas = document.createElement('canvas');
  canvas.id = 'jp-confetti-canvas';
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  ctx.scale(dpr, dpr);

  const colors = ['#14b8a6', '#38bdf8', '#a855f7', '#10b981', '#f59e0b', '#f43f5e'];
  const particles = Array.from({ length: 68 }, () => ({
    x: w * (0.2 + Math.random() * 0.6),
    y: h * (0.15 + Math.random() * 0.2),
    vx: (Math.random() - 0.5) * 11,
    vy: -Math.random() * 8 - 2,
    size: 5 + Math.random() * 6,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: 1,
  }));

  const start = performance.now();
  const duration = 1650;

  function tick(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.34;
      p.vx *= 0.985;
      p.rot += p.vRot;
      p.alpha = Math.max(0, 1 - elapsed / duration);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    });

    if (elapsed < duration) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }

  requestAnimationFrame(tick);
}

/**
 * Pilar 22: Generate Shareable Summary Card (PNG 1200x630) via Canvas + Web Share API.
 */
export async function downloadOrShareSummaryCard({
  school,
  schoolYear,
  semester,
  classCount,
  teacherCount,
  conflictCount,
  completionPct,
  agendaCount,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak didukung browser.');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#040914');
  bg.addColorStop(0.55, '#0b1628');
  bg.addColorStop(1, '#09222b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  // Decorative radial glow
  const glow = ctx.createRadialGradient(1040, 110, 10, 1040, 110, 380);
  glow.addColorStop(0, 'rgba(20, 184, 166, 0.35)');
  glow.addColorStop(1, 'rgba(20, 184, 166, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  // Border frame
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(28, 28, 1144, 574, 28);
  ctx.stroke();

  // Header Badge
  ctx.fillStyle = 'rgba(20, 184, 166, 0.16)';
  ctx.beginPath();
  ctx.roundRect(68, 66, 360, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`PERIODE ${schoolYear} • SEMESTER ${semester.toUpperCase()}`, 88, 93);

  // School & App Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  ctx.fillText(String(school.name || 'SMPN 1 GONDANG').toUpperCase(), 68, 168);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('JadwalPro Anti-Bentrok — Ringkasan Kesiapan Kurikulum', 68, 210);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${school.address || ''} • Kepala Sekolah: ${school.principal || '-'}`,
    68,
    244
  );

  // 4 KPI Cards
  const stats = [
    { label: 'TOTAL ROMBEL', value: `${classCount}`, sub: 'Kelas Aktif', color: '#2dd4bf' },
    { label: 'TOTAL GURU', value: `${teacherCount}`, sub: 'Pendidik Terdaftar', color: '#818cf8' },
    {
      label: 'STATUS BENTROK',
      value: `${conflictCount}`,
      sub: conflictCount === 0 ? 'Aman 0 Bentrok' : 'Perlu Cek Slot',
      color: conflictCount === 0 ? '#34d399' : '#fb7185',
    },
    { label: 'KELENGKAPAN', value: `${completionPct}%`, sub: `${agendaCount} Agenda Aktif`, color: '#fbbf24' },
  ];

  stats.forEach((st, idx) => {
    const x = 68 + idx * 270;
    const y = 290;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x, y, 250, 185, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.label, x + 24, y + 38);

    ctx.fillStyle = st.color;
    ctx.font = '900 54px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.value, x + 24, y + 114);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.sub, x + 24, y + 154);
  });

  // Footer
  const yearNow = new Date().getFullYear();
  ctx.fillStyle = '#64748b';
  ctx.fillRect(68, 520, 1064, 1);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 17px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `JadwalPro Anti-Bentrok by Ilyas Auliya Alqarany @${yearNow} • Seri Versi v${APP_VERSION} • Build ${BUILD_NUMBER}`,
    68,
    562
  );

  ctx.fillStyle = '#2dd4bf';
  ctx.font = 'bold 17px monospace';
  const ts = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  ctx.fillText(`Diunduh: ${ts}`, 955, 562);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Gagal membuat gambar PNG.');

  const safePeriod = `${schoolYear}-${semester}`.replace(/[^\w-]+/g, '-');
  const fileName = `Ringkasan-JadwalPro-${safePeriod}.png`;

  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Ringkasan Jadwal ${school.name} (${schoolYear} ${semester})`,
          text: `Jadwal ${schoolYear} (${semester}) — Kelengkapan ${completionPct}%, Bentrok ${conflictCount}.`,
          files: [file],
        });
        return 'shared';
      }
    } catch {
      // Fallback to direct download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
