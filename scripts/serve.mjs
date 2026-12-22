// Minimal static file server for local preview of dist/.
// Usage: node scripts/serve.mjs   (PORT=4173 by default)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

http
  .createServer((req, res) => {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      res.writeHead(400);
      return res.end('Bad request');
    }
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400);
      return res.end('Bad request');
    }
    let file = path.normalize(path.join(DIST, pathname));
    if (file !== DIST && !file.startsWith(DIST + path.sep)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    fs.stat(file, (err, st) => {
      if (!err && st.isDirectory()) {
        if (!pathname.endsWith('/')) {
          res.writeHead(301, { Location: pathname + '/' + url.search });
          return res.end();
        }
        file = path.join(file, 'index.html');
      }
      fs.readFile(file, (e, buf) => {
        if (e) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          try {
            return res.end(fs.readFileSync(path.join(DIST, '404.html')));
          } catch {
            return res.end('Not found');
          }
        }
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        });
        res.end(buf);
      });
    });
  })
  .listen(PORT, () => {
    console.log(`Emoji小捕手 preview: http://localhost:${PORT}`);
  });
