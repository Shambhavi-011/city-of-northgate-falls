/**
 * Crawls the built site over HTTP and fails if the sitemap, links or test cases are wrong.
 *   npm run build && npm run verify
 */
import type { AddressInfo } from 'node:net';
import * as cheerio from 'cheerio';
import { createStaticServer } from './lib/server';

/** Broken on purpose, see /test-lab/. */
const EXPECTED_FAILURES = new Set(['/this-page-does-not-exist/', '/redirect-to-missing', '/redirect-loop-a']);
const EXPECTED_ORPHANS = ['/test-lab/orphan-page/'];
/** Reachable by links but deliberately absent from sitemap.xml. */
const EXPECTED_UNLISTED = [
  '/search/', '/test-lab/blocked-by-robots/', '/test-lab/duplicate-page/', '/test-lab/noindex-page/',
];

const server = createStaticServer();
await new Promise<void>((resolve) => server.listen(0, resolve));
const origin = `http://localhost:${(server.address() as AddressInfo).port}`;
const problems: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) problems.push(message);
};
const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

const sitemapXml = await (await fetch(`${origin}/sitemap.xml`)).text();
const sitemap = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({
  path: new URL(m[1]!).pathname,
  lastmod: m[2]!,
}));
check(sitemap.length > 0, 'sitemap.xml is empty');
check(sitemap.length === (sitemapXml.match(/<url>/g) ?? []).length, 'some sitemap entries have no lastmod');
for (const s of sitemap) check(!Number.isNaN(Date.parse(s.lastmod)), `bad lastmod for ${s.path}: ${s.lastmod}`);

const seen = new Set(['/']);
const html = new Set<string>();
let files = 0;

async function visit(queue: string[]) {
  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    let res: Response;
    try {
      res = await fetch(origin + path);
    } catch {
      check(EXPECTED_FAILURES.has(path), `redirect loop or network error: ${path}`);
      continue;
    }
    if (EXPECTED_FAILURES.has(path)) {
      check(res.status === 404, `${path} should end in 404, got ${res.status}`);
      continue;
    }
    check(res.ok, `${res.status} ${path}`);
    if (!res.headers.get('content-type')?.startsWith('text/html')) {
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (path.endsWith('.pdf')) check(new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-', `not a PDF: ${path}`);
      files++;
      continue;
    }
    if (res.redirected) {
      const final = new URL(res.url).pathname;
      if (!seen.has(final)) {
        seen.add(final);
        queue.push(final);
      }
      continue;
    }
    html.add(path);
    const $ = cheerio.load(await res.text());
    check($('h1').length === 1, `${$('h1').length} h1 elements on ${path}`);
    check(Boolean($('title').text()), `no title on ${path}`);
    check(Boolean($('link[rel=canonical]').attr('href')), `no canonical on ${path}`);
    check(!/niagara/i.test($('body').text()), `source identity left on ${path}`);
    $('a[href]').each((_, a) => {
      const url = new URL($(a).attr('href')!, origin + path);
      if (url.origin !== origin || seen.has(url.pathname)) return;
      seen.add(url.pathname);
      queue.push(url.pathname);
    });
  }
}

await visit(['/']);
const listed = sitemap.map((s) => s.path);
const orphans = listed.filter((p) => !html.has(p));
check(sameSet(orphans, EXPECTED_ORPHANS), `sitemap pages with no inbound link: ${orphans.join(', ')}`);
const missing = [...html].filter((p) => !listed.includes(p));
check(sameSet(missing, EXPECTED_UNLISTED), `linked pages missing from sitemap: ${missing.join(', ')}`);
for (const path of orphans) check((await fetch(origin + path)).ok, `sitemap URL fails: ${path}`);

const hop = await fetch(`${origin}/old-garbage-schedule`, { redirect: 'manual' });
check(hop.status === 301, `redirect returned ${hop.status}`);
check((await fetch(`${origin}/no/such/page/`)).status === 404, 'unknown URLs must return 404');
const robots = await (await fetch(`${origin}/robots.txt`)).text();
check(/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m.test(robots), 'robots.txt does not name the sitemap');

server.close();
server.closeAllConnections();
console.log(`${html.size} pages crawled, ${files} other files, ${sitemap.length} URLs in sitemap.xml`);
if (problems.length) {
  console.error(`\n${problems.length} problems:\n${problems.slice(0, 60).map((p) => `- ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('all checks passed');
