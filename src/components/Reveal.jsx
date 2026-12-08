import { useEffect, useRef, useState } from 'react';

/**
 * Scroll-triggered reveal wrapper (fade + 24px slide-up, or horizontal slide on desktop).
 * Uses a single lightweight IntersectionObserver + GPU transform/opacity CSS transitions.
 * Renders immediately without motion when prefers-reduced-motion is active.
 */
export function Reveal({ children, className = '', delay = 0, direction = 'up' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    if (shown) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  const hiddenTransform =
    direction === 'left'
      ? 'translate3d(-24px, 0, 0)'
      : direction === 'right'
        ? 'translate3d(24px, 0, 0)'
        : 'translate3d(0, 24px, 0)';

  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translate3d(0, 0, 0)' : hiddenTransform,
        transition: `opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}s, transform 420ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}
