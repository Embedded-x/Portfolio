import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, ImageIcon } from 'lucide-react';
import { useDeploymentStatus } from '../hooks/useDeploymentStatus';
import { SpotlightCard } from './SpotlightCard';

export function LiveStatusBadge({ status, onlineLabel, wakingLabel }) {
  if (status === 'checking') return null;
  const isOnline = status === 'online';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
        isOnline
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          isOnline ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'
        }`}
      />
      <span>{isOnline ? onlineLabel : wakingLabel}</span>
    </span>
  );
}

/**
 * Browser-frame mockup shared between stacked cards and desktop pinned stage.
 * Uses pure CSS 3D tilt on desktop fine pointers.
 */
export function BrowserFrame({
  project,
  tiltEnabled = true,
  previewComingSoonLabel = 'Preview coming soon',
}) {
  const [imageError, setImageError] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    setImageError(false);
  }, [project.id]);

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
    if (!canTilt || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yRatio * 6).toFixed(2)),
      rotateY: Number((xRatio * 6).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    if (canTilt) setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div style={{ perspective: canTilt ? '1000px' : undefined }}>
      <div
        ref={frameRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          canTilt
            ? {
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className="overflow-hidden rounded-xl border border-line-light bg-canvas-light shadow-sm transition-shadow duration-300 hover:shadow-xl dark:border-line-dark dark:bg-canvas-dark dark:hover:shadow-[0_20px_40px_-20px_rgba(20,184,166,0.2)]"
      >
        <div className="flex items-center gap-3 border-b border-line-light bg-surface-light/90 px-3.5 py-2.5 dark:border-line-dark dark:bg-surface-dark/95">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/15 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/15 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-light/15 dark:bg-white/15" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded border border-line-light bg-canvas-light px-2.5 py-0.5 text-center font-mono text-[11px] text-muted-light dark:border-line-dark dark:bg-canvas-dark dark:text-muted-dark">
            {project.displayUrl}
          </div>
        </div>

        <div className="aspect-[16/10] w-full overflow-hidden">
          {!imageError ? (
            <img
              src={project.screenshot}
              alt={project.screenshotAlt}
              width={800}
              height={500}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div
              className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 px-4 text-center"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(20, 184, 166, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 184, 166, 0.08) 1px, transparent 1px), radial-gradient(circle at 50% 45%, rgba(20, 184, 166, 0.16), transparent 70%)',
                backgroundSize: '28px 28px, 28px 28px, 100% 100%',
              }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line-light bg-surface-light/90 text-accent-light dark:border-line-dark dark:bg-surface-dark/90 dark:text-accent-darkText">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-display text-base font-bold text-ink-light dark:text-ink-dark">
                {project.title}
              </p>
              <p className="font-mono text-xs text-muted-light dark:text-muted-dark">
                {previewComingSoonLabel}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Stacked project card used on mobile/tablet viewports (and fallback).
 */
export function ProjectCard({
  project,
  liveDemoLabel,
  githubLabel,
  previewComingSoonLabel,
  statusOnlineLabel,
  statusWakingLabel,
  renderColdStartNote,
  shouldPing = true,
  tiltEnabled = true,
}) {
  const liveStatus = useDeploymentStatus(project.liveUrl, shouldPing);

  return (
    <SpotlightCard
      cursorLabel="View"
      className="rounded-2xl border border-line-light bg-surface-light p-5 transition-colors hover:border-accent-light/35 dark:border-line-dark dark:bg-surface-dark dark:hover:border-accent-darkEnd/35 sm:p-7"
    >
      <article className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-6">
          <BrowserFrame
            project={project}
            tiltEnabled={tiltEnabled}
            previewComingSoonLabel={previewComingSoonLabel}
          />
        </div>

        <div className="flex flex-col lg:col-span-6">
          <span className="font-mono text-xs tracking-wider text-accent-light dark:text-accent-darkText">
            {project.index}
          </span>

          <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink-light dark:text-ink-dark">
            {project.title}
          </h3>

          <p className="mt-3 text-sm leading-[1.65] text-muted-light dark:text-muted-dark">
            {project.summary}
          </p>

          <ul
            className="mt-4 flex flex-wrap gap-2"
            aria-label={`${project.title} technologies`}
          >
            {project.tech.map((item) => (
              <li
                key={item}
                className="rounded-full border border-line-light bg-canvas-light px-2.5 py-0.5 font-mono text-xs text-ink-light dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="Open"
              className="accent-gradient-bg group inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 dark:text-[#042420]"
            >
              <span>{liveDemoLabel}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="Open"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-light bg-canvas-light px-4 py-2.5 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>{githubLabel}</span>
            </a>

            <LiveStatusBadge
              status={liveStatus}
              onlineLabel={statusOnlineLabel}
              wakingLabel={statusWakingLabel}
            />
          </div>

          {project.hasRenderColdStart ? (
            <p className="mt-2.5 text-xs text-muted-light dark:text-muted-dark">
              {renderColdStartNote}
            </p>
          ) : null}

          <p className="mt-4 border-t border-line-light pt-3 font-mono text-xs text-muted-light dark:border-line-dark dark:text-muted-dark">
            {project.note}
          </p>
        </div>
      </article>
    </SpotlightCard>
  );
}
