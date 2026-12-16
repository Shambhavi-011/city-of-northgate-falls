import { listedEntries } from '@/lib/routes';

export const dynamic = 'force-static';

const plainText = (md: string) =>
  md.replace(/\]\([^)]*\)|[#*_[\]|\\]/g, ' ').replace(/\s+/g, ' ').toLowerCase();

export function GET() {
  return Response.json(
    listedEntries().map((e) => ({
      path: e.path,
      title: e.title,
      description: e.description,
      section: e.path.split('/')[1],
      text: plainText(e.body).slice(0, 1500),
    })),
  );
}
