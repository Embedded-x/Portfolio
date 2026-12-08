/**
 * Fetches public LeetCode profile stats for Tarun_garg08 via LeetCode's
 * GraphQL endpoint and writes public/leetcode.json.
 *
 * Uses Node's built-in fetch (Node 18+) with zero external dependencies.
 * If the request fails or returns invalid data, any existing snapshot is kept
 * intact and the process exits cleanly or with a non-zero code depending on
 * whether --allow-existing is passed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.LEETCODE_USERNAME || 'Tarun_garg08';
const GRAPHQL_URL = 'https://leetcode.com/graphql';
const TIMEOUT_MS = 12000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, '../public/leetcode.json');

const QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar {
        streak
        totalActiveDays
        submissionCalendar
      }
    }
  }
`;

function isValidStats(stats) {
  if (!stats) return false;
  const { totalSolved, easySolved, mediumSolved, hardSolved } = stats;
  const nums = [totalSolved, easySolved, mediumSolved, hardSolved];
  if (!nums.every((n) => Number.isInteger(n) && n >= 0)) return false;
  if (totalSolved <= 0) return false;
  return Math.abs(easySolved + mediumSolved + hardSolved - totalSolved) <= 2;
}

function parseCalendar(raw) {
  if (!raw) return {};
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    // Normalize unix-second timestamps into YYYY-MM-DD UTC counts for compact storage
    const byDate = {};
    for (const [ts, count] of Object.entries(parsed)) {
      const sec = Number(ts);
      const val = Number(count);
      if (!Number.isFinite(sec) || !Number.isFinite(val) || val <= 0) continue;
      const isoDate = new Date(sec * 1000).toISOString().slice(0, 10);
      byDate[isoDate] = (byDate[isoDate] || 0) + val;
    }
    return byDate;
  } catch {
    return {};
  }
}

function readExistingSnapshot() {
  try {
    if (!fs.existsSync(OUTPUT_PATH)) return null;
    const raw = fs.readFileSync(OUTPUT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function payloadsMatch(a, b) {
  if (!a || !b) return false;
  return (
    a.username === b.username &&
    a.totalSolved === b.totalSolved &&
    a.easySolved === b.easySolved &&
    a.mediumSolved === b.mediumSolved &&
    a.hardSolved === b.hardSolved &&
    a.streak === b.streak &&
    a.totalActiveDays === b.totalActiveDays &&
    JSON.stringify(a.submissionCalendar || {}) === JSON.stringify(b.submissionCalendar || {})
  );
}

async function main() {
  const existing = readExistingSnapshot();

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStatsUpdater/1.0)',
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { username: USERNAME },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned HTTP ${response.status}`);
  }

  const json = await response.json();
  const matchedUser = json?.data?.matchedUser;
  const acList = matchedUser?.submitStatsGlobal?.acSubmissionNum;

  if (!Array.isArray(acList)) {
    throw new Error('Missing acSubmissionNum in LeetCode GraphQL response');
  }

  const byDifficulty = new Map(acList.map((item) => [item.difficulty, item.count]));
  const totalSolved = Number(byDifficulty.get('All'));
  const easySolved = Number(byDifficulty.get('Easy'));
  const mediumSolved = Number(byDifficulty.get('Medium'));
  const hardSolved = Number(byDifficulty.get('Hard'));

  const nextPayload = {
    username: USERNAME,
    totalSolved,
    easySolved,
    mediumSolved,
    hardSolved,
    streak: Number.isFinite(Number(matchedUser?.userCalendar?.streak))
      ? Number(matchedUser.userCalendar.streak)
      : null,
    totalActiveDays: Number.isFinite(Number(matchedUser?.userCalendar?.totalActiveDays))
      ? Number(matchedUser.userCalendar.totalActiveDays)
      : null,
    submissionCalendar: parseCalendar(matchedUser?.userCalendar?.submissionCalendar),
    fetchedAt: new Date().toISOString(),
  };

  if (!isValidStats(nextPayload)) {
    throw new Error(`Fetched LeetCode data failed validation: ${JSON.stringify(nextPayload)}`);
  }

  if (existing && payloadsMatch(existing, nextPayload)) {
    console.log('LeetCode stats unchanged; keeping existing public/leetcode.json.');
    return;
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(nextPayload, null, 2)}\n`, 'utf8');
  console.log(
    `Updated public/leetcode.json (${nextPayload.totalSolved} solved: ${nextPayload.easySolved}E / ${nextPayload.mediumSolved}M / ${nextPayload.hardSolved}H)`
  );
}

main().catch((err) => {
  console.error(`Failed to refresh LeetCode stats: ${err.message}`);
  if (fs.existsSync(OUTPUT_PATH)) {
    console.log('Keeping previous public/leetcode.json untouched.');
    process.exit(0);
  }
  process.exit(1);
});
