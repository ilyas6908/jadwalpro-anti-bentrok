import React, { useEffect, useRef, useState } from 'react';

/**
 * Smart Floating Menu Tooltip Engine (.sim-hover-tip)
 * - Mendukung seluruh elemen dengan atribut data-tip-title
 * - Delay awal ~170ms, pindah antar-elemen ~40ms
 * - Auto-flip atas/bawah & clamping viewport
 * - Anti-dobel native title, dukung focusin & Escape
 * - Otomatis nonaktif pada layar sentuh (hover: none / pointer: coarse)
 */
export default function HoverTooltipEngine({ enabled }) {
  const [tip, setTip] = useState(null);
  const timerRef = useRef(null);
  const lastShownAtRef = useRef(0);
  const activeElRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setTip(null);
      return;
    }
    const isTouchOnly =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouchOnly) return;

    const restoreNativeTitle = (el) => {
      if (el && el.dataset && el.dataset.savedTitle !== undefined) {
        el.setAttribute('title', el.dataset.savedTitle);
        delete el.dataset.savedTitle;
      }
    };

    const showForElement = (el) => {
      if (!el) return;
      const title = el.getAttribute('data-tip-title');
      if (!title) return;

      if (el.hasAttribute('title')) {
        el.dataset.savedTitle = el.getAttribute('title') || '';
        el.removeAttribute('title');
      }

      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const tipW = 268;
      const estH = 104;

      let left = rect.left + rect.width / 2 - tipW / 2;
      left = Math.max(12, Math.min(vw - tipW - 12, left));

      const preferBottom = rect.top < estH + 24;
      let top = preferBottom ? rect.bottom + 10 : rect.top - estH - 10;
      top = Math.max(10, Math.min(vh - estH - 10, top));

      lastShownAtRef.current = Date.now();
      setTip({
        title,
        cat: el.getAttribute('data-tip-cat') || 'Menu',
        desc: el.getAttribute('data-tip-desc') || '',
        hint: el.getAttribute('data-tip-hint') || '',
        left,
        top,
        width: tipW,
      });
    };

    const clearPending = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleOver = (e) => {
      const target = e.target?.closest?.('[data-tip-title]');
      if (!target) return;
      if (activeElRef.current === target) return;

      restoreNativeTitle(activeElRef.current);
      activeElRef.current = target;
      clearPending();

      const elapsed = Date.now() - lastShownAtRef.current;
      const delay = elapsed < 450 ? 40 : 170;
      timerRef.current = setTimeout(() => showForElement(target), delay);
    };

    const handleOut = (e) => {
      const current = activeElRef.current;
      if (!current) return;
      const related = e.relatedTarget?.closest?.('[data-tip-title]');
      if (related === current) return;
      clearPending();
      restoreNativeTitle(current);
      activeElRef.current = null;
      setTip(null);
    };

    const handleFocusIn = (e) => {
      const target = e.target?.closest?.('[data-tip-title]');
      if (!target) return;
      activeElRef.current = target;
      clearPending();
      timerRef.current = setTimeout(() => showForElement(target), 120);
    };

    const handleFocusOut = () => {
      clearPending();
      restoreNativeTitle(activeElRef.current);
      activeElRef.current = null;
      setTip(null);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        clearPending();
        restoreNativeTitle(activeElRef.current);
        activeElRef.current = null;
        setTip(null);
      }
    };

    const handleScroll = () => {
      clearPending();
      setTip(null);
    };

    document.addEventListener('mouseover', handleOver, true);
    document.addEventListener('mouseout', handleOut, true);
    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', handleFocusOut, true);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      clearPending();
      restoreNativeTitle(activeElRef.current);
      document.removeEventListener('mouseover', handleOver, true);
      document.removeEventListener('mouseout', handleOut, true);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', handleFocusOut, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [enabled]);

  if (!enabled || !tip) return null;

  return (
    <div
      role="tooltip"
      className="sim-hover-tip no-print"
      style={{
        left: `${tip.left}px`,
        top: `${tip.top}px`,
        width: `${tip.width}px`,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-extrabold text-[12px] leading-tight truncate">{tip.title}</span>
        <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-400 border border-teal-500/30">
          {tip.cat}
        </span>
      </div>
      {tip.desc && (
        <p className="text-[11px] opacity-85 leading-snug">{tip.desc}</p>
      )}
      {tip.hint && (
        <p className="mt-1.5 pt-1 border-t border-slate-500/25 text-[10px] font-semibold text-sky-400">
          {tip.hint}
        </p>
      )}
    </div>
  );
}
