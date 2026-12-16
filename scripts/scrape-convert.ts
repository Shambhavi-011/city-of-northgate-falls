/**
 * Step 2 of the one-time import: turn cached HTML into Markdown under content/.
 * The source only supplies realistic structure and prose; its identity (names, phones, emails,
 * addresses) is replaced so the result cannot be mistaken for the real municipality.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as cheerio from 'cheerio';
import matter from 'gray-matter';
import TurndownService from 'turndown';
// @ts-expect-error -- package ships no types
import { gfm } from 'turndown-plugin-gfm';
import { anonymizePath, anonymizeText, isPersonalPage } from './lib/anonymize';
import { SOURCE, cachePath, isExcluded, parseSitemap } from './lib/source';

const MIN_WORDS = 25;

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  br: '\\',
});
turndown.use(gfm);

const available = parseSitemap(readFileSync('.cache/sitemap.xml', 'utf8')).filter(
  (e) => !isExcluded(e.path) && !isPersonalPage(e.path) && existsSync(cachePath(e.path)),
);

type Extracted = {
  path: string;
  lastmod: string;
  title: string;
  description: string;
  body: string;
  date?: string;
  category?: string;
};

function extract(path: string, lastmod: string, known: Set<string>): Extracted | null {
  const $ = cheerio.load(readFileSync(cachePath(path), 'utf8'));
  const title = $('h1').first().text().trim();
  const isNews = path.startsWith('/news/posts/');

  const column = $('.content-col').first();
  const root = column.length ? column : $('#site-content');

  const rawDate = root.find('.gs-news-details-date').first().text().trim();

  root
    .find(
      'script, style, noscript, svg, picture, img, iframe, video, form, button, input, select, nav, h1, hr,' +
        '.usn_cmp_banner, .usn_cmp_breadcrumb, .usn_cmp_code, .usn_cmp_reusablecomponents, .usn_cmp_gallery,' +
        '.gs-search-component, .gs-news-details-meta, .meta, .sr-only, [class*="share"], .listing_gallery',
    )
    .remove();

  root.find('a').each((_, el) => {
    const a = $(el);
    const href = a.attr('href') ?? '';
    const target = resolveLink(href, path, known);

    // Accordion tabs are headings marked up as links.
    if (a.hasClass('anchored-accordion-item')) {
      a.closest('p').replaceWith($('<h3>').text(a.text().trim()));
      return;
    }
    // Cards wrap whole blocks in a link: flatten them to a linked heading plus body text.
    const heading = a.find('.heading').first();
    if (heading.length) {
      const label = heading.text().trim();
      const rest = a.find('.text').html() ?? '';
      const h3 = $('<h3>');
      h3.append(target ? $('<a>').attr('href', target).text(label) : label);
      a.replaceWith($('<div>').append(h3).append(rest));
      return;
    }
    if (target) {
      const text = a.text().trim();
      a.removeAttr('title').attr('href', target);
      if (!text) a.remove();
    } else a.replaceWith(a.contents());
  });
  root.find('p.heading').each((_, el) => {
    $(el).replaceWith($('<h3>').text($(el).text().trim()));
  });
  // GFM tables need a header row and single-line cells.
  root.find('table').each((_, el) => {
    const table = $(el);
    table.find('td p, th p, td li, th li').each((_, p) => {
      $(p).replaceWith(`${$(p).html()} `);
    });
    table.find('td ul, td ol, td div, th div').each((_, n) => {
      $(n).replaceWith($(n).html() ?? '');
    });
    table.find('br').replaceWith(' ');
    const first = table.find('tr').first();
    first.find('td').each((_, td) => {
      $(td).replaceWith($('<th>').text($(td).text().trim()));
    });
    const caption = table.find('caption');
    if (caption.length) {
      table.before($('<p>').append($('<strong>').text(caption.text().trim())));
      caption.remove();
    }
    const rows = table.find('tr').toArray().map((r) => $.html(r));
    table.replaceWith(
      `<table><thead>${rows[0] ?? ''}</thead><tbody>${rows.slice(1).join('')}</tbody></table>`,
    );
  });

  const body = anonymizeText(turndown.turndown(root.html() ?? ''))
    .replace(/ /g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/^(\s*(?:-|\d+\.)) +/gm, '$1 ')
    .replace(/\\\n(?=\n|$)/g, '\n')
    .replace(/^(#{2,6} )\*\*(.+)\*\*$/gm, '$1$2')
    .replace(/^#{2,6}\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!title || body.split(/\s+/).length < MIN_WORDS) return null;

  const plain = body
    .split('\n\n')
    .find((p: string) => /^[A-Z*[]/.test(p) && p.length > 60)
    ?.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_\\]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^.{3,40}?, ON\s*[-–—]\s*/, '')
    .trim();

  return {
    path,
    lastmod,
    title: anonymizeText(title),
    description: shorten(plain ?? `${anonymizeText(title)} in the City of Northgate Falls.`, 155),
    body,
    ...(isNews && rawDate ? { date: toIsoDate(rawDate), category: newsCategory(title) } : {}),
  };
}

/** Keep links to imported pages and neutral third parties; drop links back to the source. */
function resolveLink(href: string, from: string, known: Set<string>): string | null {
  if (/^(mailto|tel):/.test(href)) return null;
  let url: URL;
  try {
    url = new URL(href, SOURCE + from);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  if (url.origin === SOURCE) {
    const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
    if (path === '/' || path === '/news/') return path;
    return known.has(path) ? anonymizePath(path) : null;
  }
  if (/niagara|nrtransit|npca|nfexchange|nflibrary|npei\.|dsbn|youtu\.be|alchemer|happyinmyhome|arcgis|facebook|instagram|twitter|youtube|\bx\.com/i.test(url.href)) return null;
  return url.href;
}

/** The source files nearly everything under one category, which is no use for testing filters. */
function newsCategory(title: string): string {
  if (/fire|flood|heat|enforcement|safety|screening|precaution|beach/i.test(title)) return 'Public Safety';
  if (/road|transit|transportation|airport|air canada|utility|maintenance|herbicide|tree|housing|project/i.test(title)) return 'Infrastructure and Transportation';
  if (/fest|camp|recreation|art|market|canada day|museum|earth|fun|batting|librar|deck/i.test(title)) return 'Recreation and Culture';
  return 'City Hall';
}

const toIsoDate = (value: string) => {
  const d = new Date(`${value} 12:00:00 UTC`);
  return d.toISOString().slice(0, 10);
};

function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '')}…`;
}

// Two passes: links may only point at pages that survive extraction.
let known = new Set(available.map((e) => e.path));
known = new Set(available.filter((e) => extract(e.path, e.lastmod, known)).map((e) => e.path));

let written = 0;
for (const { path, lastmod } of available) {
  const page = extract(path, lastmod, known);
  if (!page) continue;
  const local = anonymizePath(path).replace(/^\/|\/$/g, '');
  const file = local.startsWith('news/posts/')
    ? join('content/news', `${local.slice('news/posts/'.length)}.md`)
    : join('content/pages', `${local}.md`);
  mkdirSync(dirname(file), { recursive: true });
  const { title, description, date, category } = page;
  writeFileSync(
    file,
    matter.stringify(`\n${page.body}\n`, {
      title,
      description,
      ...(date ? { date, category } : {}),
      updated: lastmod,
    }),
  );
  written++;
}
console.log(`wrote ${written} of ${available.length} pages`);
