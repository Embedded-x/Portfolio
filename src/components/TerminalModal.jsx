import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { formatRelativeTime, isWithinDays } from '../hooks/useGitHubStats';

/**
 * Code-split interactive developer terminal overlay.
 * Opened via backtick (`) or the Command Palette.
 * All outputs come strictly from portfolioData and live LeetCode/GitHub hooks.
 */
export default function TerminalModal({
  isOpen,
  onClose,
  leetCodeState,
  gitHubState,
  onToggleTheme,
}) {
  const { terminal, meta, hero, about, projects, skills, contact, socials } = portfolioData;

  const [history, setHistory] = useState(() =>
    terminal.welcomeLines.map((text, idx) => ({ id: `init-${idx}`, type: 'output', text }))
  );
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [input, setInput] = useState('');

  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (previousFocusRef.current instanceof HTMLElement) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!outputRef.current) return;
    outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [history, isOpen]);

  if (!isOpen) return null;

  const appendLines = (cmd, lines) => {
    setHistory((prev) => [
      ...prev,
      { id: `cmd-${Date.now()}-${Math.random()}`, type: 'command', text: cmd },
      ...lines.map((line, i) => ({
        id: `out-${Date.now()}-${i}-${Math.random()}`,
        type: 'output',
        text: line,
      })),
    ]);
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    setCommandHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);
    setInput('');

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit' || cmd === 'close') {
      onClose();
      return;
    }

    if (cmd === 'help') {
      appendLines(trimmed, [
        'Available commands:',
        '  help       List available commands',
        '  whoami     Identity, education & current focus',
        '  projects   List deployed projects and URLs',
        '  skills     List technical skill groups',
        '  leetcode   Show live/snapshot LeetCode metrics',
        '  github     Show live GitHub stats & latest push',
        '  contact    Email & profile links',
        '  resume     Download resume PDF',
        '  theme      Toggle dark / light mode',
        '  clear      Clear terminal output',
        '  exit       Close terminal (or press Esc)',
      ]);
      return;
    }

    if (cmd === 'whoami') {
      appendLines(trimmed, [
        `${meta.name} — ${hero.role}`,
        `${about.tiles.education.title}, ${about.tiles.education.subtitle}`,
        `CGPA: ${about.tiles.education.metricValue} | Location: ${about.tiles.location.value}`,
        hero.currently,
      ]);
      return;
    }

    if (cmd === 'projects') {
      const lines = projects.items.map(
        (p) => `${p.index}. ${p.title} [${p.tech.join(', ')}] -> ${p.liveUrl}`
      );
      appendLines(trimmed, lines);
      return;
    }

    if (cmd === 'skills') {
      const lines = skills.groups.map((g) => `${g.category}: ${g.items.join(', ')}`);
      appendLines(trimmed, lines);
      return;
    }

    if (cmd === 'leetcode') {
      const { status, data } = leetCodeState;
      if ((status === 'live' || status === 'snapshot') && data) {
        const tag = status === 'live' ? 'Live' : `Snapshot (${data.fetchedAt?.slice(0, 10) || ''})`;
        const lines = [
          `LeetCode (@${portfolioData.problemSolving.leetcodeConfig.username}) [${tag}]`,
          `Total Solved: ${data.totalSolved} (Easy ${data.easySolved} / Medium ${data.mediumSolved} / Hard ${data.hardSolved})`,
        ];
        if (Number.isFinite(data.streak)) {
          lines.push(`Current Streak: ${data.streak} days | Active Days: ${data.totalActiveDays ?? '—'}`);
        }
        lines.push(`Profile: ${portfolioData.problemSolving.leetcodeConfig.url}`);
        appendLines(trimmed, lines);
      } else if (status === 'loading') {
        appendLines(trimmed, ['LeetCode stats are still loading. Try again in a moment.']);
      } else {
        appendLines(trimmed, [
          `Live stats unavailable right now. Profile: ${portfolioData.problemSolving.leetcodeConfig.url}`,
        ]);
      }
      return;
    }

    if (cmd === 'github') {
      const { status, data } = gitHubState;
      if (status === 'live' && data) {
        const summaryParts = [];
        if (data.publicRepos > 0) summaryParts.push(`Public Repos: ${data.publicRepos}`);
        if (data.followers >= 5) summaryParts.push(`Followers: ${data.followers}`);
        const lines = [`GitHub (@${portfolioData.githubConfig.username})`];
        if (summaryParts.length > 0) lines.push(summaryParts.join(' | '));
        if (data.lastPushRepo && isWithinDays(data.lastPushAt, 60)) {
          lines.push(`Recently Updated: ${data.lastPushRepo} (${formatRelativeTime(data.lastPushAt)})`);
        }
        lines.push(`Profile: ${portfolioData.githubConfig.profileUrl}`);
        appendLines(trimmed, lines);
      } else if (status === 'loading') {
        appendLines(trimmed, ['GitHub stats are still loading. Try again in a moment.']);
      } else {
        appendLines(trimmed, [
          `Live GitHub API unavailable. Profile: ${portfolioData.githubConfig.profileUrl}`,
        ]);
      }
      return;
    }

    if (cmd === 'contact') {
      const lines = [
        `Email: ${contact.email}`,
        ...socials
          .filter((s) => s.id !== 'email')
          .map((s) => `${s.label}: ${s.href}`),
      ];
      appendLines(trimmed, lines);
      return;
    }

    if (cmd === 'resume') {
      const link = document.createElement('a');
      link.href = meta.resumeUrl;
      link.download = meta.resumeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      appendLines(trimmed, [`Downloading ${meta.resumeFileName}...`]);
      return;
    }

    if (cmd === 'theme') {
      onToggleTheme();
      appendLines(trimmed, ['Switched color theme.']);
      return;
    }

    appendLines(trimmed, [`${trimmed}: ${terminal.unknownHint}`]);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive developer terminal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-line-light bg-surface-light shadow-2xl dark:border-line-dark dark:bg-surface-dark">
        {/* Terminal chrome */}
        <div className="flex items-center justify-between border-b border-line-light bg-canvas-light px-4 py-2.5 dark:border-line-dark dark:bg-canvas-dark">
          <div className="flex items-center gap-2">
            <TerminalIcon
              className="h-3.5 w-3.5 text-accent-light dark:text-accent-darkText"
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-ink-light dark:text-ink-dark">
              {terminal.title}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-line-light text-muted-light hover:text-ink-light dark:border-line-dark dark:text-muted-dark dark:hover:text-ink-dark"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Output stream */}
        <div
          ref={outputRef}
          onClick={() => inputRef.current?.focus()}
          className="h-80 overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:text-[13px]"
        >
          {history.map((entry) => (
            <div
              key={entry.id}
              className={`whitespace-pre-wrap break-words ${
                entry.type === 'command'
                  ? 'mt-2.5 font-medium text-accent-light dark:text-accent-darkText'
                  : 'text-ink-light/90 dark:text-ink-dark/90'
              }`}
            >
              {entry.type === 'command' ? `${terminal.prompt} ${entry.text}` : entry.text}
            </div>
          ))}
        </div>

        {/* Prompt input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="flex items-center gap-2 border-t border-line-light bg-canvas-light px-4 py-3 font-mono text-xs dark:border-line-dark dark:bg-canvas-dark sm:text-[13px]"
        >
          <span className="shrink-0 font-medium text-accent-light dark:text-accent-darkText">
            {terminal.prompt}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={terminal.placeholder}
            aria-label="Terminal command input"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-ink-light placeholder:text-muted-light/70 focus:outline-none dark:text-ink-dark dark:placeholder:text-muted-dark/70"
          />
        </form>
      </div>
    </div>
  );
}
