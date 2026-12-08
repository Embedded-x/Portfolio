import { useEffect, useRef, useState } from 'react';

/**
 * Editorial section header with a monospace label + animated underline
 * and a masked reveal for the oversized display heading.
 */
export function SectionHeading({ label, title, subtitle }) {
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
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div ref={ref} className="mb-7 md:mb-9">
      <div className="inline-block">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-light dark:text-accent-darkText">
          {label}
        </p>
        <span
          aria-hidden="true"
          style={{
            transform: shown ? 'scaleX(1)' : 'scaleX(0)',
            transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="accent-gradient-bg mt-1.5 block h-[2px] w-full origin-left"
        />
      </div>

      <h2 className="mt-3 overflow-hidden font-display text-[clamp(2rem,4.5vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink-light dark:text-ink-dark">
        <span
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 100%, 0)',
            transition:
              'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="block"
        >
          {title}
        </span>
      </h2>

      {subtitle ? (
        <p
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
            transition:
              'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 420ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
          }}
          className="mt-3 max-w-2xl text-base leading-relaxed text-muted-light dark:text-muted-dark"
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
