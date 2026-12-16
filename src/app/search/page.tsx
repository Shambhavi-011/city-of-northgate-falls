import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SearchResults } from '@/components/SearchResults';

export const metadata: Metadata = { title: 'Search', alternates: { canonical: '/search/' } };

export default function SearchPage() {
  return (
    <>
      <Breadcrumbs current="Search" />
      <div className="shell pt-10">
        <h1 className="page-title">Search</h1>
        <SearchResults />
      </div>
    </>
  );
}
