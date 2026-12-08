import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { portfolioData } from './data/portfolio';
import { useGitHubStats } from './hooks/useGitHubStats';
import { useLeetCodeStats } from './hooks/useLeetCodeStats';
import { CommandPalette } from './components/CommandPalette';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { InteractiveBackground } from './components/InteractiveBackground';
import { IntroOverlay } from './components/IntroOverlay';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { About } from './sections/About';
import { Hero } from './sections/Hero';
import { Projects } from './sections/Projects';

const Experience = lazy(() =>
  import('./sections/Experience').then((m) => ({ default: m.Experience }))
);
const Skills = lazy(() =>
  import('./sections/Skills').then((m) => ({ default: m.Skills }))
);
const ProblemSolving = lazy(() =>
  import('./sections/ProblemSolving').then((m) => ({ default: m.ProblemSolving }))
);
const Certifications = lazy(() =>
  import('./sections/Certifications').then((m) => ({ default: m.Certifications }))
);
const Contact = lazy(() =>
  import('./sections/Contact').then((m) => ({ default: m.Contact }))
);
const TerminalModal = lazy(() => import('./components/TerminalModal'));

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const leetCodeState = useLeetCodeStats();
  const gitHubState = useGitHubStats();
  const { effects, meta } = portfolioData;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  // Listen to OS theme changes only when no explicit preference was saved
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => {
      try {
        if (!localStorage.getItem('theme')) {
          setTheme(event.matches ? 'dark' : 'light');
        }
      } catch {
        // Ignore
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Subtle page title update when tab is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      document.title = document.hidden ? meta.awayTitle : meta.defaultTitle;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [meta.awayTitle, meta.defaultTitle]);

  // Global keyboard shortcuts: Ctrl/Cmd+K (Command Palette) and backtick ` (Terminal)
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setTerminalOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (
        effects.terminal &&
        event.key === '`' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
          return;
        }
        event.preventDefault();
        setPaletteOpen(false);
        setTerminalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [effects.terminal]);

  const handleToggleTheme = useCallback((event) => {
    const applyNext = () => {
      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      !reducedMotion
    ) {
      const transition = document.startViewTransition(applyNext);
      const rect = event?.currentTarget?.getBoundingClientRect?.();
      if (rect) {
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );
        transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 420,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        });
      }
      return;
    }

    applyNext();
  }, []);

  const extraPaletteSections = [
    { id: portfolioData.problemSolving.id, label: portfolioData.problemSolving.heading },
    { id: portfolioData.certifications.id, label: portfolioData.certifications.heading },
  ];

  return (
    <div className="bg-grain relative min-h-screen overflow-x-clip bg-canvas-light text-ink-light dark:bg-canvas-dark dark:text-ink-dark">
        <IntroOverlay enabled={effects.intro} />
        <CustomCursor enabled={effects.cursor} />
        <InteractiveBackground enabled={effects.background} theme={theme} />
        <ScrollProgress />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent-light focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white dark:focus:bg-accent-dark dark:focus:text-[#042420]"
        >
          {meta.skipToContentLabel}
        </a>

        <Navbar
          name={meta.shortName}
          links={portfolioData.nav.links}
          resumeLabel={portfolioData.nav.resumeLabel}
          resumeUrl={meta.resumeUrl}
          resumeFileName={meta.resumeFileName}
          commandHint={portfolioData.nav.commandHint}
          onOpenCommandPalette={() => setPaletteOpen(true)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <CommandPalette
          isOpen={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          config={portfolioData.commandPalette}
          navLinks={portfolioData.nav.links}
          extraSections={extraPaletteSections}
          socials={portfolioData.socials}
          onToggleTheme={handleToggleTheme}
          onOpenTerminal={() => setTerminalOpen(true)}
          terminalEnabled={effects.terminal}
          resumeUrl={meta.resumeUrl}
          resumeFileName={meta.resumeFileName}
        />

        {effects.terminal ? (
          <Suspense fallback={null}>
            <TerminalModal
              isOpen={terminalOpen}
              onClose={() => setTerminalOpen(false)}
              leetCodeState={leetCodeState}
              gitHubState={gitHubState}
              onToggleTheme={handleToggleTheme}
            />
          </Suspense>
        ) : null}

        <main id="main-content" className="relative z-10">
          <Hero
            hero={portfolioData.hero}
            meta={meta}
            socials={portfolioData.socials}
            leetCodeState={leetCodeState}
            gitHubState={gitHubState}
            tiltEnabled={effects.tilt}
          />
          <About
            about={portfolioData.about}
            leetCodeState={leetCodeState}
            leetCodeUrl={portfolioData.problemSolving.leetcodeConfig.url}
          />
          <Projects projects={portfolioData.projects} tiltEnabled={effects.tilt} />
          <Suspense fallback={null}>
            <Experience experience={portfolioData.experience} />
            <Skills skills={portfolioData.skills} />
            <ProblemSolving
              problemSolving={portfolioData.problemSolving}
              leetCodeState={leetCodeState}
            />
            <Certifications data={portfolioData.certifications} />
            <Contact contact={portfolioData.contact} socials={portfolioData.socials} />
          </Suspense>
        </main>

        <Footer
          name={meta.name}
          year={meta.year}
          backToTopLabel={meta.backToTopLabel}
          builtWith={portfolioData.footer.builtWith}
          deployedLabel={portfolioData.footer.deployedLabel}
        />
      </div>
  );
}
