import { useEffect, useState } from 'react';

/**
 * Pings a deployed URL with mode: 'no-cors' and a short timeout.
 * Resolves to 'online' if the endpoint responds within the window,
 * or 'waking' if it times out or fails to connect.
 */
export function useDeploymentStatus(url, shouldPing = true, timeoutMs = 4500) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'waking'

  useEffect(() => {
    if (!shouldPing || !url) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    fetch(url, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(() => {
        if (active) setStatus('online');
      })
      .catch(() => {
        if (active) setStatus('waking');
      })
      .finally(() => {
        clearTimeout(timer);
      });

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, shouldPing, timeoutMs]);

  return status;
}
