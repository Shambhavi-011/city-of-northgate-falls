/**
 * Step 1 of the one-time import: download source pages into .cache/ (git-ignored).
 * Polite by design: obeys robots.txt, one request per second, never refetches a cached page.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import robotsParser from 'robots-parser';
import { SOURCE, cachePath, isExcluded, parseSitemap } from './lib/source';

const USER_AGENT = 'demo-site-importer/1.0';
const DELAY_MS = 1000;
const NEWS_LIMIT = 60;

async function get(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': USER_AGENT },
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(DELAY_MS * 5 * attempt);
    }
  }
}

mkdirSync('.cache/pages', { recursive: true });

const robots = robotsParser(`${SOURCE}/robots.txt`, await get(`${SOURCE}/robots.txt`));
if (!existsSync('.cache/sitemap.xml')) {
  writeFileSync('.cache/sitemap.xml', await get(`${SOURCE}/sitemap.xml`));
}

const entries = parseSitemap(readFileSync('.cache/sitemap.xml', 'utf8')).filter(
  ({ path }) => !isExcluded(path) && robots.isAllowed(SOURCE + path, USER_AGENT),
);
const news = entries.filter((e) => e.path.startsWith('/news/posts/')).slice(0, NEWS_LIMIT);
const queue = [...entries.filter((e) => !e.path.startsWith('/news/')), ...news];

let failed = 0;
for (const [i, { path }] of queue.entries()) {
  const file = cachePath(path);
  if (existsSync(file)) continue;
  try {
    writeFileSync(file, await get(SOURCE + path));
  } catch (error) {
    failed++;
    console.warn(`skip ${path}: ${(error as Error).message}`);
  }
  if (i % 25 === 0) console.log(`${i + 1}/${queue.length}`);
  await sleep(DELAY_MS);
}
console.log(`done: ${queue.length} pages queued, ${failed} failed`);
