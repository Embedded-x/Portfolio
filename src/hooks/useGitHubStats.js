import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';

const CACHE_KEY = 'gh_stats_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function isWithinDays(isoString, days) {
  if (!isoString) return false;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return false;
  const diffMs = Date.now() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  return `${diffMo}mo ago`;
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches public GitHub stats (no token) and caches them in sessionStorage for 10 minutes.
 * Silently marks unavailable on failure — never returns fake numbers.
 */
export function useGitHubStats() {
  const [state, setState] = useState({
    status: 'loading', // 'loading' | 'live' | 'unavailable'
    data: null,
  });

  useEffect(() => {
    let active = true;
    const { username, userApi, reposApi, timeoutMs } = portfolioData.githubConfig;

    function readCache() {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        if (Date.now() - Number(parsed.cachedAt) > CACHE_TTL_MS) return null;
        if (parsed.username !== username) return null;
        return parsed.data;
      } catch {
        return null;
      }
    }

    function writeCache(data) {
      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            username,
            cachedAt: Date.now(),
            data,
          })
        );
      } catch {
        // Ignore storage errors
      }
    }

    async function load() {
      const cached = readCache();
      if (cached) {
        if (active) setState({ status: 'live', data: cached });
        return;
      }

      const [userJson, reposJson] = await Promise.all([
        fetchJsonWithTimeout(userApi, timeoutMs),
        fetchJsonWithTimeout(reposApi, timeoutMs),
      ]);

      if (!active) return;

      const publicRepos = Number(userJson?.public_repos);
      const followers = Number(userJson?.followers);

      if (!Number.isInteger(publicRepos) || !Number.isInteger(followers)) {
        setState({ status: 'unavailable', data: null });
        return;
      }

      const latestRepo = Array.isArray(reposJson) && reposJson.length > 0 ? reposJson[0] : null;
      const payload = {
        publicRepos,
        followers,
        lastPushRepo: latestRepo?.name || null,
        lastPushAt: latestRepo?.pushed_at || null,
      };

      writeCache(payload);
      setState({ status: 'live', data: payload });
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
