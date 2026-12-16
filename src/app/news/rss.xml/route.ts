import { listedEntries } from '@/lib/routes';
import { absoluteUrl, site } from '@/lib/site';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET() {
  const items = listedEntries()
    .filter((e) => e.collection === 'news')
    .sort((a, b) => b.date!.localeCompare(a.date!))
    .slice(0, 20)
    .map((e) => {
      const url = absoluteUrl(e.path);
      const date = new Date(`${e.date}T12:00:00Z`).toUTCString();
      return `<item><title>${esc(e.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${date}</pubDate><description>${esc(e.description)}</description></item>`;
    });
  const channel = `<title>${site.name} News</title><link>${absoluteUrl('/news/')}</link><description>Latest news</description>`;
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>${channel}\n${items.join('\n')}\n</channel></rss>\n`,
    { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } },
  );
}
