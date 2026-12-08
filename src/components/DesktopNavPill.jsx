import { motion, useReducedMotion } from 'framer-motion';

/**
 * Desktop navigation links with Framer Motion layoutId sliding active pill.
 * Code-split so mobile viewports do not load Framer Motion on initial paint.
 */
export default function DesktopNavPill({ links, activeId }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <ul className="flex items-center gap-1">
      {links.map((link) => {
        const isActive = activeId === link.id;
        return (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              aria-current={isActive ? 'location' : undefined}
              className={`relative inline-block rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'text-accent-light dark:text-accent-darkText'
                  : 'text-muted-light hover:text-ink-light dark:text-muted-dark dark:hover:text-ink-dark'
              }`}
            >
              {isActive ? (
                prefersReducedMotion ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-md border border-accent-light/25 bg-accent-light/10 dark:border-accent-darkEnd/25 dark:bg-accent-dark/10"
                  />
                ) : (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-md border border-accent-light/25 bg-accent-light/10 dark:border-accent-darkEnd/25 dark:bg-accent-dark/10"
                  />
                )
              ) : null}
              <span>{link.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
