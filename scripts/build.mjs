// Static site generator for Emoji小捕手 (Emoji Catcher).
// Usage: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, LOCALES } from '../src/i18n/index.mjs';
import { loadData } from '../src/data.mjs';
import {
  renderHome, renderCategory, renderKaomojiHome, renderKaomojiCategory,
  renderSymbolsHome, renderSymbolsCategory, renderProsePage, render404,
} from '../src/pages.mjs';
import { renderEmojiPage } from '../src/detail.mjs';
import {
  homePath, categoryPath, emojiPath, kaomojiPath, kaomojiCategoryPath,
  symbolsPath, symbolsCategoryPath, aboutPath, privacyPath, searchTextFor,
} from '../src/ui.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SRC_ASSETS = path.join(ROOT, 'src', 'assets');

const t0 = Date.now();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const site = loadData();
console.log(`Data: ${site.emojis.length} emojis, ${site.categories.length} categories (${site.categories.length - site.categories.filter((c) => c.kind !== 'group').length} groups + ${site.categories.filter((c) => c.kind !== 'group').length} collections), ${site.kaomoji.all.length} kaomoji in ${site.kaomoji.categories.length} categories, ${site.symbols.all.length} symbols in ${site.symbols.categories.length} categories, ${site.popular.length} popular, ${LOCALES.length} locales`);

// Sanity: every locale must define the same UI keys as English.
const enKeys = Object.keys(LOCALES[0].t).sort().join(',');
const baseCats = site.categories.filter((c) => c.kind === 'group');
const collCats = site.categories.filter((c) => c.kind !== 'group');
const collKeys = collCats.map((c) => c.key).sort().join(',');
if (!collCats.length || collCats.some((c) => !c.emojis.length)) throw new Error('collection metadata is empty');
for (const l of LOCALES) {
  const keys = Object.keys(l.t).sort().join(',');
  if (keys !== enKeys) throw new Error(`i18n key mismatch for locale ${l.code}`);
  if (!l.catTaglines || Object.keys(l.catTaglines).length !== baseCats.length) {
    throw new Error(`catTaglines mismatch for locale ${l.code}`);
  }
  if (!l.collections || Object.keys(l.collections).sort().join(',') !== collKeys) {
    throw new Error(`collections mismatch for locale ${l.code}`);
  }
  for (const c of collCats) {
    const info = l.collections[c.key];
    if (!info?.name || !info?.tagline) throw new Error(`missing collection name/tagline for ${c.key} in ${l.code}`);
  }
}

function write(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
const pageFile = (urlPath) => path.join(urlPath.replace(/^\//, ''), 'index.html');
const abs = (p) => SITE.origin + p;
const xesc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------------------------------------------------------------- static assets
for (const f of fs.readdirSync(SRC_ASSETS)) {
  const src = path.join(SRC_ASSETS, f);
  if (!fs.statSync(src).isFile()) continue;
  const dest = path.join(DIST, 'assets', f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

// ---------------------------------------------------------------- pages
let pageCount = 0;
for (const locale of LOCALES) {
  write(pageFile(homePath(locale)), renderHome(locale, site));
  pageCount += 1;
  for (const cat of site.categories) {
    write(pageFile(categoryPath(locale, cat)), renderCategory(locale, site, cat));
    pageCount += 1;
  }
  write(pageFile(kaomojiPath(locale)), renderKaomojiHome(locale, site));
  pageCount += 1;
  for (const kcat of site.kaomoji.categories) {
    write(pageFile(kaomojiCategoryPath(locale, kcat)), renderKaomojiCategory(locale, site, kcat));
    pageCount += 1;
  }
  write(pageFile(symbolsPath(locale)), renderSymbolsHome(locale, site));
  pageCount += 1;
  for (const scat of site.symbols.categories) {
    write(pageFile(symbolsCategoryPath(locale, scat)), renderSymbolsCategory(locale, site, scat));
    pageCount += 1;
  }
  write(pageFile(aboutPath(locale)), renderProsePage(locale, site, 'about'));
  write(pageFile(privacyPath(locale)), renderProsePage(locale, site, 'privacy'));
  pageCount += 2;
  for (const e of site.emojis) {
    write(pageFile(emojiPath(locale, e)), renderEmojiPage(locale, site, e));
    pageCount += 1;
  }
}
write('404.html', render404(site));

// Convenience redirect for /en/ -> /
write('en/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Emoji Catcher</title><link rel="canonical" href="${SITE.origin}/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/"><script>location.replace('/')</script></head><body><a href="/">Emoji Catcher</a></body></html>`);

// ---------------------------------------------------------------- search indexes
// Item shape: [emoji, slug, label, searchText, group, order, popularity]
const popularity = new Map(site.popular.map((e, i) => [e.slug, Math.max(0, Math.round(100 - i * 0.8))]));
for (const locale of LOCALES) {
  const extra = locale.code === 'en' ? [] : ['en'];
  const arr = site.emojis.map((e) => {
    const loc = e.i18n[locale.code];
    const text = searchTextFor(e, locale.code, extra).toLowerCase();
    return [e.emoji, e.slug, loc.label, text, e.group, e.order, popularity.get(e.slug) || 0];
  });
  write(`${locale.prefix}/search-index.json`, JSON.stringify(arr));
}

// ---------------------------------------------------------------- sitemaps
const today = new Date().toISOString().slice(0, 10);
const altLinks = (suffix) =>
  [
    ...LOCALES.map((l) => `<xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${xesc(abs(l.prefix + suffix))}"/>`),
    `<xhtml:link rel="alternate" hreflang="x-default" href="${xesc(abs(suffix))}"/>`,
  ].join('');

// Static pages sitemap (homes, categories, kaomoji, about, privacy) with hreflang alternates.
const staticSuffixes = [
  '/', '/about/', '/privacy/',
  ...site.categories.map((c) => `/category/${c.key}/`),
  '/kaomoji/',
  ...site.kaomoji.categories.map((c) => `/kaomoji/${c.key}/`),
  '/symbols/',
  ...site.symbols.categories.map((c) => `/symbols/${c.key}/`),
];
let pagesXml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
for (const suffix of staticSuffixes) {
  const priority = suffix === '/' ? '1.0' : suffix.startsWith('/category/') || suffix.startsWith('/kaomoji/') || suffix.startsWith('/symbols/') ? '0.8' : '0.4';
  for (const l of LOCALES) {
    pagesXml += `<url><loc>${xesc(abs(l.prefix + suffix))}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority>${altLinks(suffix)}</url>\n`;
  }
}
pagesXml += '</urlset>\n';
write('sitemaps/pages.xml', pagesXml);

const sitemapFiles = ['sitemaps/pages.xml'];
for (const l of LOCALES) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const e of site.emojis) {
    xml += `<url><loc>${xesc(abs(emojiPath(l, e)))}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>\n`;
  }
  xml += '</urlset>\n';
  const file = `sitemaps/emojis-${l.code}.xml`;
  write(file, xml);
  sitemapFiles.push(file);
}

let indexXml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const f of sitemapFiles) {
  indexXml += `<sitemap><loc>${xesc(abs('/' + f))}</loc><lastmod>${today}</lastmod></sitemap>\n`;
}
indexXml += '</sitemapindex>\n';
write('sitemap.xml', indexXml);

// ---------------------------------------------------------------- robots, manifest, headers
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);

write(
  'site.webmanifest',
  JSON.stringify(
    {
      name: 'Emoji小捕手 — Emoji Catcher',
      short_name: 'Emoji小捕手',
      description: '一键复制 Emoji 表情符号 · Copy any emoji in one click',
      start_url: '/',
      display: 'standalone',
      background_color: '#fff8f1',
      theme_color: '#6c4bf4',
      icons: [
        { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    null,
    2,
  ),
);

write(
  '_headers',
  `/assets/*\n  Cache-Control: public, max-age=604800\n\n/search-index.json\n  Cache-Control: public, max-age=3600\n\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`,
);

// ---------------------------------------------------------------- report
const countFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, d) => n + (d.isDirectory() ? countFiles(path.join(dir, d.name)) : 1), 0);
console.log(`Built ${pageCount} HTML pages (+404) and ${countFiles(DIST)} files in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${DIST}`);
