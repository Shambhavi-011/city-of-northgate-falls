/**
 * Create a content file from a template.
 *   npm run page:new -- pages/city-government/open-data "Open Data"
 *   npm run page:new -- news/new-bridge-opens "New bridge opens" "Media Releases & News"
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import matter from 'gray-matter';
import { collections } from '../src/lib/site';

const [target, title, category] = process.argv.slice(2);
const roots = ['pages', ...collections.map((c) => c.id)];
const root = target?.split('/')[0];

if (!target || !title || !root || !roots.includes(root) || !/^[a-z0-9-]+(\/[a-z0-9-]+)+$/.test(target)) {
  console.error(`Usage: npm run page:new -- <${roots.join('|')}>/<slug> "Title" ["Category"]`);
  process.exit(1);
}
const file = join('content', `${target}.md`);
if (existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(1);
}
const collection = collections.find((c) => c.id === root);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(
  file,
  matter.stringify('\nWrite the page content here.\n', {
    title,
    description: title,
    ...(collection ? { date: new Date().toISOString().slice(0, 10), category: category ?? 'General' } : {}),
  }),
);
const slug = target.slice(root.length + 1);
console.log(`created ${file}\nURL     ${collection ? collection.entryBase : '/'}${slug}/`);
