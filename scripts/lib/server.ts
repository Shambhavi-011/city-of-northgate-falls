import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { load } from 'js-yaml';

const ROOT = 'out';
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};

type Blueprint = { services: { routes: { type: string; source: string; destination: string }[] }[] };

/** Serves out/ the way Render does: files first, then render.yaml redirects (301), then a real 404. */
export function createStaticServer(): Server {
  const blueprint = load(readFileSync('render.yaml', 'utf8')) as Blueprint;
  const redirects = new Map(
    blueprint.services[0]!.routes.filter((r) => r.type === 'redirect').map((r) => [r.source, r.destination]),
  );

  return createServer((req, res) => {
    let pathname: string;
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const relative = normalize(pathname);
    let file = join(ROOT, relative);
    if (!relative.includes('..') && existsSync(file) && statSync(file).isDirectory()) {
      file = join(file, 'index.html');
    }
    if (!relative.includes('..') && existsSync(file)) {
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      res.end(readFileSync(file));
      return;
    }
    const destination = redirects.get(pathname) ?? redirects.get(pathname.replace(/\/$/, ''));
    if (destination) {
      res.writeHead(301, { location: destination }).end();
      return;
    }
    res.writeHead(404, { 'content-type': TYPES['.html'] });
    res.end(readFileSync(join(ROOT, '404.html')));
  });
}
