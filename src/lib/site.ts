const url = process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:4173';

export const site = {
  name: 'City of Northgate Falls',
  shortName: 'Northgate Falls',
  tagline: 'A fictional city, built for testing crawlers',
  /** Absolute origin, no trailing slash. Render sets RENDER_EXTERNAL_URL during the build. */
  url: url.replace(/\/+$/, ''),
  phone: '555-555-0100',
  email: 'service@northgatefalls.example',
  address: '100 Civic Square, Northgate Falls',
} as const;

export const absoluteUrl = (path: string) => site.url + path;

export const PAGE_SIZE = 10;

export type CollectionId = 'news' | 'events' | 'council-meetings' | 'careers';

export type Collection = {
  id: CollectionId;
  title: string;
  description: string;
  /** URL prefix for individual entries. */
  entryBase: string;
  order: 'newest' | 'soonest';
  dateLabel: string;
};

export const collections: Collection[] = [
  {
    id: 'news',
    title: 'News',
    description: 'Media releases, public notices and updates from City departments.',
    entryBase: '/news/posts/',
    order: 'newest',
    dateLabel: 'Published',
  },
  {
    id: 'events',
    title: 'Events',
    description: 'Festivals, workshops, public skating and community gatherings across the city.',
    entryBase: '/events/',
    order: 'soonest',
    dateLabel: 'Date',
  },
  {
    id: 'council-meetings',
    title: 'Council Meetings',
    description: 'Agendas, decisions and downloadable records for Council and its committees.',
    entryBase: '/council-meetings/',
    order: 'newest',
    dateLabel: 'Meeting date',
  },
  {
    id: 'careers',
    title: 'Careers',
    description: 'Current full-time, part-time and seasonal openings with the City.',
    entryBase: '/careers/',
    order: 'newest',
    dateLabel: 'Posted',
  },
];

export const mainSections = [
  '/property-home-and-environment/',
  '/recreation-culture-and-community/',
  '/building-planning-and-business/',
  '/roads-parking-and-transportation/',
  '/city-government/',
];
