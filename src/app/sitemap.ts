import type { MetadataRoute } from 'next';
import { sitemapEntries } from '@/lib/routes';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries().map(({ path, lastmod }) => ({ url: absoluteUrl(path), lastModified: lastmod }));
}
