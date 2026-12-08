import {
  ArrowDownRight,
  Braces,
  Code2,
  Cpu,
  Database,
  Download,
  GitBranch,
  Globe,
  Layers,
  Network,
  Server,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';
import { HeroWorkspacePanel } from '../components/HeroWorkspacePanel';
import { MagneticButton } from '../components/MagneticButton';
import { SocialLinks } from '../components/SocialLinks';

const MARQUEE_ICON_MAP = {
  React: Layers,
  'Node.js': Server,
  FastAPI: Zap,
  MongoDB: Database,
  Docker: Cpu,
  Python: Terminal,
  'C++': Code2,
  'Gemini API': Sparkles,
  'OpenRouter API': Network,
  'Express.js': Workflow,
  MySQL: Table2,
  Vite: Zap,
  JavaScript: Braces,
  Git: GitBranch,
};

function MarqueeRow({ items, direction = 'left' }) {
  const animClass = direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right';

  return (
    <div className={animClass}>
      {[0, 1].map((dup) => (
        <ul
          key={dup}
          aria-hidden={dup === 1}
          className="flex shrink-0 items-center gap-8 pr-8 font-mono text-sm tracking-wide text-ink-light/60 dark:text-ink-dark/60"
        >
          {items.map((tech) => {
            const Icon = MARQUEE_ICON_MAP[tech] || Globe;
            return (
              <li key={`${dup}-${tech}`} className="inline-flex items-center gap-2.5">
                <Icon
                  className="h-3.5 w-3.5 text-accent-light/80 dark:text-accent-darkText/80"
                  aria-hidden="true"
                />
                <span>{tech}</span>
                <span
                  aria-hidden="true"
                  className="ml-4 h-1 w-1 rounded-full bg-ink-light/25 dark:bg-ink-dark/25"
                />
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}

/**
 * Developer-workspace Hero:
 * Left: CSS-masked word-by-word headline with shimmer accent, role, magnetic CTAs, social links.
 * Right: Live Workspace panel (real LeetCode + GitHub data, 3D tilt & floating chips).
 * Bottom: dual opposite-direction tech marquee + animated scroll cue.
 */
export function Hero({ hero, meta, socials, leetCodeState, gitHubState, tiltEnabled }) {
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  return (
    <section
      id="top"
      className="section-fade-divider relative overflow-x-clip pb-8 pt-10 md:pb-12 md:pt-14"
    >
      <div className="relative mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Identity & CTAs */}
          <div className="min-w-0 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-line-light bg-surface-light/90 px-3 py-1 dark:border-line-dark dark:bg-surface-dark/90">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {!reducedMotion ? (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                ) : null}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              </span>
              <span className="font-mono text-xs text-ink-light dark:text-ink-dark">
                {hero.status}
              </span>
            </div>

            <h1 className="mt-6 font-display text-[clamp(2.75rem,7.2vw,5.75rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-ink-light dark:text-ink-dark">
              {hero.nameParts.map((word, index) => {
                const isHighlighted = index === hero.highlightedWordIndex;
                return (
                  <span key={word}>
                    <span className="inline-block overflow-hidden align-bottom">
                      <span
                        style={!reducedMotion ? { animationDelay: `${index * 80}ms` } : undefined}
                        className={`inline-block ${!reducedMotion ? 'animate-hero-word' : ''} ${
                          isHighlighted ? 'hero-shimmer-word' : ''
                        }`}
                      >
                        {word}
                      </span>
                    </span>
                    {index < hero.nameParts.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </h1>

            <p className="mt-5 max-w-xl font-display text-xl font-semibold leading-snug tracking-[-0.015em] text-ink-light dark:text-ink-dark sm:text-2xl">
              {hero.role}
            </p>

            <p className="mt-3 max-w-lg text-base leading-[1.65] text-muted-light dark:text-muted-dark">
              {hero.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <MagneticButton>
                <a
                  href={hero.primaryCta.href}
                  className="accent-gradient-bg group inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 dark:text-[#042420]"
                >
                  <span>{hero.primaryCta.label}</span>
                  <ArrowDownRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </MagneticButton>

              <MagneticButton>
                <a
                  href={meta.resumeUrl}
                  download={meta.resumeFileName}
                  className="inline-flex items-center gap-2 rounded-lg border border-line-light bg-surface-light px-5 py-3 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{hero.secondaryCta.label}</span>
                </a>
              </MagneticButton>
            </div>

            <div className="mt-7">
              <SocialLinks items={socials} />
            </div>
          </div>

          {/* Right column: Live Workspace panel */}
          <div className="min-w-0 lg:col-span-5">
            <HeroWorkspacePanel
              panelConfig={hero.workspacePanel}
              currently={hero.currently}
              leetCodeState={leetCodeState}
              gitHubState={gitHubState}
              tiltEnabled={tiltEnabled}
            />
          </div>
        </div>

        {/* Dual opposite-direction tech marquee */}
        <div className="mt-8 border-t border-line-light pt-5 dark:border-line-dark md:mt-10">
          {reducedMotion ? (
            <ul className="flex flex-wrap gap-x-6 gap-y-2.5 font-mono text-sm text-ink-light/65 dark:text-ink-dark/65">
              {[...hero.marqueeRowOne, ...hero.marqueeRowTwo].map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          ) : (
            <div className="marquee-wrapper space-y-2.5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
              <MarqueeRow items={hero.marqueeRowOne} direction="left" />
              <MarqueeRow items={hero.marqueeRowTwo} direction="right" />
            </div>
          )}
        </div>

        {/* Scroll cue */}
        <div className="mt-6 flex items-center gap-3 md:mt-7">
          <div className="relative h-8 w-[1px] overflow-hidden bg-line-light dark:bg-line-dark">
            <span
              aria-hidden="true"
              className="animate-scroll-cue accent-gradient-bg absolute inset-x-0 top-0 h-4 w-full"
            />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-light dark:text-muted-dark">
            {hero.scrollLabel}
          </span>
        </div>
      </div>
    </section>
  );
}
