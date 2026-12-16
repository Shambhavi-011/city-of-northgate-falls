import { getPageEntry, getSite } from '@/lib/routes';
import { mainSections, site } from '@/lib/site';

const quickLinks = [
  ['/news/', 'News'],
  ['/events/', 'Events'],
  ['/council-meetings/', 'Council Meetings'],
  ['/careers/', 'Careers'],
  ['/documents/', 'Documents'],
  ['/city-government/contact-us/', 'Contact Us'],
  ['/search/', 'Search'],
] as const;

export function Header() {
  const { children } = getSite();
  const sections = mainSections.flatMap((path) => {
    const page = getPageEntry(path);
    return page ? [{ path, title: page.title, links: children.get(path) ?? [] }] : [];
  });

  return (
    <header>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to main content
      </a>
      <p className="bg-signal px-4 py-1.5 text-center text-sm font-medium">
        Demo site. {site.name} is fictional and this site exists only for crawler testing.
      </p>

      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <a href="/" className="flex items-center gap-3">
          <img src="/logo.svg" alt="" width="44" height="44" />
          <span className="leading-tight">
            <span className="block text-sm text-muted">City of</span>{' '}
            <span className="block text-xl font-bold text-river-dark">{site.shortName}</span>
          </span>
        </a>
        <nav aria-label="Quick links">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
            {quickLinks.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="link inline-block py-1">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Menus open on hover or keyboard focus, so every link is in the HTML without JavaScript. */}
      <nav aria-label="Main" className="relative hidden bg-river-dark text-white lg:block">
        <ul className="shell flex">
          {sections.map((s) => (
            <li key={s.path} className="group flex-1">
              <a
                href={s.path}
                className="-ml-3 flex h-full items-center px-3 py-3 text-sm font-semibold leading-snug group-focus-within:bg-river group-hover:bg-river"
              >
                {s.title}
              </a>
              <div className="invisible absolute inset-x-0 top-full z-40 border-b-4 border-river bg-white text-ink opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul className="shell columns-3 gap-8 py-6">
                  {s.links.map((l) => (
                    <li key={l.path} className="break-inside-avoid">
                      <a href={l.path} className="link block py-1.5 text-sm">{l.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <details className="bg-river-dark text-white lg:hidden">
        <summary className="shell cursor-pointer py-3 font-semibold">Menu</summary>
        <ul className="shell pb-4">
          {sections.map((s) => (
            <li key={s.path} className="border-t border-white/20">
              <a href={s.path} className="block py-3">{s.title}</a>
            </li>
          ))}
        </ul>
      </details>
    </header>
  );
}
