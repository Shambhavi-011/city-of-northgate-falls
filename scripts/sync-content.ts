/**
 * Stamps `updated` (the sitemap <lastmod>) on every content file whose text changed since the last
 * run, then regenerates PDF copies. Runs automatically before `dev` and `build`.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pdfPath, readContent } from '../src/lib/content';
import { renderPdf } from './lib/pdf';

const LOCK_FILE = 'content.lock.json';
const STAMP = /^updated:.*\r?\n/m;

const baseline = process.argv.includes('--baseline');
const lock: Record<string, string> = existsSync(LOCK_FILE)
  ? JSON.parse(readFileSync(LOCK_FILE, 'utf8'))
  : {};
const next: Record<string, string> = {};
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const changed: string[] = [];

const hash = (s: string) =>
  createHash('sha256').update(s.replace(STAMP, '').replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);

for (const { file } of readContent()) {
  const source = readFileSync(file, 'utf8');
  next[file] = hash(source);
  if (baseline || lock[file] === next[file]) continue;
  const line = `updated: '${now}'\n`;
  const end = source.indexOf('\n---', 3);
  const front = source.slice(0, end + 1);
  const stamped = STAMP.test(front) ? front.replace(STAMP, line) : front + line;
  writeFileSync(file, stamped + source.slice(end + 1));
  changed.push(`${lock[file] ? 'edited ' : 'added  '} ${file}`);
}
for (const file of Object.keys(lock)) if (!(file in next)) changed.push(`removed ${file}`);

const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(LOCK_FILE, `${JSON.stringify(sorted, null, 2)}\n`);

rmSync('public/documents', { recursive: true, force: true });
mkdirSync('public/documents', { recursive: true });
const written = new Set<string>();
for (const entry of readContent().filter((e) => e.pdf)) {
  const path = pdfPath(entry);
  if (written.has(path)) throw new Error(`Two pages produce the same PDF: ${path}`);
  written.add(path);
  writeFileSync(join('public', path), await renderPdf(entry));
}

console.log(changed.length ? changed.join('\n') : 'content unchanged');
console.log(`${Object.keys(next).length} content files, ${written.size} PDFs`);
