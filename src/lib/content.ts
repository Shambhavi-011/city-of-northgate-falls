import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import matter from 'gray-matter';
import { collections, type CollectionId } from './site';

const CONTENT_DIR = join(process.cwd(), 'content');

export type Entry = {
  /** Site path with leading and trailing slash. */
  path: string;
  /** Source file relative to the project root, with forward slashes. */
  file: string;
  collection: CollectionId | null;
  title: string;
  description: string;
  updated: string;
  body: string;
  date?: string;
  category?: string;
  /** Extra facts shown in the summary panel, e.g. location or salary. */
  details: Record<string, string>;
  /** Publish a PDF copy at /documents/<slug>.pdf. */
  pdf: boolean;
  /** Emit a robots noindex tag and leave the page out of sitemap.xml. */
  noindex: boolean;
  /** Keep in sitemap.xml but link to it from nowhere. */
  unlisted: boolean;
  /** Leave out of sitemap.xml without adding noindex. */
  excludeFromSitemap: boolean;
  /** Canonical path when this page duplicates another. */
  canonical?: string;
  /** Named interactive block rendered below the body. */
  component?: string;
};

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
}

/** YAML parses bare dates to Date objects; normalise everything to strings. */
function text(value: unknown): string | undefined {
  if (value == null || value === '') return undefined;
  if (value instanceof Date) {
    return value.toISOString().replace(/T00:00:00\.000Z$/, '').replace('.000Z', 'Z');
  }
  return String(value);
}

function readEntry(file: string, path: string, collection: CollectionId | null): Entry {
  const source = relative(process.cwd(), file).replaceAll('\\', '/');
  const { data, content } = matter(readFileSync(file, 'utf8'));
  const title = text(data.title);
  if (!title) throw new Error(`${source}: "title" is required in the front matter`);
  if (collection && !text(data.date)) {
    throw new Error(`${source}: "date" is required for ${collection} entries`);
  }
  const details = Object.fromEntries(
    Object.entries((data.details ?? {}) as Record<string, unknown>).map(([k, v]) => [k, text(v) ?? '']),
  );
  return {
    path,
    file: source,
    collection,
    title,
    description: text(data.description) ?? title,
    updated: text(data.updated) ?? new Date().toISOString().slice(0, 10),
    body: content.trim(),
    date: text(data.date)?.slice(0, 10),
    category: text(data.category),
    details,
    pdf: data.pdf === true,
    noindex: data.noindex === true,
    unlisted: data.unlisted === true,
    excludeFromSitemap: data.sitemap === false,
    canonical: text(data.canonical),
    component: text(data.component),
  };
}

export function readContent(): Entry[] {
  const slug = (root: string, file: string) =>
    relative(root, file).replaceAll('\\', '/').replace(/\.md$/, '');

  const pagesDir = join(CONTENT_DIR, 'pages');
  const pages = walk(pagesDir).map((f) => readEntry(f, `/${slug(pagesDir, f)}/`, null));

  const items = collections.flatMap((c) => {
    const dir = join(CONTENT_DIR, c.id);
    return walk(dir).map((f) => readEntry(f, `${c.entryBase}${slug(dir, f)}/`, c.id));
  });
  return [...pages, ...items];
}

export const pdfPath = (entry: Entry) =>
  `/documents/${entry.path.replace(/^\/|\/$/g, '').replace(/^.*\/(?=[^/]+$)/, '')}.pdf`;
