import { useEffect, useRef, useState } from 'react';

/**
 * Thin accent-gradient scroll progress indicator fixed at the top of the viewport.
 * Uses passive scroll + requestAnimationFrame with pure GPU scaleX transform.
 */
export function ScrollProgress() {
  const barRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      return;
    }

    let rafId = null;

    const update = () => {
      rafId = null;
      if (!barRef.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      barRef.current.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    rafId = requestAnimationFrame(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{ transform: 'scaleX(0)' }}
      className="accent-gradient-bg fixed inset-x-0 top-0 z-50 h-[2px] origin-left will-change-transform"
    />
  );
}
