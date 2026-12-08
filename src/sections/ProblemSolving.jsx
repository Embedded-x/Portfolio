import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { SubmissionHeatmap } from '../components/SubmissionHeatmap';

function formatSnapshotDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Dynamic LeetCode section with animated count-up numbers, animated stacked
 * difficulty bar, and interactive 6-month heatmap tooltips.
 */
export function ProblemSolving({ problemSolving, leetCodeState }) {
  const barRef = useRef(null);
  const [barVisible, setBarVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  });

  useEffect(() => {
    if (barVisible) return;
    const el = barRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setBarVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBarVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [barVisible]);

  const { status, data } = leetCodeState;
  const { leetcodeConfig, statLabels, difficultyLabels } = problemSolving;

  const hasValidData = (status === 'live' || status === 'snapshot') && Boolean(data);
  const total = hasValidData ? data.totalSolved : 0;
  const easyPct = total > 0 ? (data.easySolved / total) * 100 : 0;
  const mediumPct = total > 0 ? (data.mediumSolved / total) * 100 : 0;
  const hardPct = total > 0 ? (data.hardSolved / total) * 100 : 0;

  return (
    <section id={problemSolving.id} className="section-fade-divider relative py-8 md:py-12">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <SectionHeading
          label={problemSolving.label}
          title={problemSolving.heading}
          subtitle={problemSolving.languageNote}
        />

        <Reveal>
          <div className="hover-tile rounded-2xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark sm:p-7">
            {status === 'loading' ? (
              <div aria-busy="true" aria-label="Loading LeetCode statistics" className="space-y-5">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-line-light bg-canvas-light p-4 dark:border-line-dark dark:bg-canvas-dark"
                    >
                      <div className="h-3 w-20 animate-pulse rounded bg-ink-light/10 dark:bg-white/10" />
                      <div className="mt-3 h-6 w-24 animate-pulse rounded bg-ink-light/10 dark:bg-white/10" />
                    </div>
                  ))}
                </div>
                <div className="h-3 w-full animate-pulse rounded-full bg-ink-light/10 dark:bg-white/10" />
              </div>
            ) : null}

            {hasValidData ? (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {status === 'live' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        {problemSolving.liveIndicatorLabel}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-muted-light dark:text-muted-dark">
                        {problemSolving.snapshotPrefix} {formatSnapshotDate(data.fetchedAt)}
                      </span>
                    )}
                  </div>

                  <a
                    href={leetcodeConfig.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-label="Open"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-light bg-canvas-light px-3.5 py-2 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
                  >
                    <span>{problemSolving.ctaLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                    <dt className="text-xs text-muted-light dark:text-muted-dark">
                      {statLabels.totalSolved}
                    </dt>
                    <dd className="mt-1 font-mono text-xl font-medium text-ink-light dark:text-ink-dark">
                      <AnimatedCounter value={data.totalSolved} />
                    </dd>
                  </div>

                  <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                    <dt className="text-xs text-muted-light dark:text-muted-dark">
                      {statLabels.split}
                    </dt>
                    <dd className="mt-1 font-mono text-base font-medium text-ink-light dark:text-ink-dark sm:text-lg">
                      <AnimatedCounter value={data.easySolved} /> /{' '}
                      <AnimatedCounter value={data.mediumSolved} /> /{' '}
                      <AnimatedCounter value={data.hardSolved} />
                    </dd>
                  </div>

                  {Number.isFinite(data.totalActiveDays) ? (
                    <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                      <dt className="text-xs text-muted-light dark:text-muted-dark">
                        {statLabels.activeDays}
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-medium text-ink-light dark:text-ink-dark">
                        <AnimatedCounter value={data.totalActiveDays} />
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                      <dt className="text-xs text-muted-light dark:text-muted-dark">
                        {statLabels.language}
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-medium text-ink-light dark:text-ink-dark">
                        {leetcodeConfig.language}
                      </dd>
                    </div>
                  )}

                  {Number.isFinite(data.streak) ? (
                    <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                      <dt className="text-xs text-muted-light dark:text-muted-dark">
                        {statLabels.streak}
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-medium text-ink-light dark:text-ink-dark">
                        <AnimatedCounter
                          value={data.streak}
                          suffix={` ${statLabels.daysUnit}`}
                        />
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-line-light bg-canvas-light px-4 py-3.5 dark:border-line-dark dark:bg-canvas-dark">
                      <dt className="text-xs text-muted-light dark:text-muted-dark">
                        {statLabels.language}
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-medium text-ink-light dark:text-ink-dark">
                        {leetcodeConfig.language}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="mt-5" ref={barRef}>
                  <div
                    className="flex h-3 w-full overflow-hidden rounded-full bg-canvas-light dark:bg-canvas-dark"
                    role="img"
                    aria-label={`Difficulty breakdown: ${data.easySolved} Easy, ${data.mediumSolved} Medium, ${data.hardSolved} Hard`}
                  >
                    <div
                      style={{
                        width: barVisible ? `${easyPct}%` : '0%',
                        transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="h-full bg-[#0F766E] dark:bg-[#34D399]"
                    />
                    <div
                      style={{
                        width: barVisible ? `${mediumPct}%` : '0%',
                        transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
                      }}
                      className="h-full bg-[#059669] dark:bg-[#14B8A6]"
                    />
                    <div
                      style={{
                        width: barVisible ? `${hardPct}%` : '0%',
                        transition: 'width 680ms cubic-bezier(0.22, 1, 0.36, 1) 160ms',
                      }}
                      className="h-full bg-[#99F6E4] dark:bg-[#115E59]"
                    />
                  </div>

                  <ul className="mt-3 flex flex-wrap items-center gap-5 font-mono text-xs text-muted-light dark:text-muted-dark">
                    <li className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-sm bg-[#0F766E] dark:bg-[#34D399]"
                      />
                      <span>
                        {difficultyLabels.easy} {data.easySolved}
                      </span>
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-sm bg-[#059669] dark:bg-[#14B8A6]"
                      />
                      <span>
                        {difficultyLabels.medium} {data.mediumSolved}
                      </span>
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-sm bg-[#99F6E4] dark:bg-[#115E59]"
                      />
                      <span>
                        {difficultyLabels.hard} {data.hardSolved}
                      </span>
                    </li>
                  </ul>
                </div>

                {data.submissionCalendar ? (
                  <SubmissionHeatmap
                    calendar={data.submissionCalendar}
                    title={problemSolving.heatmapTitle}
                    lessLabel={problemSolving.heatmapLessLabel}
                    moreLabel={problemSolving.heatmapMoreLabel}
                    months={6}
                  />
                ) : null}
              </>
            ) : null}

            {status === 'unavailable' ? (
              <div className="flex items-center justify-between gap-4">
                <a
                  href={leetcodeConfig.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Open"
                  className="accent-gradient-bg inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 dark:text-[#042420]"
                >
                  <span>{problemSolving.ctaLabel}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
