import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getSite } from '@/lib/routes';
import { collections } from '@/lib/site';

export const metadata: Metadata = { title: 'Site map', alternates: { canonical: '/sitemap/' } };

const lists = [...collections.map((c) => ({ path: `/${c.id}/`, title: c.title })), { path: '/documents/', title: 'Documents' }];

function Branch({ path }: { path: string }) {
  const items = getSite().children.get(path);
  return items && (
    <ul className="border-l border-line pl-4 text-sm">
      {items.map((e) => (
        <li key={e.path}>
          <a href={e.path} className="link block py-1">{e.title}</a>
          <Branch path={e.path} />
        </li>
      ))}
    </ul>
  );
}

export default function SiteMap() {
  return (
    <>
      <Breadcrumbs current="Site map" />
      <div className="shell pt-10">
        <h1 className="page-title">Site map</h1>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          {lists.map((l) => <li key={l.path}><a href={l.path} className="text-river underline">{l.title}</a></li>)}
        </ul>
        <div className="mt-8 gap-12 sm:columns-2">
          {getSite().children.get('/')?.map((top) => (
            <section key={top.path} className="mb-8">
              <h2 className="mb-2 text-lg font-bold"><a href={top.path} className="link">{top.title}</a></h2>
              <Branch path={top.path} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
