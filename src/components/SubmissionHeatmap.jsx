import { useMemo, useState } from 'react';

/**
 * Compact LeetCode submission heatmap (configurable 3-month or 6-month window)
 * rendered with accent tints and an interactive hover/focus tooltip.
 */
export function SubmissionHeatmap({
  calendar,
  title,
  lessLabel = 'Less',
  moreLabel = 'More',
  months = 6,
  compact = false,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const weeks = useMemo(() => {
    if (!calendar || typeof calendar !== 'object') return [];

    const totalDays = months === 3 ? 90 : 181;
    const today = new Date();
    const endUtc = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );
    const startUtc = new Date(endUtc);
    startUtc.setUTCDate(startUtc.getUTCDate() - totalDays);
    startUtc.setUTCDate(startUtc.getUTCDate() - startUtc.getUTCDay());

    const result = [];
    let currentWeek = [];
    const cursor = new Date(startUtc);

    while (cursor <= endUtc) {
      const iso = cursor.toISOString().slice(0, 10);
      const count = Number(calendar[iso] || 0);
      currentWeek.push({ date: iso, count });
      if (currentWeek.length === 7) {
        result.push(currentWeek);
        currentWeek = [];
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    if (currentWeek.length > 0) {
      result.push(currentWeek);
    }
    return result;
  }, [calendar, months]);

  if (weeks.length === 0) return null;

  const getCellClass = (count) => {
    if (count <= 0) {
      return 'bg-ink-light/[0.06] dark:bg-white/[0.06]';
    }
    if (count <= 2) {
      return 'bg-accent-light/30 dark:bg-accent-dark/30';
    }
    if (count <= 5) {
      return 'bg-accent-light/65 dark:bg-accent-dark/60';
    }
    return 'bg-accent-lightEnd dark:bg-accent-darkEnd';
  };

  return (
    <div className={compact ? 'pt-3 border-t border-line-light dark:border-line-dark' : 'mt-5 border-t border-line-light pt-4 dark:border-line-dark'}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-light dark:text-muted-dark">
          {hoveredDay
            ? `${hoveredDay.date}: ${hoveredDay.count} submission${hoveredDay.count === 1 ? '' : 's'}`
            : title}
        </span>

        {!compact ? (
          <div className="flex items-center gap-1 font-mono text-[11px] text-muted-light dark:text-muted-dark">
            <span>{lessLabel}</span>
            <span className="h-2.5 w-2.5 rounded-[2px] bg-ink-light/[0.06] dark:bg-white/[0.06]" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-accent-light/30 dark:bg-accent-dark/30" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-accent-light/65 dark:bg-accent-dark/60" />
            <span className="h-2.5 w-2.5 rounded-[2px] bg-accent-lightEnd dark:bg-accent-darkEnd" />
            <span>{moreLabel}</span>
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="inline-flex gap-[3px]"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoveredDay(null)}
        >
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[3px]">
              {week.map((day) => (
                <span
                  key={day.date}
                  onMouseEnter={() => setHoveredDay(day)}
                  title={`${day.date}: ${day.count} submission${day.count === 1 ? '' : 's'}`}
                  className={`block rounded-[2px] transition-transform duration-100 hover:scale-125 ${
                    compact ? 'h-2 w-2' : 'h-2.5 w-2.5'
                  } ${getCellClass(day.count)}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
