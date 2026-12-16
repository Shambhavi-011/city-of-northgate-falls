import { Marked } from 'marked';
import { slugify } from './routes';

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function renderMarkdown(source: string): string {
  const seen = new Map<string, number>();
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const base = slugify(html.replace(/<[^>]+>/g, '')) || 'section';
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        return `<h${depth} id="${n ? `${base}-${n}` : base}">${html}</h${depth}>\n`;
      },
      link({ href, tokens }) {
        const rel = /^https?:/.test(href) ? ' rel="noopener"' : '';
        return `<a href="${escapeAttr(href)}"${rel}>${this.parser.parseInline(tokens)}</a>`;
      },
      table(token) {
        const cell = (tag: string, c: (typeof token.header)[number]) =>
          `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = token.header.map((c) => cell('th', c)).join('');
        const rows = token.rows.map((r) => `<tr>${r.map((c) => cell('td', c)).join('')}</tr>`).join('');
        return `<div class="table-scroll" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  return marked.parse(source, { async: false });
}

export function formatDate(iso: string): string {
  return new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
