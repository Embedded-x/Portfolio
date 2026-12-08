import { useEffect, useRef, useState } from 'react';
import { Box, Code2, GitCommitHorizontal, Github, Layers, Server } from 'lucide-react';
import { formatRelativeTime, isWithinDays } from '../hooks/useGitHubStats';
import { AnimatedCounter } from './AnimatedCounter';
import { SubmissionHeatmap } from './SubmissionHeatmap';

function formatSnapshotDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const FLOATING_CHIP_META = [
  {
    icon: Layers,
    position: '-left-4 -top-3.5',
    floatClass: 'animate-float-a',
    depth: 10,
  },
  {
    icon: Server,
    position: '-right-3 top-14',
    floatClass: 'animate-float-b',
    depth: -12,
  },
  {
    icon: Box,
    position: 'right-6 -bottom-3.5',
    floatClass: 'animate-float-a',
    depth: 8,
  },
];

/**
 * Glass-free Live Workspace panel for the Hero right column.
 * Displays real LeetCode & GitHub API/snapshot data, editable "currently" status,
 * and a 3-month mini heatmap, with desktop-only CSS 3D tilt, glare, and parallax chips.
 */
export function HeroWorkspacePanel({
  panelConfig,
  currently,
  leetCodeState,
  gitHubState,
  tiltEnabled = true,
}) {
  const containerRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsFinePointer(pointerMq.matches);
    setPrefersReducedMotion(motionMq.matches);
    const onPointerChange = (e) => setIsFinePointer(e.matches);
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    pointerMq.addEventListener('change', onPointerChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      pointerMq.removeEventListener('change', onPointerChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const canTilt = tiltEnabled && !prefersReducedMotion && isFinePointer;

  const handleMouseMove = (event) => {
    if (!canTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    setPointer({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    if (!canTilt) return;
    setPointer({ x: 0.5, y: 0.5, active: false });
  };

  const rotateX = pointer.active ? Number(((0.5 - pointer.y) * 10).toFixed(2)) : 0;
  const rotateY = pointer.active ? Number(((pointer.x - 0.5) * 10).toFixed(2)) : 0;

  const { status: lcStatus, data: lcData } = leetCodeState;
  const { status: ghStatus, data: ghData } = gitHubState;
  const hasLc = (lcStatus === 'live' || lcStatus === 'snapshot') && Boolean(lcData);
  const showRecentRepo =
    ghStatus === 'live' &&
    Boolean(ghData?.lastPushRepo) &&
    isWithinDays(ghData?.lastPushAt, 60);
  const showFollowers = ghStatus === 'live' && Number(ghData?.followers) >= 5;
  const showRepos = ghStatus === 'live' && Number(ghData?.publicRepos) > 0;
  const hasGh = ghStatus === 'live' && Boolean(ghData) && (showRepos || showFollowers || showRecentRepo);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative"
      style={{ perspective: canTilt ? '1100px' : undefined }}
    >
      {/* Floating tech chips around panel (desktop only) */}
      {panelConfig.floatingChips.map((chip, idx) => {
        const meta = FLOATING_CHIP_META[idx % FLOATING_CHIP_META.length];
        const Icon = meta.icon;
        const px = canTilt && pointer.active ? (pointer.x - 0.5) * meta.depth : 0;
        const py = canTilt && pointer.active ? (pointer.y - 0.5) * meta.depth : 0;

        return (
          <div
            key={chip}
            aria-hidden="true"
            style={{
              transform: canTilt ? `translate3d(${px}px, ${py}px, 0)` : undefined,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`pointer-events-none absolute z-20 hidden lg:block ${meta.position}`}
          >
            <div
              className={`${
                prefersReducedMotion ? '' : meta.floatClass
              } inline-flex items-center gap-1.5 rounded-full border border-line-light bg-surface-light px-2.5 py-1 font-mono text-[11px] font-medium text-ink-light shadow-sm dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark`}
            >
              <Icon className="h-3 w-3 text-accent-light dark:text-accent-darkText" />
              <span>{chip}</span>
            </div>
          </div>
        );
      })}

      {/* 3D tiltable editor/terminal card (glass-free, 1px border) */}
      <div
        style={
          canTilt
            ? {
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className="relative overflow-hidden rounded-2xl border border-line-light bg-surface-light shadow-sm transition-shadow duration-300 hover:shadow-xl dark:border-line-dark dark:bg-surface-dark dark:hover:shadow-[0_24px_48px_-24px_rgba(20,184,166,0.2)]"
      >
        {canTilt ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              opacity: pointer.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${pointer.x * 100}% ${
                pointer.y * 100
              }%, rgba(52, 211, 153, 0.11), transparent 65%)`,
            }}
          />
        ) : null}

        {/* Editor chrome header */}
        <div className="flex items-center justify-between border-b border-line-light bg-canvas-light px-4 py-2.5 dark:border-line-dark dark:bg-canvas-dark">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/20 dark:bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/20 dark:bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/20 dark:bg-white/20" />
          </div>

          <div className="rounded-md border border-line-light bg-surface-light px-2.5 py-0.5 font-mono text-[11px] text-ink-light dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark">
            {panelConfig.tabLabel}
          </div>

          <span className="font-mono text-[10px] uppercase tracking-wider text-accent-light dark:text-accent-darkText">
            telemetry
          </span>
        </div>

        <div className="relative z-0 space-y-4 p-5">
          {/* Currently focus line */}
          <div className="rounded-lg border border-line-light bg-canvas-light px-3.5 py-2.5 font-mono text-xs text-ink-light dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark">
            <span className="text-accent-light dark:text-accent-darkText">$</span> {currently}
          </div>

          {/* LeetCode real stats block */}
          <div className="rounded-xl border border-line-light bg-canvas-light/80 p-4 dark:border-line-dark dark:bg-canvas-dark/80">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2
                  className="h-3.5 w-3.5 text-accent-light dark:text-accent-darkText"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-medium text-ink-light dark:text-ink-dark">
                  {panelConfig.leetcodeTitle}
                </span>
              </div>

              {lcStatus === 'live' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  Live
                </span>
              ) : null}

              {lcStatus === 'snapshot' && lcData?.fetchedAt ? (
                <span className="font-mono text-[10px] text-muted-light dark:text-muted-dark">
                  Updated {formatSnapshotDate(lcData.fetchedAt)}
                </span>
              ) : null}
            </div>

            {lcStatus === 'loading' ? (
              <div className="mt-3 grid grid-cols-3 gap-2" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-10 animate-pulse rounded bg-ink-light/10 dark:bg-white/10"
                  />
                ))}
              </div>
            ) : null}

            {hasLc ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted-light dark:text-muted-dark">
                      Solved
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-ink-light dark:text-ink-dark">
                      <AnimatedCounter value={lcData.totalSolved} />
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted-light dark:text-muted-dark">
                      E / M / H
                    </p>
                    <p className="mt-1 font-mono text-xs font-medium text-ink-light dark:text-ink-dark">
                      <AnimatedCounter value={lcData.easySolved} />/
                      <AnimatedCounter value={lcData.mediumSolved} />/
                      <AnimatedCounter value={lcData.hardSolved} />
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase text-muted-light dark:text-muted-dark">
                      Streak
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-accent-light dark:text-accent-darkText">
                      {Number.isFinite(lcData.streak) ? (
                        <AnimatedCounter value={lcData.streak} suffix="d" />
                      ) : (
                        '—'
                      )}
                    </p>
                  </div>
                </div>

                {lcData.submissionCalendar ? (
                  <div className="mt-3">
                    <SubmissionHeatmap
                      calendar={lcData.submissionCalendar}
                      title={panelConfig.heatmapTitle}
                      months={3}
                      compact
                    />
                  </div>
                ) : null}
              </>
            ) : null}

            {lcStatus === 'unavailable' ? (
              <p className="mt-2 font-mono text-xs text-muted-light dark:text-muted-dark">
                @Tarun_garg08
              </p>
            ) : null}
          </div>

          {/* GitHub public API block — silently omitted if fetch fails */}
          {hasGh ? (
            <div className="rounded-xl border border-line-light bg-canvas-light/80 p-4 dark:border-line-dark dark:bg-canvas-dark/80">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Github
                    className="h-3.5 w-3.5 text-accent-light dark:text-accent-darkText"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-medium text-ink-light dark:text-ink-dark">
                    {panelConfig.githubTitle}
                  </span>
                </div>

                <span className="font-mono text-[10px] text-muted-light dark:text-muted-dark">
                  {[
                    showRepos ? `${ghData.publicRepos} public repos` : null,
                    showFollowers ? `${ghData.followers} followers` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>

              {showRecentRepo ? (
                <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-ink-light dark:text-ink-dark">
                    <GitCommitHorizontal
                      className="h-3.5 w-3.5 shrink-0 text-accent-light dark:text-accent-darkText"
                      aria-hidden="true"
                    />
                    <span className="truncate">{ghData.lastPushRepo}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-muted-light dark:text-muted-dark">
                    {formatRelativeTime(ghData.lastPushAt)}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
