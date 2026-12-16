import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EntryPage } from '@/components/EntryPage';
import { ListPage } from '@/components/ListPage';
import { getSite } from '@/lib/routes';

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...getSite().routes.keys()].map((path) => ({ slug: path.split('/').filter(Boolean) }));
}

async function findRoute({ params }: Props) {
  return getSite().routes.get(`/${(await params).slug.join('/')}/`);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const route = await findRoute(props);
  if (!route) return {};
  if (route.kind === 'list') {
    const { category, collection, page } = route;
    const title = [category, collection.title, page > 1 && `Page ${page}`].filter(Boolean).join(', ');
    return { title, description: collection.description, alternates: { canonical: route.path } };
  }
  const { entry } = route;
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: entry.canonical ?? entry.path },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: entry.path,
      ...(entry.collection === 'news'
        ? { type: 'article', publishedTime: entry.date, modifiedTime: entry.updated }
        : { type: 'website' }),
    },
    ...(entry.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page(props: Props) {
  const route = await findRoute(props);
  if (!route) notFound();
  return route.kind === 'list' ? <ListPage route={route} /> : <EntryPage route={route} />;
}
