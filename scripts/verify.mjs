// Post-build verification: SEO tags, JSON-LD, internal links, sitemaps.
// Usage: node scripts/verify.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://emoji.webcoding.com.cn';

const errors = [];
const err = (file, msg) => { if (errors.length < 60) errors.push(`${file}: ${msg}`); else errors.count = (errors.count || 0) + 1; };

function walk(dir, base = '') {
  const out = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...walk(path.join(dir, d.name), rel));
    else out.push(rel);
  }
  return out;
}

const files = walk(DIST);
const urlSet = new Set();
for (const f of files) {
  if (f.endsWith('/index.html')) urlSet.add('/' + f.slice(0, -'index.html'.length));
  else urlSet.add('/' + f);
}
urlSet.add('/');

const htmlFiles = files.filter((f) => f.endsWith('.html'));
const titles = new Map();
const stats = { pages: 0, jsonLd: 0, links: 0 };

for (const f of htmlFiles) {
  const html = fs.readFileSync(path.join(DIST, f), 'utf8');
  const urlPath = f === 'index.html' ? '/' : f.endsWith('/index.html') ? '/' + f.slice(0, -'index.html'.length) : '/' + f;
  const is404 = f === '404.html';
  const isRedirect = f === 'en/index.html';
  if (isRedirect) continue;

  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!title) err(f, 'missing title');
  if (!desc) err(f, 'missing description');
  if (!canonical) err(f, 'missing canonical');
  if (canonical && !is404 && canonical !== ORIGIN + urlPath) err(f, `canonical mismatch: ${canonical} vs ${ORIGIN + urlPath}`);
  if (title) {
    if (titles.has(title)) err(f, `duplicate title with ${titles.get(title)}: ${title}`);
    else titles.set(title, f);
  }
  const alts = (html.match(/<link rel="alternate" hreflang="/g) || []).length;
  if (alts !== 6) err(f, `expected 6 hreflang alternates, got ${alts}`);
  if (!/<meta property="og:title"/.test(html)) err(f, 'missing og:title');
  if (!/<meta name="twitter:card"/.test(html)) err(f, 'missing twitter card');
  if (!/<html lang="[A-Za-z-]+"/.test(html.slice(0, 200))) err(f, 'missing html lang');

  // JSON-LD
  const lds = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!is404 && !lds.length) err(f, 'missing JSON-LD');
  for (const m of lds) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed['@context'] !== 'https://schema.org') err(f, 'bad @context');
      stats.jsonLd += 1;
    } catch (e) { err(f, 'invalid JSON-LD: ' + e.message); }
  }

  // Visible text placeholders (strip scripts/styles)
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const leftover = visible.match(/\{(count|cats|langs|label|q|name|tagline|category|version|keywords|year|search_term_string)\}/);
  if (leftover) err(f, `unformatted placeholder ${leftover[0]}`);

  // Internal links & assets
  for (const m of visible.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const raw = m[1].replace(/&amp;/g, '&');
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean || clean === '/') { if (!urlSet.has('/')) err(f, 'missing root'); continue; }
    stats.links += 1;
    if (!urlSet.has(clean)) err(f, `broken internal link: ${raw}`);
  }
  // aria-labelled links need text or aria-label
  stats.pages += 1;
}

// Sitemaps
const smFiles = fs.readdirSync(path.join(DIST, 'sitemaps'));
let smUrls = 0;
for (const sm of smFiles) {
  const xml = fs.readFileSync(path.join(DIST, 'sitemaps', sm), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]*)<\/loc>/g)) {
    const u = m[1];
    if (!u.startsWith(ORIGIN)) { err('sitemap ' + sm, 'foreign loc ' + u); continue; }
    const p = u.slice(ORIGIN.length);
    if (!urlSet.has(p)) err('sitemap ' + sm, 'missing target ' + p);
    smUrls += 1;
  }
  for (const m of xml.matchAll(/<xhtml:link[^>]*href="([^"]*)"/g)) {
    const p = m[1].slice(ORIGIN.length);
    if (!urlSet.has(p)) err('sitemap ' + sm, 'missing alternate target ' + p);
  }
}
const indexXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
for (const m of indexXml.matchAll(/<loc>([^<]*)<\/loc>/g)) {
  const p = m[1].slice(ORIGIN.length);
  if (!urlSet.has(p)) err('sitemap.xml', 'missing child sitemap ' + p);
}

// robots & manifest
const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) err('robots.txt', 'missing sitemap line');
try { JSON.parse(fs.readFileSync(path.join(DIST, 'site.webmanifest'), 'utf8')); } catch { err('site.webmanifest', 'invalid JSON'); }

// Search indexes
for (const code of ['', 'ja', 'zh-cn', 'zh-tw', 'ko']) {
  const idx = JSON.parse(fs.readFileSync(path.join(DIST, code, 'search-index.json'), 'utf8'));
  if (idx.length !== 1923) err('search-index ' + code, `expected 1923 items, got ${idx.length}`);
  for (const it of idx) {
    if (!urlSet.has(`${code ? '/' + code : ''}/emoji/${it[1]}/`)) { err('search-index ' + code, 'missing page for slug ' + it[1]); break; }
  }
}

console.log(JSON.stringify({
  htmlPages: stats.pages,
  uniqueTitles: titles.size,
  jsonLdBlocks: stats.jsonLd,
  internalLinksChecked: stats.links,
  sitemapUrls: smUrls,
  sitemapFiles: smFiles.length,
  errors: errors.filter(Boolean).length,
}, null, 2));
if (errors.length) { console.log('\nFirst errors:'); console.log(errors.slice(0, 40).join('\n')); process.exit(1); }
console.log('All checks passed ✓');
