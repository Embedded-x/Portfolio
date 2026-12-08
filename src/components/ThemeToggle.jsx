import { Moon, Sun } from 'lucide-react';

/**
 * Accessible light/dark theme toggle button.
 * Passes the click event up so App can run a circular View Transition from the button origin.
 */
export function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line-light bg-surface-light/80 text-ink-light transition-colors hover:border-accent-light/50 dark:border-line-dark dark:bg-surface-dark/80 dark:text-ink-dark dark:hover:border-accent-darkEnd/50"
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
