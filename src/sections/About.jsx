import { ArrowUpRight, Code2, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';

function formatSnapshotDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Bento-style About grid with cursor-following spotlight borders,
 * staggered entrance, and live/snapshot LeetCode tile.
 */
export function About({ about, leetCodeState, leetCodeUrl }) {
  const { tiles } = about;
  const { status, data } = leetCodeState;

  return (
    <section id={about.id} className="section-fade-divider relative py-8 md:py-12">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading label={about.label} title={about.heading} />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* Primary narrative bento card */}
          <Reveal delay={0} className="md:col-span-4 md:row-span-2">
            <SpotlightCard className="hover-tile h-full rounded-xl border border-line-light bg-surface-light p-6 dark:border-line-dark dark:bg-surface-dark sm:p-7">
              <div className="flex h-full flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-ink-light dark:text-ink-dark sm:text-2xl">
                    {about.introTitle}
                  </h3>
                  <div className="mt-4 space-y-4 text-base leading-[1.65] text-muted-light dark:text-muted-dark">
                    {about.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Education + CGPA tile */}
          <Reveal delay={0.08} className="md:col-span-2">
            <SpotlightCard className="hover-tile h-full rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark">
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-light dark:text-muted-dark">
                    {tiles.education.label}
                  </span>
                  <GraduationCap
                    className="h-4 w-4 text-accent-light dark:text-accent-darkText"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-4">
                  <p className="font-display text-base font-bold text-ink-light dark:text-ink-dark">
                    {tiles.education.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-light dark:text-muted-dark">
                    {tiles.education.subtitle}
                  </p>
                  <div className="mt-3 inline-flex items-baseline gap-2 rounded-md border border-line-light bg-canvas-light px-2.5 py-1 dark:border-line-dark dark:bg-canvas-dark">
                    <span className="font-mono text-[11px] uppercase text-muted-light dark:text-muted-dark">
                      {tiles.education.metricLabel}
                    </span>
                    <span className="font-mono text-sm font-medium text-accent-light dark:text-accent-darkText">
                      {tiles.education.metricValue}
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Focus Areas tile */}
          <Reveal delay={0.16} className="md:col-span-2">
            <SpotlightCard className="hover-tile h-full rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark">
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-light dark:text-muted-dark">
                    {tiles.focus.label}
                  </span>
                  <Sparkles
                    className="h-4 w-4 text-accent-light dark:text-accent-darkText"
                    aria-hidden="true"
                  />
                </div>
                <ul className="mt-4 space-y-2">
                  {tiles.focus.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm font-medium text-ink-light dark:text-ink-dark"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-light dark:bg-accent-darkText"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Location tile */}
          <Reveal delay={0.24} className="md:col-span-3">
            <SpotlightCard className="hover-tile h-full rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark">
              <div className="flex h-full items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-light dark:text-muted-dark">
                    {tiles.location.label}
                  </span>
                  <p className="mt-1.5 font-display text-lg font-bold text-ink-light dark:text-ink-dark">
                    {tiles.location.value}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-light dark:text-muted-dark">
                    {tiles.location.note}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-light bg-canvas-light text-accent-light dark:border-line-dark dark:bg-canvas-dark dark:text-accent-darkText">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Dynamic LeetCode tile */}
          <Reveal delay={0.32} className="md:col-span-3">
            <SpotlightCard
              cursorLabel="Open"
              className="hover-tile h-full rounded-xl border border-line-light bg-surface-light dark:border-line-dark dark:bg-surface-dark"
            >
              <a
                href={leetCodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-center justify-between gap-4 p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-muted-light dark:text-muted-dark">
                      {tiles.leetcode.label}
                    </span>
                    {status === 'live' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        Live
                      </span>
                    ) : null}
                    {status === 'snapshot' && data?.fetchedAt ? (
                      <span className="font-mono text-[10px] text-muted-light dark:text-muted-dark">
                        Updated {formatSnapshotDate(data.fetchedAt)}
                      </span>
                    ) : null}
                  </div>

                  {status === 'loading' ? (
                    <div
                      className="mt-2.5 space-y-2"
                      aria-busy="true"
                      aria-label="Loading LeetCode stats"
                    >
                      <div className="h-5 w-44 animate-pulse rounded bg-ink-light/10 dark:bg-white/10" />
                      <div className="h-3 w-24 animate-pulse rounded bg-ink-light/10 dark:bg-white/10" />
                    </div>
                  ) : null}

                  {(status === 'live' || status === 'snapshot') && data ? (
                    <>
                      <p className="mt-1.5 font-display text-lg font-bold text-ink-light dark:text-ink-dark">
                        <span className="font-mono text-accent-light dark:text-accent-darkText">
                          <AnimatedCounter value={data.totalSolved} suffix="+" />
                        </span>{' '}
                        {tiles.leetcode.suffixTemplate}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-light dark:text-muted-dark">
                        {tiles.leetcode.languageNote}
                      </p>
                    </>
                  ) : null}

                  {status === 'unavailable' ? (
                    <p className="mt-1.5 text-sm font-medium text-ink-light dark:text-ink-dark">
                      {tiles.leetcode.fallbackText}
                    </p>
                  ) : null}
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-light bg-canvas-light text-muted-light transition-colors group-hover:border-accent-light/40 group-hover:text-accent-light dark:border-line-dark dark:bg-canvas-dark dark:text-muted-dark dark:group-hover:border-accent-darkEnd/40 dark:group-hover:text-accent-darkText">
                  {status === 'unavailable' ? (
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
              </a>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
