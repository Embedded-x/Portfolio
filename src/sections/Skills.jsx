import { useEffect, useState } from 'react';
import {
  Binary,
  Bot,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Github,
  Globe,
  Layers,
  MessageSquareCode,
  Network,
  Package,
  Palette,
  Puzzle,
  Send,
  Server,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
  Zap,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';

const SKILL_ICON_MAP = {
  Python: Terminal,
  C: Cpu,
  'C++': Code2,
  JavaScript: Braces,
  HTML: Globe,
  CSS: Palette,
  React: Layers,
  Vite: Zap,
  'Node.js': Server,
  'Express.js': Workflow,
  'REST APIs': Network,
  Axios: Send,
  MongoDB: Database,
  MySQL: Table2,
  LLMs: Bot,
  'Google Gemini API': Sparkles,
  'OpenRouter API': Network,
  'Prompt Engineering': MessageSquareCode,
  Git: GitBranch,
  GitHub: Github,
  'VS Code': FileCode2,
  npm: Package,
  Postman: Send,
  'Data Structures & Algorithms': Binary,
  'Problem Solving': Puzzle,
};

function OrbitView({ groups }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeGroup = groups[selectedIdx] || groups[0];

  return (
    <div className="grid items-center gap-8 rounded-2xl border border-line-light bg-surface-light p-6 dark:border-line-dark dark:bg-surface-dark lg:grid-cols-12">
      {/* Category selector list */}
      <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Skill categories">
        {groups.map((group, idx) => {
          const isSelected = idx === selectedIdx;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIdx(idx)}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left transition-colors ${
                isSelected
                  ? 'border-accent-light/50 bg-accent-light/10 text-accent-light dark:border-accent-darkEnd/50 dark:bg-accent-dark/15 dark:text-accent-darkText'
                  : 'border-line-light bg-canvas-light text-ink-light hover:border-accent-light/30 dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:hover:border-accent-darkEnd/30'
              }`}
            >
              <span className="font-mono text-xs uppercase tracking-wider">{group.category}</span>
              <span className="font-mono text-[11px] opacity-75">{group.items.length}</span>
            </button>
          );
        })}
      </div>

      {/* Orbital ring stage */}
      <div className="relative flex min-h-[300px] items-center justify-center lg:col-span-7">
        {/* Outer & inner rings */}
        <div
          aria-hidden="true"
          className="absolute h-64 w-64 rounded-full border border-dashed border-line-light dark:border-line-dark sm:h-72 sm:w-72"
        />
        <div
          aria-hidden="true"
          className="absolute h-40 w-40 rounded-full border border-line-light dark:border-line-dark"
        />

        {/* Center category hub */}
        <div className="z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full border border-accent-light/40 bg-canvas-light p-3 text-center shadow-sm dark:border-accent-darkEnd/40 dark:bg-canvas-dark">
          <span className="font-mono text-[10px] uppercase tracking-wider text-accent-light dark:text-accent-darkText">
            0{selectedIdx + 1}
          </span>
          <span className="mt-1 font-display text-xs font-bold leading-tight text-ink-light dark:text-ink-dark">
            {activeGroup.category}
          </span>
        </div>

        {/* Positioned skill nodes around the ring */}
        {activeGroup.items.map((item, idx) => {
          const Icon = SKILL_ICON_MAP[item] || Code2;
          const angle = (idx / activeGroup.items.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 120;
          const x = Math.round(Math.cos(angle) * radius);
          const y = Math.round(Math.sin(angle) * radius);

          return (
            <div
              key={`${activeGroup.id}-${item}`}
              style={{ transform: `translate3d(${x}px, ${y}px, 0)` }}
              className="absolute z-20 inline-flex items-center gap-1.5 rounded-full border border-line-light bg-surface-light px-3 py-1.5 font-mono text-xs font-medium text-ink-light shadow-sm dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0 text-accent-light dark:text-accent-darkText"
                aria-hidden="true"
              />
              <span>{item}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Technical skills section with a "Grid | Orbit" toggle.
 * In Grid view, hovering a category illuminates every chip inside that category.
 */
export function Skills({ skills }) {
  const [viewMode, setViewMode] = useState('grid');
  const [isDesktopUp, setIsDesktopUp] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktopUp(mq.matches);
    const onChange = (e) => setIsDesktopUp(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveMode = isDesktopUp ? viewMode : 'grid';

  return (
    <section id={skills.id} className="section-fade-divider relative py-8 md:py-12">
      <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading label={skills.label} title={skills.heading} />

          <div
            role="group"
            aria-label="Skills view mode"
            className="mb-9 hidden self-start rounded-lg border border-line-light bg-surface-light p-1 dark:border-line-dark dark:bg-surface-dark md:inline-flex"
          >
            {['grid', 'orbit'].map((mode) => {
              const isActive = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  aria-pressed={isActive}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                    isActive
                      ? 'accent-gradient-bg font-medium text-white dark:text-[#042420]'
                      : 'text-muted-light hover:text-ink-light dark:text-muted-dark dark:hover:text-ink-dark'
                  }`}
                >
                  {skills.viewModes[mode]}
                </button>
              );
            })}
          </div>
        </div>

        {effectiveMode === 'orbit' ? (
          <OrbitView groups={skills.groups} />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {skills.groups.map((group, index) => (
              <Reveal
                key={group.category}
                delay={index * 0.06}
                className={group.span || 'lg:col-span-1'}
              >
                <div className="group/cat hover-tile flex h-full flex-col justify-between rounded-xl border border-line-light bg-surface-light p-5 dark:border-line-dark dark:bg-surface-dark sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-light transition-colors group-hover/cat:text-accent-light dark:text-muted-dark dark:group-hover/cat:text-accent-darkText">
                      {group.category}
                    </h3>
                    <span className="font-mono text-[11px] text-accent-light/80 dark:text-accent-darkText/80">
                      0{index + 1}
                    </span>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((item) => {
                      const Icon = SKILL_ICON_MAP[item] || Code2;
                      return (
                        <li
                          key={item}
                          className="inline-flex items-center gap-2 rounded-lg border border-line-light bg-canvas-light px-3 py-1.5 text-sm font-medium text-ink-light transition-all duration-200 hover:-translate-y-0.5 group-hover/cat:border-accent-light/40 group-hover/cat:bg-accent-light/[0.06] group-hover/cat:text-accent-light dark:border-line-dark dark:bg-canvas-dark dark:text-ink-dark dark:group-hover/cat:border-accent-darkEnd/40 dark:group-hover/cat:bg-accent-dark/10 dark:group-hover/cat:text-accent-darkText"
                        >
                          <Icon
                            className="h-3.5 w-3.5 shrink-0 text-accent-light dark:text-accent-darkText"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
