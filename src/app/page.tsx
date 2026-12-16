import type { Metadata } from 'next';
import { formatDate } from '@/lib/markdown';
import { getPageEntry, getSite } from '@/lib/routes';
import { mainSections, site } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const popular = [
  '/property-home-and-environment/garbage-and-organics/',
  '/property-home-and-environment/property-tax-and-assessment/',
  '/roads-parking-and-transportation/parking/',
  '/building-planning-and-business/building-and-renovating/',
  '/recreation-culture-and-community/recreation-programs-and-facilities/',
  '/property-home-and-environment/water-and-sewer-services/',
];

const sideLists = [
  { path: '/events/', title: 'Events', all: 'All events' },
  { path: '/council-meetings/', title: 'Council meetings', all: 'All meetings' },
];

export default function Home() {
  const { routes, children } = getSite();
  const pages = (paths: string[]) => paths.flatMap((p) => getPageEntry(p) ?? []);
  const first = (path: string, count: number) => {
    const route = routes.get(path);
    return route?.kind === 'list' ? route.items.slice(0, count) : [];
  };

  return (
    <>
      <section className="relative isolate overflow-hidden bg-river text-white">
        <svg viewBox="0 0 1200 400" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 -z-10 size-full" aria-hidden="true">
          <path d="M0 170 260 150 420 190 700 160 900 185 1200 150V400H0z" fill="#0a4a60" />
          <g className="hidden lg:inline">
            <path d="M690 172c70 34 290 34 370-4l14 232H676z" fill="#3f8ca3" />
            <path d="M722 184l26 7-4 209h-34zm66 12 44 4v200h-50zm92 5 22-1 4 200h-28zm66-4 40-7 14 210h-46zm76-13 16-6 14 222h-20z" fill="#8ec5d4" />
            <path d="M690 172c70 34 290 34 370-4" fill="none" stroke="#e3f2f6" strokeWidth="5" />
          </g>
          <path d="M0 340c200-40 380 20 600-5s420-35 600 5v60H0z" fill="#0a3d50" />
        </svg>
        <div className="shell py-16 sm:py-24">
          <h1 className="max-w-xl text-4xl font-bold text-balance sm:text-5xl">{site.name}</h1>
          <form action="/search/" role="search" className="mt-8 flex max-w-xl">
            <label htmlFor="q" className="sr-only">Search the site</label>
            <input
              id="q"
              name="q"
              type="search"
              required
              placeholder="Search services and news"
              className="min-w-0 flex-1 rounded-l bg-white px-4 py-3 text-ink placeholder:text-muted"
            />
            <button className="rounded-r bg-signal px-6 py-3 font-bold text-ink hover:brightness-95">Search</button>
          </form>
        </div>
      </section>

      <nav aria-label="Popular services" className="bg-river-dark text-white">
        <ul className="shell grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {pages(popular).map((page) => (
            <li key={page.path}>
              <a href={page.path} className="flex h-full items-center justify-center px-3 py-5 text-center text-sm font-semibold hover:bg-river">
                {page.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shell grid gap-14 pt-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <h2 className="section-title">Latest news</h2>
          <ul className="mt-5">
            {first('/news/', 5).map((n) => (
              <li key={n.path} className="border-t border-line py-5">
                <h3 className="text-lg font-bold"><a href={n.path} className="link">{n.title}</a></h3>
                <p className="mt-1 text-sm text-muted">{formatDate(n.date!)}</p>
                <p className="mt-2 max-w-[65ch]">{n.description}</p>
              </li>
            ))}
          </ul>
          <a href="/news/" className="font-semibold text-river underline">All news</a>
        </section>
        <div className="space-y-12">
          {sideLists.map(({ path, title, all }) => (
            <section key={path}>
              <h2 className="section-title">{title}</h2>
              <ul className="mt-5">
                {first(path, 4).map((e) => (
                  <li key={e.path} className="border-t border-line py-3">
                    <a href={e.path} className="link font-semibold">{e.title}</a>
                    <p className="text-sm text-muted">{formatDate(e.date!)}</p>
                  </li>
                ))}
              </ul>
              <a href={path} className="font-semibold text-river underline">{all}</a>
            </section>
          ))}
        </div>
      </div>

      <section className="mt-16 bg-mist py-14">
        <div className="shell">
          <h2 className="section-title">City services</h2>
          <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {pages(mainSections).map((page) => (
              <div key={page.path} className="border-t-4 border-river pt-4">
                <h3 className="font-bold"><a href={page.path} className="hover:underline">{page.title}</a></h3>
                <ul className="mt-2 text-sm">
                  {(children.get(page.path) ?? []).slice(0, 6).map((c) => (
                    <li key={c.path}><a href={c.path} className="link block py-1">{c.title}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
