import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { pdfPath } from '@/lib/content';
import { formatDate } from '@/lib/markdown';
import { listedEntries } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Documents',
  description: 'Downloadable PDF guides and council meeting records.',
  alternates: { canonical: '/documents/' },
};

export default function Documents() {
  const entries = listedEntries().filter((e) => e.pdf);
  const groups = [
    { title: 'Guides and policies', items: entries.filter((e) => !e.collection) },
    {
      title: 'Council and committee records',
      items: entries.filter((e) => e.collection).sort((a, b) => b.date!.localeCompare(a.date!)),
    },
  ];
  return (
    <>
      <Breadcrumbs current="Documents" />
      <div className="shell pt-10">
        <h1 className="page-title">Documents</h1>
        {groups.map(({ title, items }) => (
          <section key={title} className="mt-10">
            <h2 className="section-title">{title}</h2>
            <ul className="mt-4">
              {items.map((e) => (
                <li key={e.path} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-3">
                  <a href={e.path} className="link font-semibold">{e.title}</a>
                  <span className="text-sm text-muted">
                    {formatDate(e.date ?? e.updated)}
                    <a href={pdfPath(e)} className="ml-4 font-semibold text-river underline">
                      PDF<span className="sr-only"> of {e.title}</span>
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
