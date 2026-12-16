import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="shell py-20">
      <h1 className="page-title">Page not found</h1>
      <p className="mt-4 max-w-[60ch] text-lg">
        This address doesn’t match any page. It may have been removed or renamed.
      </p>
      <p className="mt-6">
        <a href="/search/" className="text-river underline">Search the site</a> or browse the{' '}
        <a href="/sitemap/" className="text-river underline">site map</a>.
      </p>
    </div>
  );
}
