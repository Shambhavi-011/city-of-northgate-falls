import { type Entry, readContent } from './content';
import { PAGE_SIZE, type Collection, collections } from './site';

export type EntryRoute = { kind: 'entry'; path: string; lastmod: string; entry: Entry };
export type ListRoute = {
  kind: 'list';
  path: string;
  lastmod: string;
  collection: Collection;
  category: string | null;
  categories: { name: string; path: string }[];
  /** Path of page 1 of this list. */
  base: string;
  page: number;
  totalPages: number;
  totalItems: number;
  items: Entry[];
};
export type Route = EntryRoute | ListRoute;

export type SiteIndex = {
  routes: Map<string, Route>;
  /** Standalone pages keyed by their nearest existing ancestor ("/" for top level). */
  children: Map<string, Entry[]>;
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const latest = (items: Entry[]) => items.reduce((max, e) => (e.updated > max ? e.updated : max), '');

const listPath = (base: string, page: number) => (page === 1 ? base : `${base}page/${page}/`);

function listRoutes(collection: Collection, all: Entry[]): ListRoute[] {
  const direction = collection.order === 'newest' ? -1 : 1;
  const sorted = [...all].sort(
    (a, b) => direction * (a.date ?? '').localeCompare(b.date ?? '') || a.title.localeCompare(b.title),
  );
  const root = `/${collection.id}/`;
  const names = [...new Set(sorted.map((e) => e.category).filter((c) => c !== undefined))].sort();
  const categories = names.map((name) => ({ name, path: `${root}category/${slugify(name)}/` }));

  const build = (base: string, category: string | null, entries: Entry[]): ListRoute[] => {
    const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
    return Array.from({ length: totalPages }, (_, i) => {
      const items = entries.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE);
      return {
        kind: 'list',
        path: listPath(base, i + 1),
        lastmod: latest(items),
        collection,
        category,
        categories,
        base,
        page: i + 1,
        totalPages,
        totalItems: entries.length,
        items,
      };
    });
  };
  return [
    ...build(root, null, sorted),
    // A single category would only repeat the main list.
    ...(categories.length > 1 ? categories : []).flatMap((c) => build(c.path, c.name, sorted.filter((e) => e.category === c.name))),
  ];
}

export { listPath };

function buildIndex(): SiteIndex {
  const entries = readContent();
  const routes = new Map<string, Route>();
  const add = (route: Route, source: string) => {
    if (routes.has(route.path)) throw new Error(`Duplicate URL ${route.path} (from ${source})`);
    routes.set(route.path, route);
  };

  for (const entry of entries) {
    add({ kind: 'entry', path: entry.path, lastmod: entry.updated, entry }, entry.file);
  }
  for (const collection of collections) {
    const items = entries.filter((e) => e.collection === collection.id && !e.unlisted);
    for (const route of listRoutes(collection, items)) add(route, `the ${collection.id} list`);
  }

  const children = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (entry.collection || entry.unlisted) continue;
    const parent = parentPath(entry.path, routes);
    children.set(parent, [...(children.get(parent) ?? []), entry]);
  }
  for (const list of children.values()) list.sort((a, b) => a.title.localeCompare(b.title));
  return { routes, children };
}

export function parentPath(path: string, routes: Map<string, Route>): string {
  let current = path;
  while (current !== '/') {
    current = current.replace(/[^/]+\/$/, '');
    if (routes.has(current)) return current;
  }
  return '/';
}

let cached: SiteIndex | undefined;

/** The single source of truth for pages, navigation and sitemap.xml. Re-read on each call in dev. */
export function getSite(): SiteIndex {
  if (process.env.NODE_ENV !== 'production') return buildIndex();
  return (cached ??= buildIndex());
}

export function getPageEntry(path: string): Entry | undefined {
  const route = getSite().routes.get(path);
  return route?.kind === 'entry' ? route.entry : undefined;
}

export function ancestors(path: string): { path: string; title: string }[] {
  const { routes } = getSite();
  const trail: { path: string; title: string }[] = [];
  for (let p = parentPath(path, routes); p !== '/'; p = parentPath(p, routes)) {
    const r = routes.get(p)!;
    trail.unshift({ path: p, title: r.kind === 'entry' ? r.entry.title : (r.category ?? r.collection.title) });
  }
  return trail;
}

/** Everything that belongs in sitemap.xml. */
export function sitemapEntries(): { path: string; lastmod: string }[] {
  const listed = [...getSite().routes.values()].filter(
    (r) => r.kind === 'list' || (!r.entry.noindex && !r.entry.canonical && !r.entry.excludeFromSitemap),
  );
  const newest = listed.reduce((max, r) => (r.lastmod > max ? r.lastmod : max), '');
  return [
    { path: '/', lastmod: newest },
    { path: '/documents/', lastmod: newest },
    { path: '/sitemap/', lastmod: newest },
    ...listed
      .map(({ path, lastmod }) => ({ path, lastmod }))
      .sort((a, b) => a.path.localeCompare(b.path)),
  ];
}

/** Entries a visitor can find: excludes unlisted pages, noindex pages and duplicates. */
export function listedEntries(): Entry[] {
  return [...getSite().routes.values()].flatMap((r) =>
    r.kind === 'entry' && !r.entry.unlisted && !r.entry.noindex && !r.entry.canonical && !r.entry.excludeFromSitemap
      ? [r.entry] : [],
  );
}
