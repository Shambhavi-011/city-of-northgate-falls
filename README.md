# Northgate Falls: crawler test site

A static website for a fictional city, used as a target for testing crawlers. About 480 pages,
real pagination, PDFs, and a set of edge cases with known expected results.

Built with Next.js (static export), TypeScript and Tailwind CSS. There is no server, database or API.

## Run it

```bash
npm install
npm run dev                        # http://localhost:3000, reloads as you edit
npm run build && npm start         # the production site at http://localhost:4173
npm run verify                     # crawls the build and checks links, sitemap and test cases
```

## Change content and test your crawler

Every page is a Markdown file in `content/`.

| Task | How |
| --- | --- |
| Add a page | `npm run page:new -- pages/city-government/open-data "Open Data"` |
| Add a news item | `npm run page:new -- news/new-bridge-opens "New bridge opens" "City Hall"` |
| Edit a page | Change the Markdown file |
| Delete a page | Delete the file |

Then run `npm run build`, commit everything including `content.lock.json`, and push.

`sitemap.xml` is generated from the same list as the pages, so it always matches the site:

- **Added:** the URL appears, and the page is linked from its parent section automatically.
- **Edited:** `<lastmod>` becomes the build time. Unchanged pages keep their old date.
- **Deleted:** the URL disappears and returns a real 404.

Edits are detected by comparing each file with its hash in `content.lock.json`. If you edit on
GitHub's website instead, the sitemap still updates, but that page gets a new `<lastmod>` on every
deploy until someone runs a build locally and commits the result.

List pages use the newest date among the items they show, so deleting an item can move their
`<lastmod>` backwards.

### Front matter

| Field | Meaning |
| --- | --- |
| `title` | Required |
| `description` | Meta description and list summary |
| `date`, `category` | `date` is required for news, events, council meetings and careers |
| `details` | Extra facts shown above the text, such as location |
| `pdf: true` | Also publish the page as a PDF |
| `noindex: true` | Add a robots noindex tag and leave it out of the sitemap |
| `unlisted: true` | Keep it in the sitemap but link to it from nowhere |
| `sitemap: false` | Leave it out of the sitemap |
| `canonical: /path/` | Mark it as a duplicate of another page |

## Crawler test cases

`/test-lab/` lists each case and its expected result: orphan page, JavaScript-only content and links,
deep nesting, robots.txt block, noindex, canonical duplicates, redirect chain and loop, broken links,
a 600-row page and non-Latin text.

Redirects are defined in `render.yaml`. `npm start` follows the same rules locally.

## Deploy to Render

1. Push this folder to a GitHub repository.
2. In Render, choose **New > Blueprint** and select the repository. `render.yaml` holds the settings.

Render supplies the site address during the build, so sitemap URLs are correct without setup. With a
custom domain, set `SITE_URL` to it, for example `https://demo.example.com`.

Googlebot and Bingbot get a `noindex` tag so the demo stays out of search results. Other crawlers are
not affected.

## Where the content came from

Service pages and news were adapted once from a public municipal website. City name, people, phone
numbers, emails and addresses were replaced, and pages about individuals were left out. Replacement
was automated, so review the text before using it for anything other than testing. Events, council
meetings and careers are invented.

`scripts/scrape-*.ts` is kept for reference. **Re-running `scrape:convert` overwrites edits to imported pages.**
