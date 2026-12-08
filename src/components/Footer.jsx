import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Footer displaying build stack, build timestamp from Vite's __BUILD_DATE__,
 * and a Back-to-top button wrapped in a circular scroll-progress ring.
 */
export function Footer({ name, year, backToTopLabel, builtWith, deployedLabel }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    };

    const raf = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const buildDate = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-line-light py-8 dark:border-line-dark">
      <div className="mx-auto flex max-w-content flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-mono text-xs text-ink-light dark:text-ink-dark">
            {name} &middot; {year}
          </p>
          <p className="font-mono text-[11px] text-muted-light dark:text-muted-dark">
            {builtWith}
            {buildDate ? ` · ${deployedLabel} ${buildDate}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label={backToTopLabel}
          className="group inline-flex items-center gap-2.5 rounded-full border border-line-light bg-surface-light py-1.5 pl-3 pr-1.5 font-mono text-xs text-muted-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
        >
          <span>{backToTopLabel}</span>
          <span className="relative flex h-8 w-8 items-center justify-center">
            <svg
              className="absolute inset-0 -rotate-90"
              width="32"
              height="32"
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <circle
                cx="16"
                cy="16"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="16"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </footer>
  );
}
