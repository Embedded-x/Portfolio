import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Code2,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Search,
  SunMoon,
  Terminal,
  X,
} from 'lucide-react';

/**
 * Keyboard-accessible Command Palette modal (Ctrl/Cmd + K).
 * Supports jumping to sections, opening profiles, toggling theme,
 * downloading resume, and launching Terminal mode.
 */
export function CommandPalette({
  isOpen,
  onClose,
  config,
  navLinks,
  extraSections,
  socials,
  onToggleTheme,
  onOpenTerminal,
  terminalEnabled = true,
  resumeUrl,
  resumeFileName,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const previousFocusRef = useRef(null);

  const allItems = useMemo(() => {
    const sectionItems = [...navLinks, ...extraSections].map((sec) => ({
      id: `section-${sec.id}`,
      group: config.groups.sections,
      label: sec.label,
      hint: `#${sec.id}`,
      icon: ArrowRight,
      run: () => {
        const el = document.getElementById(sec.id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    }));

    const linkIcons = {
      github: Github,
      linkedin: Linkedin,
      leetcode: Code2,
    };

    const profileItems = socials
      .filter((s) => s.id !== 'email')
      .map((s) => ({
        id: `link-${s.id}`,
        group: config.groups.links,
        label: s.label,
        hint: 'External',
        icon: linkIcons[s.id] || ExternalLink,
        run: () => {
          window.open(s.href, '_blank', 'noopener,noreferrer');
        },
      }));

    const actionItems = [
      ...(terminalEnabled
        ? [
            {
              id: 'action-terminal',
              group: config.groups.actions,
              label: config.actions.openTerminal,
              hint: '`',
              icon: Terminal,
              run: () => onOpenTerminal(),
            },
          ]
        : []),
      {
        id: 'action-theme',
        group: config.groups.actions,
        label: config.actions.toggleTheme,
        hint: 'Theme',
        icon: SunMoon,
        run: (event) => onToggleTheme(event),
      },
      {
        id: 'action-resume',
        group: config.groups.actions,
        label: config.actions.downloadResume,
        hint: 'PDF',
        icon: Download,
        run: () => {
          const link = document.createElement('a');
          link.href = resumeUrl;
          link.download = resumeFileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },
    ];

    return [...sectionItems, ...profileItems, ...actionItems];
  }, [
    config,
    navLinks,
    extraSections,
    socials,
    onToggleTheme,
    onOpenTerminal,
    terminalEnabled,
    resumeUrl,
    resumeFileName,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (previousFocusRef.current instanceof HTMLElement) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const executeItem = (item, event) => {
    onClose();
    item.run(event);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (filteredItems.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredItems[activeIndex];
      if (target) executeItem(target, event);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[14vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-line-light bg-surface-light shadow-2xl dark:border-line-dark dark:bg-surface-dark">
        <div className="flex items-center gap-3 border-b border-line-light px-4 py-3 dark:border-line-dark">
          <Search
            className="h-4 w-4 shrink-0 text-muted-light dark:text-muted-dark"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={config.placeholder}
            aria-label={config.placeholder}
            className="w-full bg-transparent text-sm text-ink-light placeholder:text-muted-light focus:outline-none dark:text-ink-dark dark:placeholder:text-muted-dark"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-line-light text-muted-light hover:text-ink-light dark:border-line-dark dark:text-muted-dark dark:hover:text-ink-dark"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <ul
          role="listbox"
          aria-label="Available commands"
          className="max-h-72 overflow-y-auto p-2"
        >
          {filteredItems.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-light dark:text-muted-dark">
              {config.emptyLabel}
            </li>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={(event) => executeItem(item, event)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-accent-light/10 text-accent-light dark:bg-accent-dark/15 dark:text-accent-darkText'
                        : 'text-ink-light hover:bg-canvas-light dark:text-ink-dark dark:hover:bg-canvas-dark/60'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="font-medium">{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-light dark:text-muted-dark">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line-light px-4 py-2 font-mono text-[11px] text-muted-light dark:border-line-dark dark:text-muted-dark">
          <span>↑↓ navigate · ↵ select</span>
          <span>{config.shortcutHint}</span>
        </div>
      </div>
    </div>
  );
}
