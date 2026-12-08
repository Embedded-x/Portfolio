import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Desktop fine-pointer custom cursor: small dot + trailing lerped ring.
 * Expands over interactive targets and displays contextual labels
 * ("View", "Open", "Copy") when hovering [data-cursor-label] elements.
 * Automatically yields to native text cursor over inputs and textareas.
 */
export function CustomCursor({ enabled = true }) {
  const prefersReducedMotion = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [cursorState, setCursorState] = useState({
    visible: false,
    interactive: false,
    isTextInput: false,
    label: '',
  });

  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = (e) => setIsFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const active = enabled && !prefersReducedMotion && isFinePointer;

  useEffect(() => {
    if (!active) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    document.documentElement.classList.add('has-custom-cursor');

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      if (Math.abs(targetX - ringX) > 0.2 || Math.abs(targetY - ringY) > 0.2) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    const onMouseMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      scheduleTick();

      const target = event.target instanceof Element ? event.target : null;
      const isText = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      const labelEl = target?.closest('[data-cursor-label]');
      const interactiveEl = target?.closest('a, button, [role="button"]');

      setCursorState({
        visible: true,
        interactive: Boolean(interactiveEl || labelEl),
        isTextInput: isText,
        label: labelEl?.getAttribute('data-cursor-label') || '',
      });
    };

    const onMouseLeave = () => {
      setCursorState((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [active]);

  if (!active || !cursorState.visible || cursorState.isTextInput) {
    return null;
  }

  const hasLabel = Boolean(cursorState.label);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      {/* Exact pointer dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent-light transition-opacity duration-150 dark:bg-accent-darkEnd ${
          hasLabel ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Trailing ring / contextual label pill */}
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,margin,background-color,border-color] duration-150 ${
          hasLabel
            ? '-ml-8 -mt-4 h-8 w-16 border-accent-light/60 bg-accent-light text-white shadow-md dark:border-accent-darkEnd/60 dark:bg-accent-darkEnd dark:text-[#042420]'
            : cursorState.interactive
              ? '-ml-5 -mt-5 h-10 w-10 border-accent-light/70 bg-accent-light/10 dark:border-accent-darkEnd/70 dark:bg-accent-darkEnd/10'
              : '-ml-3.5 -mt-3.5 h-7 w-7 border-ink-light/30 dark:border-white/30'
        }`}
      >
        {hasLabel ? (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider">
            {cursorState.label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
