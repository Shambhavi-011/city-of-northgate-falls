import { absoluteUrl } from '@/lib/site';

export type Crumb = { path: string; title: string };

export function Breadcrumbs({ trail = [], current }: { trail?: Crumb[]; current: string }) {
  const items = [{ path: '/', title: 'Home' }, ...trail];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, item: absoluteUrl(i.path) })),
      { '@type': 'ListItem', position: items.length + 1, name: current },
    ],
  };
  return (
    <nav aria-label="Breadcrumb" className="border-b border-line bg-mist">
      <ol className="shell flex flex-wrap gap-x-2 py-3 text-sm text-muted">
        {items.map((i) => (
          <li key={i.path} className="flex gap-2">
            <a href={i.path} className="link">{i.title}</a>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </nav>
  );
}
