import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { marked, type Token } from 'marked';
import type { Entry } from '../../src/lib/content';
import { site } from '../../src/lib/site';

const PAGE = { width: 612, height: 792, margin: 64 };
const INK = rgb(0.11, 0.16, 0.22);
const MUTED = rgb(0.38, 0.44, 0.5);

/** Standard PDF fonts only cover WinAnsi. */
const ascii = (s: string) =>
  s
    .replace(/&amp;/g, '&').replace(/&#39;|[‘’]/g, "'").replace(/&quot;|[“”]/g, '"')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[^\x20-\x7e\xa1-\xff]/g, ' ');

const plain = (md: string) => ascii(marked.parseInline(md, { async: false }).replace(/<[^>]+>/g, ''));

type Block = { text: string; size: number; bold?: boolean; indent?: number; gap: number };

function toBlocks(tokens: Token[]): Block[] {
  return tokens.flatMap((t): Block[] => {
    switch (t.type) {
      case 'heading':
        return [{ text: plain(t.text), size: t.depth <= 2 ? 14 : 12, bold: true, gap: 14 }];
      case 'paragraph':
        return [{ text: plain(t.text), size: 10.5, gap: 8 }];
      case 'list':
        return t.items.map((item: { text: string }, i: number) => ({
          text: `${t.ordered ? `${i + 1}.` : '·'} ${plain(item.text)}`,
          size: 10.5,
          indent: 14,
          gap: 4,
        }));
      case 'table':
        return t.rows.map((row: { text: string }[]) => ({
          text: row.map((c) => plain(c.text)).join('  |  '),
          size: 10,
          indent: 14,
          gap: 4,
        }));
      default:
        return [];
    }
  });
}

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > width) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderPdf(entry: Entry): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const stamp = new Date(entry.updated);
  doc.setTitle(entry.title);
  doc.setAuthor(site.name);
  doc.setSubject(entry.description);
  doc.setCreationDate(stamp);
  doc.setModificationDate(stamp);

  let page = doc.addPage([PAGE.width, PAGE.height]);
  let y = PAGE.height - PAGE.margin;
  const draw = ({ text, size, bold: isBold, indent = 0, gap }: Block, color = INK) => {
    const font = isBold ? bold : regular;
    y -= gap;
    for (const line of wrap(text, font, size, PAGE.width - PAGE.margin * 2 - indent)) {
      if (y < PAGE.margin + size) {
        page = doc.addPage([PAGE.width, PAGE.height]);
        y = PAGE.height - PAGE.margin;
      }
      page.drawText(line, { x: PAGE.margin + indent, y, size, font, color });
      y -= size * 1.45;
    }
  };

  draw({ text: `${site.name} - fictional demo document`, size: 9, gap: 0 }, MUTED);
  draw({ text: ascii(entry.title), size: 20, bold: true, gap: 12 });
  const facts = { ...(entry.date ? { Date: entry.date } : {}), ...entry.details };
  for (const [k, v] of Object.entries(facts)) draw({ text: ascii(`${k}: ${v}`), size: 10, gap: 0 }, MUTED);
  for (const block of toBlocks(marked.lexer(entry.body))) draw(block);

  const pages = doc.getPages();
  pages.forEach((p, i) =>
    p.drawText(`Page ${i + 1} of ${pages.length}`, {
      x: PAGE.margin, y: PAGE.margin / 2, size: 8, font: regular, color: MUTED,
    }),
  );
  return doc.save();
}
