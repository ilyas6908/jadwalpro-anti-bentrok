import React, { useEffect, useState } from 'react';

function useAnimatedNumber(targetValue, duration = 550) {
  const numericTarget = Number(targetValue) || 0;
  const [display, setDisplay] = useState(numericTarget);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      setDisplay(numericTarget);
      return;
    }
    const startVal = display;
    if (startVal === numericTarget) return;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (numericTarget - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [numericTarget]);

  return display;
}

export default function BentoStatCard({
  label,
  value,
  suffix = '',
  subLabel = '',
  colorClass = 'text-teal-500',
  strokeHex = '#14b8a6',
  sparkPoints = [20, 38, 32, 54, 48, 72, 85],
  progressPct = null,
}) {
  const animatedVal = useAnimatedNumber(value);
  const maxPt = Math.max(...sparkPoints, 1);
  const minPt = Math.min(...sparkPoints, 0);
  const span = Math.max(1, maxPt - minPt);

  const svgPoints = sparkPoints
    .map((pt, idx) => {
      const x = (idx / Math.max(1, sparkPoints.length - 1)) * 72;
      const y = 22 - ((pt - minPt) / span) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="group relative overflow-hidden rounded-2xl p-4 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
            {label}
          </p>
          <p className={`text-2xl font-black mt-1 tracking-tight ${colorClass}`}>
            {animatedVal}
            {suffix}
          </p>
        </div>

        {/* SVG Mini Sparkline */}
        <svg
          width="74"
          height="26"
          viewBox="0 0 74 26"
          className="shrink-0 opacity-75 group-hover:opacity-100 transition-opacity mt-1"
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke={strokeHex}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={svgPoints}
          />
        </svg>
      </div>

      {progressPct !== null ? (
        <div className="mt-2.5 space-y-1">
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(0, Math.min(100, progressPct))}%`,
                backgroundColor: strokeHex,
              }}
            />
          </div>
          {subLabel && (
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{subLabel}</p>
          )}
        </div>
      ) : (
        subLabel && (
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 truncate">{subLabel}</p>
        )
      )}
    </div>
  );
}
