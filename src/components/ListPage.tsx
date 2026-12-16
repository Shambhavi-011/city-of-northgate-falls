import { formatDate } from '@/lib/markdown';
import { type ListRoute, listPath } from '@/lib/routes';
import { Breadcrumbs } from './Breadcrumbs';

export function ListPage({ route }: { route: ListRoute }) {
  const { collection, category, categories, base, page, totalPages, totalItems, items } = route;
  const root = `/${collection.id}/`;
  const title = category ?? collection.title;
  const trail = [
    ...(category ? [{ path: root, title: collection.title }] : []),
    ...(page > 1 ? [{ path: base, title }] : []),
  ];

  return (
    <>
      <Breadcrumbs trail={trail} current={page > 1 ? `Page ${page}` : title} />
      <div className="shell pt-10">
        <h1 className="page-title">{title}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">{collection.description}</p>
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div>
            {totalItems === 0 && <p>Nothing is listed here right now.</p>}
            <ul>
              {items.map((e) => (
                <li key={e.path} className="border-t border-line py-6 first:border-t-0 first:pt-0">
                  <p className="text-sm text-muted">
                    <time dateTime={e.date}>{formatDate(e.date!)}</time>
                    {e.category && `, ${e.category}`}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-balance">
                    <a href={e.path} className="link">{e.title}</a>
                  </h2>
                  <p className="mt-2 max-w-[70ch] leading-relaxed">{e.description}</p>
                </li>
              ))}
            </ul>
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-8 border-t border-line pt-6">
                <p className="text-sm text-muted">Page {page} of {totalPages}, {totalItems} items</p>
                <ul className="mt-3 flex flex-wrap gap-2 font-semibold">
                  {page > 1 && <PageLink href={listPath(base, page - 1)} label="Previous" rel="prev" />}
                  {Array.from({ length: totalPages }, (_, i) => (
                    <PageLink key={i} href={listPath(base, i + 1)} label={String(i + 1)} current={i + 1 === page} />
                  ))}
                  {page < totalPages && <PageLink href={listPath(base, page + 1)} label="Next" rel="next" />}
                </ul>
              </nav>
            )}
          </div>
          {categories.length > 1 && (
            <nav
              aria-label="Filter by category"
              className="order-first self-start border-t-4 border-river bg-mist p-5 lg:order-none"
            >
              <h2 className="font-bold">Filter by category</h2>
              <ul className="mt-3 text-sm">
                {[{ name: 'All', path: root }, ...categories].map((f) => (
                  <li key={f.path}>
                    <a
                      href={f.path}
                      aria-current={f.path === base ? 'true' : undefined}
                      className="link block py-1.5 aria-[current]:font-bold aria-[current]:text-ink"
                    >
                      {f.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}

function PageLink(props: { href: string; label: string; rel?: string; current?: boolean }) {
  const { href, label, rel, current } = props;
  return (
    <li>
      <a
        href={href}
        rel={rel}
        aria-current={current ? 'page' : undefined}
        className="block min-w-10 rounded border border-line px-3 py-2 text-center text-river hover:bg-mist aria-[current=page]:border-river aria-[current=page]:bg-river aria-[current=page]:text-white"
      >
        {label}
      </a>
    </li>
  );
}
