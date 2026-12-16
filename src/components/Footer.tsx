import { getPageEntry } from '@/lib/routes';
import { mainSections, site } from '@/lib/site';

const more = [
  { path: '/news/rss.xml', title: 'News RSS feed' },
  { path: '/sitemap/', title: 'Site map' },
  { path: '/test-lab/', title: 'Crawler test lab' },
];

export function Footer() {
  const services = mainSections.flatMap((path) => getPageEntry(path) ?? []);
  return (
    <footer className="mt-20 bg-river-dark text-white">
      <div className="shell grid gap-10 py-12 sm:grid-cols-3">
        <div>
          <h2 className="font-bold">{site.name}</h2>
          <address className="mt-3 text-sm leading-relaxed not-italic">
            {site.address}
            <br />
            {site.phone}
            <br />
            {site.email}
          </address>
        </div>
        <FooterLinks title="City services" links={services} />
        <FooterLinks title="More" links={more} />
      </div>
      <p className="shell border-t border-white/20 py-5 text-sm">
        Fictional municipality for software testing, not affiliated with any real city. Do not rely on
        anything here for services, fees or emergencies.
      </p>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: { path: string; title: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.path}><a href={l.path} className="hover:underline">{l.title}</a></li>
        ))}
      </ul>
    </nav>
  );
}
