import { Code2, Github, Linkedin, Mail } from 'lucide-react';

const ICON_MAP = {
  github: Github,
  linkedin: Linkedin,
  leetcode: Code2,
  email: Mail,
};

/**
 * Renders profile icon links with subtle CSS hover lift (disabled under reduced motion).
 * Uses lucide-react Code2 for LeetCode rather than an official logo.
 */
export function SocialLinks({ items, showLabels = false, className = '' }) {
  return (
    <ul className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {items.map((item) => {
        const Icon = ICON_MAP[item.id] || Code2;
        const isExternal = item.href.startsWith('http');

        return (
          <li key={item.id}>
            <a
              href={item.href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              aria-label={item.label}
              title={item.label}
              data-cursor-label={isExternal ? 'Open' : undefined}
              className={`inline-flex items-center justify-center rounded-lg border border-line-light bg-surface-light text-muted-light transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-light/50 hover:text-accent-light motion-reduce:hover:translate-y-0 dark:border-line-dark dark:bg-surface-dark dark:text-muted-dark dark:hover:border-accent-darkEnd/50 dark:hover:text-accent-darkText ${
                showLabels ? 'gap-2 px-3.5 py-2 text-sm font-medium' : 'h-10 w-10'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {showLabels ? <span>{item.label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
