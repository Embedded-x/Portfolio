import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { useDeploymentStatus } from '../hooks/useDeploymentStatus';
import { BrowserFrame, LiveStatusBadge } from './ProjectCard';
import { SpotlightCard } from './SpotlightCard';

function ProjectDetailCard({
  project,
  index,
  isActive,
  onActivate,
  liveDemoLabel,
  githubLabel,
  statusOnlineLabel,
  statusWakingLabel,
  renderColdStartNote,
  shouldPing,
}) {
  const cardRef = useRef(null);
  const liveStatus = useDeploymentStatus(project.liveUrl, shouldPing);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onActivate(index);
          }
        }
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [index, onActivate]);

  return (
    <div ref={cardRef} className="flex min-h-[340px] items-center py-2">
      <SpotlightCard
        cursorLabel="View"
        className={`w-full rounded-2xl border bg-surface-light p-7 transition-colors duration-300 dark:bg-surface-dark ${
          isActive
            ? 'border-accent-light/45 dark:border-accent-darkEnd/45'
            : 'border-line-light opacity-75 hover:opacity-100 dark:border-line-dark'
        }`}
      >
        <article>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs tracking-wider text-accent-light dark:text-accent-darkText">
              {project.index}
            </span>
            <LiveStatusBadge
              status={liveStatus}
              onlineLabel={statusOnlineLabel}
              wakingLabel={statusWakingLabel}
            />
          </div>

          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink-light dark:text-ink-dark">
            {project.title}
          </h3>

          <p className="mt-3 text-[0.95rem] leading-[1.65] text-muted-light dark:text-muted-dark">
            {project.summary}
          </p>

          <ul
            className="mt-5 flex flex-wrap gap-2"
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

          <div className="mt-6 flex flex-wrap items-center gap-3">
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
          </div>

          {project.hasRenderColdStart ? (
            <p className="mt-2.5 text-xs text-muted-light dark:text-muted-dark">
              {renderColdStartNote}
            </p>
          ) : null}

          <p className="mt-4 border-t border-line-light pt-3 font-mono text-xs text-muted-light dark:border-line-dark dark:text-muted-dark">
            {project.note}
          </p>
        </article>
      </SpotlightCard>
    </div>
  );
}

/**
 * Code-split desktop pinned scroll storytelling stage for Projects.
 * Sticky browser-frame stage swaps crossfaded project previews while scrolling
 * through the project cards, with a "01 / 03" progress indicator.
 */
export default function PinnedProjectStage({
  projects,
  shouldPing,
  tiltEnabled,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const activeProject = projects.items[activeIndex] || projects.items[0];
  const totalCount = String(projects.items.length).padStart(2, '0');
  const activeCount = String(activeIndex + 1).padStart(2, '0');

  return (
    <div className="grid grid-cols-12 items-start gap-10">
      {/* Left: Sticky mockup stage */}
      <div className="sticky top-24 col-span-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs tracking-wider text-accent-light dark:text-accent-darkText">
            {activeCount} / {totalCount}
          </span>

          <div className="flex items-center gap-1" role="tablist" aria-label="Select project preview">
            {projects.items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Preview ${item.title}`}
                onClick={() => setActiveIndex(idx)}
                className="flex h-6 min-w-[24px] items-center justify-center px-1"
              >
                <span
                  aria-hidden="true"
                  className={`block h-1.5 rounded-full transition-all duration-200 ${
                    idx === activeIndex
                      ? 'accent-gradient-bg w-6'
                      : 'w-2.5 bg-ink-light/20 hover:bg-ink-light/40 dark:bg-white/20 dark:hover:bg-white/40'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <a
          href={activeProject.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-label="Open"
          className="block rounded-xl"
        >
          <span className="sr-only">Open {activeProject.title} live demo: </span>
          {prefersReducedMotion ? (
            <BrowserFrame
              project={activeProject}
              tiltEnabled={false}
              previewComingSoonLabel={projects.previewComingSoonLabel}
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <BrowserFrame
                  project={activeProject}
                  tiltEnabled={tiltEnabled}
                  previewComingSoonLabel={projects.previewComingSoonLabel}
                />
              </motion.div>
            </AnimatePresence>
          )}
        </a>

        <p className="font-mono text-xs text-muted-light dark:text-muted-dark">
          {activeProject.title} — {activeProject.displayUrl}
        </p>
      </div>

      {/* Right: Scroll-driven project cards */}
      <div className="col-span-6 space-y-8 py-2">
        {projects.items.map((project, index) => (
          <ProjectDetailCard
            key={project.id}
            project={project}
            index={index}
            isActive={index === activeIndex}
            onActivate={setActiveIndex}
            liveDemoLabel={projects.liveDemoLabel}
            githubLabel={projects.githubLabel}
            statusOnlineLabel={projects.statusOnlineLabel}
            statusWakingLabel={projects.statusWakingLabel}
            renderColdStartNote={projects.renderColdStartNote}
            shouldPing={shouldPing}
          />
        ))}
      </div>
    </div>
  );
}
