import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';

/**
 * Validates solved counts: all must be non-negative integers, total > 0,
 * and easy + medium + hard must equal (or be within 2 of) totalSolved.
 */
function isValidStats(data) {
  if (!data) return false;
  const { totalSolved, easySolved, mediumSolved, hardSolved } = data;
  const nums = [totalSolved, easySolved, mediumSolved, hardSolved];
  if (!nums.every((n) => Number.isInteger(n) && n >= 0)) return false;
  if (totalSolved <= 0) return false;
  return Math.abs(easySolved + mediumSolved + hardSolved - totalSolved) <= 2;
}

function normalizeEndpointResponse(type, json) {
  if (!json || typeof json !== 'object') return null;

  if (type === 'alfa') {
    const candidate = {
      totalSolved: Number(json.solvedProblem),
      easySolved: Number(json.easySolved),
      mediumSolved: Number(json.mediumSolved),
      hardSolved: Number(json.hardSolved),
    };
    return isValidStats(candidate) ? candidate : null;
  }

  if (type === 'heroku') {
    if (json.status === 'error') return null;
    const candidate = {
      totalSolved: Number(json.totalSolved),
      easySolved: Number(json.easySolved),
      mediumSolved: Number(json.mediumSolved),
      hardSolved: Number(json.hardSolved),
    };
    return isValidStats(candidate) ? candidate : null;
  }

  return null;
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Shared LeetCode stats hook.
 * Layer 2: attempts live public LeetCode API endpoints (4s timeout each).
 * Layer 1: falls back to public/leetcode.json generated daily by GitHub Actions,
 * and also merges submissionCalendar / streak from leetcode.json when live /solved succeeds.
 */
export function useLeetCodeStats() {
  const [state, setState] = useState({
    status: 'loading', // 'loading' | 'live' | 'snapshot' | 'unavailable'
    data: null,
  });

  useEffect(() => {
    let active = true;
    const config = portfolioData.problemSolving.leetcodeConfig;

    async function load() {
      // Fetch same-origin snapshot in parallel so fallback and calendar are ready immediately
      const snapshotPromise = fetchJsonWithTimeout(config.snapshotUrl, config.timeoutMs);

      let liveCounts = null;
      for (const endpoint of config.apiEndpoints) {
        const json = await fetchJsonWithTimeout(endpoint.url, config.timeoutMs);
        const normalized = normalizeEndpointResponse(endpoint.type, json);
        if (normalized) {
          liveCounts = normalized;
          break;
        }
      }

      const snapshotRaw = await snapshotPromise;
      const validSnapshot =
        snapshotRaw &&
        isValidStats({
          totalSolved: Number(snapshotRaw.totalSolved),
          easySolved: Number(snapshotRaw.easySolved),
          mediumSolved: Number(snapshotRaw.mediumSolved),
          hardSolved: Number(snapshotRaw.hardSolved),
        })
          ? {
              totalSolved: Number(snapshotRaw.totalSolved),
              easySolved: Number(snapshotRaw.easySolved),
              mediumSolved: Number(snapshotRaw.mediumSolved),
              hardSolved: Number(snapshotRaw.hardSolved),
              streak: Number.isFinite(Number(snapshotRaw.streak))
                ? Number(snapshotRaw.streak)
                : null,
              totalActiveDays: Number.isFinite(Number(snapshotRaw.totalActiveDays))
                ? Number(snapshotRaw.totalActiveDays)
                : null,
              submissionCalendar:
                snapshotRaw.submissionCalendar &&
                typeof snapshotRaw.submissionCalendar === 'object'
                  ? snapshotRaw.submissionCalendar
                  : null,
              fetchedAt: snapshotRaw.fetchedAt || null,
            }
          : null;

      if (!active) return;

      if (liveCounts) {
        setState({
          status: 'live',
          data: {
            ...liveCounts,
            streak: validSnapshot?.streak ?? null,
            totalActiveDays: validSnapshot?.totalActiveDays ?? null,
            submissionCalendar: validSnapshot?.submissionCalendar ?? null,
            fetchedAt: new Date().toISOString(),
          },
        });
        return;
      }

      if (validSnapshot) {
        setState({
          status: 'snapshot',
          data: validSnapshot,
        });
        return;
      }

      setState({
        status: 'unavailable',
        data: null,
      });
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
