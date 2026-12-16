import { join } from 'node:path';

export const SOURCE = 'https://niagarafalls.ca';

/** Pages about identifiable people, plus system pages with no content of their own. */
const EXCLUDED = [
  /^\/$/,
  /^\/media-manager\//,
  /^\/(subscribe|sitemap|search|parser-template|parks-facilities)\//,
  /^\/news\/(rss\/)?$/,
  /^\/city-government\/city-council-and-mayor\/.+/,
  /^\/recreation-culture-and-community\/community-recognition-and-awards\/.+/,
  /wall-of-fame|obituar|in-memoriam/,
];

export const isExcluded = (path: string) => EXCLUDED.some((re) => re.test(path));

export const cachePath = (path: string) =>
  join('.cache/pages', `${path.replace(/^\/|\/$/g, '').replaceAll('/', '__')}.html`);

export function parseSitemap(xml: string): { path: string; lastmod: string }[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({
    path: new URL(m[1]!).pathname,
    lastmod: m[2]!.slice(0, 10),
  }));
}
