import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ProjectCard } from '../components/ProjectCard';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';

const PinnedProjectStage = lazy(() => import('../components/PinnedProjectStage'));

/**
 * Showpiece Projects section:
 * - Desktop (lg+, >= 1024px): code-split pinned scroll storytelling stage.
 * - Mobile / Tablet (< 1024px): clean stacked ProjectCard list (never fetches desktop stage).
 * Defers deployment status pings until the section approaches the viewport.
 */
export function Projects({ projects, tiltEnabled = true }) {
  const sectionRef = useRef(null);
  const [shouldPing, setShouldPing] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(mq.matches);
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldPing(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPing(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={projects.id}
      ref={sectionRef}
      className="section-fade-divider relative py-8 md:py-12"
    >
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading
          label={projects.label}
          title={projects.heading}
          subtitle={projects.subheading}
        />

        {isDesktop ? (
          <Suspense
            fallback={
              <div className="space-y-6">
                {projects.items.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    liveDemoLabel={projects.liveDemoLabel}
                    githubLabel={projects.githubLabel}
                    previewComingSoonLabel={projects.previewComingSoonLabel}
                    statusOnlineLabel={projects.statusOnlineLabel}
                    statusWakingLabel={projects.statusWakingLabel}
                    renderColdStartNote={projects.renderColdStartNote}
                    shouldPing={shouldPing}
                    tiltEnabled={tiltEnabled}
                  />
                ))}
              </div>
            }
          >
            <PinnedProjectStage
              projects={projects}
              shouldPing={shouldPing}
              tiltEnabled={tiltEnabled}
            />
          </Suspense>
        ) : (
          <div className="space-y-6">
            {projects.items.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08}>
                <ProjectCard
                  project={project}
                  liveDemoLabel={projects.liveDemoLabel}
                  githubLabel={projects.githubLabel}
                  previewComingSoonLabel={projects.previewComingSoonLabel}
                  statusOnlineLabel={projects.statusOnlineLabel}
                  statusWakingLabel={projects.statusWakingLabel}
                  renderColdStartNote={projects.renderColdStartNote}
                  shouldPing={shouldPing}
                  tiltEnabled={false}
                />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={0.12}>
          <div className="mt-10">
            <a
              href={projects.moreLink.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="Open"
              className="group inline-flex items-center gap-1.5 font-mono text-sm font-medium text-accent-light underline-offset-4 hover:underline dark:text-accent-darkText"
            >
              <span>{projects.moreLink.label}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
