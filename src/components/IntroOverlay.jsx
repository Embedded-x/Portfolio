import { useEffect, useState } from 'react';

const INTRO_SESSION_KEY = 'tg_intro_seen_v1';

/**
 * Short (~1s) once-per-session monogram intro with CSS SVG stroke animation and
 * clip-path reveal. Skipped entirely when prefers-reduced-motion is on or disabled.
 */
export function IntroOverlay({ enabled = true }) {
  const [phase, setPhase] = useState(() => {
    if (!enabled || typeof window === 'undefined') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) ? 'done' : 'drawing';
    } catch {
      return 'done';
    }
  });

  useEffect(() => {
    if (phase === 'done') return;

    const markSeen = () => {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
    };

    let exitTimer = null;
    const drawTimer = setTimeout(() => {
      markSeen();
      setPhase('exiting');
      exitTimer = setTimeout(() => setPhase('done'), 340);
    }, 640);

    const onKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        clearTimeout(drawTimer);
        if (exitTimer) clearTimeout(exitTimer);
        markSeen();
        setPhase('done');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(drawTimer);
      if (exitTimer) clearTimeout(exitTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore
    }
    setPhase('done');
  };

  return (
    <div
      onClick={handleSkip}
      style={{
        clipPath: phase === 'exiting' ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)',
        transition: 'clip-path 340ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-canvas-dark text-ink-dark"
      role="dialog"
      aria-label="Portfolio intro animation"
    >
      <div className="flex flex-col items-center gap-5">
        <svg
          viewBox="0 0 120 72"
          width="120"
          height="72"
          fill="none"
          aria-hidden="true"
          className="overflow-visible"
        >
          <path
            d="M12 16 H52 M32 16 V58"
            stroke="url(#tg-stroke)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            className="intro-stroke-t"
          />
          <path
            d="M104 24 C100 18 93 15 84 15 C70 15 62 24 62 37 C62 50 70 58 84 58 C95 58 104 51 104 41 V37 H86"
            stroke="url(#tg-stroke)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            className="intro-stroke-g"
          />
          <defs>
            <linearGradient
              id="tg-stroke"
              x1="12"
              y1="15"
              x2="104"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
        </svg>

        <button
          type="button"
          onClick={handleSkip}
          className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-dark transition-colors hover:border-accent-darkEnd/50 hover:text-ink-dark"
        >
          Skip
        </button>
      </div>
    </div>
  );
}
