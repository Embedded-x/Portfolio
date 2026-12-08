import { useEffect, useRef, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';

function TimelineDot() {
  const ref = useRef(null);
  const [reached, setReached] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    if (reached) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setReached(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setReached(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reached]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`absolute -left-[31px] top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 transition-all duration-300 sm:-left-[39px] ${
        reached
          ? 'scale-110 border-accent-light bg-accent-light dark:border-accent-darkEnd dark:bg-accent-darkEnd'
          : 'scale-100 border-line-light bg-canvas-light dark:border-line-dark dark:bg-canvas-dark'
      }`}
    />
  );
}

/**
 * Vertical experience timeline with a scroll-drawn line, accent dot markers,
 * and subtle per-card depth shift using passive rAF scroll updates (zero forced reflow).
 */
export function Experience({ experience }) {
  const containerRef = useRef(null);
  const lineRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (reducedMotion) return;

    let rafId = null;

    const update = () => {
      rafId = null;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.78 - rect.top) / Math.max(1, rect.height)));

      if (lineRef.current) {
        lineRef.current.style.transform = `scaleY(${progress})`;
      }

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const depth = (idx + 1) * 7;
        const y = (0.5 - progress) * depth;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section id={experience.id} className="section-fade-divider relative py-8 md:py-12">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading label={experience.label} title={experience.heading} />

        <div ref={containerRef} className="relative pl-6 sm:pl-8">
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-0 top-2 w-[1px] bg-line-light dark:bg-line-dark"
          />

          <span
            ref={lineRef}
            aria-hidden="true"
            style={{ transform: 'scaleY(0)' }}
            className="accent-gradient-bg absolute bottom-2 left-0 top-2 w-[2px] -translate-x-[0.5px] origin-top will-change-transform"
          />

          <ol className="space-y-6">
            {experience.items.map((item, index) => (
              <li key={`${item.organization}-${item.period}`} className="relative">
                <TimelineDot />

                <Reveal delay={index * 0.08} direction="right">
                  <div
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className="hover-tile rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark sm:p-6"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <h3 className="font-display text-lg font-bold text-ink-light dark:text-ink-dark sm:text-xl">
                        {item.role}
                      </h3>
                      <span className="font-mono text-xs text-muted-light dark:text-muted-dark">
                        {item.period}
                      </span>
                    </div>

                    <p className="mt-1 font-mono text-xs font-medium text-accent-light dark:text-accent-darkText">
                      {item.organization}
                    </p>

                    <p className="mt-3 text-sm leading-[1.65] text-muted-light dark:text-muted-dark sm:text-[0.95rem]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
