import { useEffect, useRef, useState } from 'react';

/**
 * Counts up from 0 to `value` once when scrolled into view using rAF.
 * Renders the final value immediately if prefers-reduced-motion is active.
 */
export function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const [displayValue, setDisplayValue] = useState(reducedMotion ? value : 0);
  const [started, setStarted] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplayValue(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, value]);

  useEffect(() => {
    if (!started || reducedMotion) return;

    const duration = 780;
    const start = performance.now();
    let rafId = null;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.round(value * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [started, value, reducedMotion]);

  return (
    <span ref={ref}>
      {displayValue}
      {suffix}
    </span>
  );
}
