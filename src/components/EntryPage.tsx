import { pdfPath } from '@/lib/content';
import { formatDate, renderMarkdown } from '@/lib/markdown';
import { type EntryRoute, ancestors, getPageEntry, getSite, parentPath } from '@/lib/routes';
import { collections } from '@/lib/site';
import { Breadcrumbs } from './Breadcrumbs';
import { RenderedNotices } from './RenderedNotices';

export function EntryPage({ route: { entry } }: { route: EntryRoute }) {
  const { routes, children } = getSite();
  const collection = collections.find((c) => c.id === entry.collection);
  const own = children.get(entry.path) ?? [];
  // Pages added later show up here even when the body text never mentions them.
  const unlinked = own.filter((c) => !entry.body.includes(`(${c.path})`));

  const menuRoot = own.length ? entry.path : parentPath(entry.path, routes);
  const menu = menuRoot === '/' || collection ? [] : (children.get(menuRoot) ?? []);

  const trail = collection
    ? [{ path: `/${collection.id}/`, title: collection.title }]
    : ancestors(entry.path);
  const facts = Object.entries({
    ...(entry.date && collection ? { [collection.dateLabel]: formatDate(entry.date) } : {}),
    ...(entry.category ? { Category: entry.category } : {}),
    ...entry.details,
  });

  return (
    <>
      <Breadcrumbs trail={trail} current={entry.title} />
      <div className="shell grid gap-12 pt-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <article>
          <h1 className="page-title">{entry.title}</h1>
          {facts.length > 0 && (
            <dl className="mt-6 grid max-w-2xl gap-x-8 gap-y-3 border-y border-line py-4 text-sm sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="prose mt-6" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.body) }} />
          {entry.component === 'rendered-notices' && <RenderedNotices />}
          {entry.pdf && (
            <a
              href={pdfPath(entry)}
              className="mt-8 inline-block rounded bg-river px-5 py-3 font-semibold text-white hover:bg-river-dark"
            >
              Download as PDF
            </a>
          )}
          {unlinked.length > 0 && (
            <section className="mt-12">
              <h2 className="section-title">In this section</h2>
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {unlinked.map((c) => (
                  <li key={c.path} className="border-t border-line">
                    <a href={c.path} className="link block py-3 font-semibold">{c.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="mt-12 text-sm text-muted">
            Last updated <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
          </p>
        </article>

        <aside>
          {menu.length > 0 && (
            <nav aria-label="Section menu" className="border-t-4 border-river bg-mist p-5">
              <h2 className="font-bold">
                <a href={menuRoot} className="hover:underline">{getPageEntry(menuRoot)?.title}</a>
              </h2>
              <ul className="mt-3 text-sm">
                {menu.map((m) => (
                  <li key={m.path}>
                    <a
                      href={m.path}
                      aria-current={m.path === entry.path ? 'page' : undefined}
                      className="link block py-1.5 aria-[current=page]:font-bold aria-[current=page]:text-ink"
                    >
                      {m.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {collection && (
            <a href={`/${collection.id}/`} className="link block border-t-4 border-river bg-mist p-5 text-sm font-semibold">
              See all {collection.title.toLowerCase()}
            </a>
          )}
        </aside>
      </div>
    </>
  );
}
