import { Suspense, lazy, useEffect, useState } from 'react';
import { Command, Download, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

const DesktopNavPill = lazy(() => import('./DesktopNavPill'));

/**
 * Sticky navbar: transparent at the top of the page, transitions to a
 * blurred-backdrop header with a 1px border after scrolling.
 * Desktop (>= 768px) renders the code-split Framer Motion layoutId pill.
 */
export function Navbar({
  name,
  links,
  resumeLabel,
  resumeUrl,
  resumeFileName,
  commandHint,
  onOpenCommandPalette,
  theme,
  onToggleTheme,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mq.matches);
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const sectionIds = links.map((link) => link.id);
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    const onScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 18);

      if (sections.length === 0) return;
      const offset = 140;

      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      let current = '';
      for (const section of sections) {
        if (section.offsetTop - offset <= scrollY) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    const raf = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [links]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'border-b border-line-light bg-canvas-light/85 backdrop-blur-md dark:border-line-dark dark:bg-canvas-dark/80'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-base font-bold tracking-tight text-ink-light transition-colors hover:text-accent-light dark:text-ink-dark dark:hover:text-accent-darkText sm:text-lg"
        >
          {name}
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-4 md:flex">
          {isDesktop ? (
            <Suspense
              fallback={
                <ul className="flex items-center gap-1">
                  {links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={`#${link.id}`}
                        className="inline-block rounded-md px-3 py-1.5 text-sm font-medium text-muted-light dark:text-muted-dark"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              }
            >
              <DesktopNavPill links={links} activeId={activeId} />
            </Suspense>
          ) : null}

          <div className="flex items-center gap-2 border-l border-line-light pl-4 dark:border-line-dark">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Open command palette (Ctrl+K)"
              className="hidden h-9 items-center gap-1.5 rounded-md border border-line-light bg-surface-light/80 px-2.5 font-mono text-xs text-muted-light transition-colors hover:border-accent-light/50 hover:text-ink-light dark:border-line-dark dark:bg-surface-dark/80 dark:text-muted-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-ink-dark lg:inline-flex"
            >
              <Command className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Open command palette </span>
              <span>{commandHint}</span>
            </button>

            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            <a
              href={resumeUrl}
              download={resumeFileName}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-light bg-surface-light/80 px-3 text-sm font-medium text-ink-light transition-colors hover:border-accent-light/50 hover:text-accent-light dark:border-line-dark dark:bg-surface-dark/80 dark:text-ink-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{resumeLabel}</span>
            </a>
          </div>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-light bg-surface-light/80 text-ink-light dark:border-line-dark dark:bg-surface-dark/80 dark:text-ink-dark"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile"
          className="border-t border-line-light bg-canvas-light/95 px-4 py-4 backdrop-blur-md dark:border-line-dark dark:bg-canvas-dark/95 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {links.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-light/10 text-accent-light dark:bg-accent-dark/15 dark:text-accent-darkText'
                        : 'text-muted-light hover:text-ink-light dark:text-muted-dark dark:hover:text-ink-dark'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 border-t border-line-light pt-3 dark:border-line-dark">
            <a
              href={resumeUrl}
              download={resumeFileName}
              onClick={() => setMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-line-light bg-surface-light px-4 py-2 text-sm font-medium text-ink-light dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{resumeLabel}</span>
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
