// Shared HTML helpers and page chrome (head, header, footer, emoji cards).
import { SITE, LOCALES } from './i18n/index.mjs';

export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Replace {name} placeholders.
export const fmt = (tpl, vars = {}) =>
  String(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? String(vars[k]) : m));

export const num = (locale, n) => new Intl.NumberFormat(locale.intl).format(n);

const svg = (inner) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;

export const ICON = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: svg('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  arrow: svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  arrowRight: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowLeft: svg('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>'),
};

export const homePath = (l) => `${l.prefix}/`;
export const categoryPath = (l, cat) => `${l.prefix}/category/${cat.key}/`;
export const emojiPath = (l, e) => `${l.prefix}/emoji/${e.slug}/`;
export const kaomojiPath = (l) => `${l.prefix}/kaomoji/`;
export const kaomojiCategoryPath = (l, cat) => `${l.prefix}/kaomoji/${cat.key}/`;
export const symbolsPath = (l) => `${l.prefix}/symbols/`;
export const symbolsCategoryPath = (l, cat) => `${l.prefix}/symbols/${cat.key}/`;
export const aboutPath = (l) => `${l.prefix}/about/`;
export const privacyPath = (l) => `${l.prefix}/privacy/`;

// Build locale-alternate hrefs for a path suffix such as "/emoji/joy/".
export function alternates(suffix = '/') {
  const hrefs = {};
  const links = [];
  for (const l of LOCALES) {
    const path = `${l.prefix}${suffix}`;
    hrefs[l.code] = path;
    links.push({ hreflang: l.hreflang, href: SITE.origin + path });
  }
  links.push({ hreflang: 'x-default', href: SITE.origin + suffix });
  return { hrefs, links };
}

const THEME_INIT = `(function(){try{var t=localStorage.getItem('ec.theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();`;

// Google Tag Manager / GA4 (container GTM-NSQCC8Z8). Loaded as early as
// possible in <head> so the container initializes before page scripts run.
const GT_HOUSE_HEAD = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-NSQCC8Z8');</script>
<!-- End Google Tag Manager -->`;
const GT_HOUSE_BODY = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NSQCC8Z8" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

function renderHeader(locale, altHrefs) {
  const t = locale.t;
  const home = homePath(locale);
  const langItems = LOCALES.map((l) => {
    const current = l.code === locale.code;
    return `<li><a href="${esc(altHrefs[l.code])}" hreflang="${l.hreflang}" lang="${l.htmlLang}"${current ? ' aria-current="true" class="is-current"' : ''}><span class="flag" aria-hidden="true">${l.flag}</span><span>${esc(l.name)}</span>${current ? `<span class="lang-check" aria-hidden="true">${ICON.check}</span>` : ''}</a></li>`;
  }).join('');
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}" aria-label="${esc(locale.brand)}">
      <img class="brand-mark" src="/assets/logo.svg" alt="" width="38" height="38">
      <span class="brand-name">${esc(locale.brand)}</span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      <a href="${home}">${esc(t.nav.home)}</a>
      <a href="${kaomojiPath(locale)}">${esc(t.nav.kaomoji)}</a>
      <a href="${symbolsPath(locale)}">${esc(t.nav.symbols)}</a>
      <a href="${home}#popular">${esc(t.nav.popular)}</a>
      <a href="${home}#categories">${esc(t.nav.browse)}</a>
      <a href="${aboutPath(locale)}">${esc(t.nav.about)}</a>
    </nav>
    <div class="header-actions">
      <a class="icon-btn search-jump" href="${home}#search" aria-label="${esc(t.searchAria)}" title="${esc(t.searchAria)}">${ICON.search}</a>
      <details class="lang-menu">
        <summary class="icon-btn lang-btn" aria-label="${esc(t.langLabel)}" title="${esc(t.langLabel)}">${ICON.globe}<span class="lang-btn-text">${esc(locale.shortName)}</span></summary>
        <ul class="lang-panel">${langItems}</ul>
      </details>
      <button type="button" class="icon-btn theme-btn" id="theme-btn" aria-label="${esc(t.themeToggle)}" title="${esc(t.themeToggle)}"><span class="i-sun">${ICON.sun}</span><span class="i-moon">${ICON.moon}</span></button>
    </div>
  </div>
</header>`;
}

function renderFooter(locale, altHrefs, categories) {
  const t = locale.t;
  const home = homePath(locale);
  const catLinks = categories
    .map((c) => `<li><a href="${categoryPath(locale, c)}"><span aria-hidden="true">${c.icon}</span> ${esc(c.names[locale.code])}</a></li>`)
    .join('');
  const langLinks = LOCALES.map(
    (l) => `<li><a href="${esc(altHrefs[l.code])}" hreflang="${l.hreflang}" lang="${l.htmlLang}"><span aria-hidden="true">${l.flag}</span> ${esc(l.name)}</a></li>`,
  ).join('');
  // Busuanzi (不蒜子) visitor counter: containers start hidden and are revealed
  // by the third-party script once it has filled in the numbers.
  const stats = t.stats
    ? `<ul class="footer-stats" aria-label="${esc(t.stats.aria)}"><li class="stat" id="busuanzi_container_site_pv" style="display:none">${t.stats.sitePv}</li><li class="stat" id="busuanzi_container_site_uv" style="display:none">${t.stats.siteUv}</li><li class="stat" id="busuanzi_container_page_pv" style="display:none">${t.stats.pagePv}</li></ul>`
    : '';
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand brand-light" href="${home}">
          <img class="brand-mark" src="/assets/logo.svg" alt="" width="38" height="38">
          <span class="brand-name">${esc(locale.brand)}</span>
        </a>
        <p>${esc(t.footerAbout)}</p>
        <p class="footer-note">${esc(t.brandFooterNote)}</p>
      </div>
      <div class="footer-col">
        <h2>${esc(t.footerColCategories)}</h2>
        <ul>${catLinks}</ul>
      </div>
      <div class="footer-col">
        <h2>${esc(t.footerColInfo)}</h2>
        <ul>
          <li><a href="${kaomojiPath(locale)}">${esc(t.nav.kaomoji)}</a></li>
          <li><a href="${symbolsPath(locale)}">${esc(t.nav.symbols)}</a></li>
          <li><a href="${aboutPath(locale)}">${esc(t.linkAbout)}</a></li>
          <li><a href="${privacyPath(locale)}">${esc(t.linkPrivacy)}</a></li>
          <li><a href="mailto:${SITE.email}">${esc(t.linkContact)}</a></li>
        </ul>
        <p class="footer-contact"><span>${esc(t.contactLabel)}</span><a href="mailto:${SITE.email}">${SITE.email}</a></p>
      </div>
      <div class="footer-col">
        <h2>${esc(t.footerColLangs)}</h2>
        <ul>${langLinks}</ul>
      </div>
    </div>
    ${stats}
    <div class="footer-bottom">
      <p>${esc(fmt(t.copyright, { year: SITE.year }))}</p>
      <p class="footer-org">${SITE.orgNameZh} · ${SITE.orgNameEn}</p>
    </div>
  </div>
</footer>`;
}

// Client-side configuration embedded in every page.
export function appConfig(locale) {
  const t = locale.t;
  return {
    locale: locale.code,
    prefix: locale.prefix,
    home: homePath(locale),
    indexUrl: `${locale.prefix}/search-index.json`,
    t: {
      copyAria: t.copyAria,
      detailAria: t.detailAria,
      copiedToast: t.copiedToast,
      copyLabelToast: t.copyLabelToast,
      copyFail: t.copyFail,
      searchFor: t.searchResultsFor,
      searchCount: t.searchCount,
      searchNone: t.searchNone,
      searchNoneHint: t.searchNoneHint,
      searchLoading: t.searchLoading,
      filterNoResults: t.filterNoResults,
      filterSearchAll: t.filterSearchAll,
      kaomojiNoResults: t.kaomojiNoResults,
      symbolsNoResults: t.symbolsNoResults,
      favAdded: t.favAdded,
      favRemoved: t.favRemoved,
      favoriteAdd: t.favoriteAdd,
      favoriteRemove: t.favoriteRemove,
      selectionAria: t.selectionAria,
      selectionLabel: t.selectionLabel,
      selectionCount: t.selectionCount,
      selectionClear: t.selectionClear,
      selectionSelectAll: t.selectionSelectAll,
      selectionSelectedAll: t.selectionSelectedAll,
      selectionCopy: t.selectionCopy,
      selectionCopied: t.selectionCopied,
      selectionFailed: t.selectionFailed,
      selectionRemove: t.selectionRemove,
      langBanner: t.langBanner,
      langBannerBtn: t.langBannerBtn,
      langBannerDismiss: t.langBannerDismiss,
    },
    locales: LOCALES.map((l) => ({
      code: l.code,
      htmlLang: l.htmlLang,
      hreflang: l.hreflang,
      name: l.name,
      match: l.match,
    })),
  };
}

export function layout({
  locale,
  title,
  description,
  alt,
  canonicalPath,
  jsonLd = [],
  body,
  noindex = false,
  site,
}) {
  const t = locale.t;
  const canonical = SITE.origin + canonicalPath;
  const altLinks = alt.links
    .map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}">`)
    .join('\n');
  const ogAlternates = LOCALES.filter((l) => l.code !== locale.code)
    .map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">`)
    .join('\n');
  const ldScripts = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  const cfg = JSON.stringify(appConfig(locale)).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${locale.htmlLang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${GT_HOUSE_HEAD}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${altLinks}
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
<meta name="theme-color" content="#6c4bf4">
<meta name="application-name" content="${esc(locale.brand)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(locale.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE.origin}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(locale.brand)}">
<meta property="og:locale" content="${locale.ogLocale}">
${ogAlternates}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE.origin}/assets/og-image.png">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/assets/styles.css">
<script>${THEME_INIT}</script>
${ldScripts}
</head>
<body>
${GT_HOUSE_BODY}
<a class="skip-link" href="#main">${esc(t.skip)}</a>
${renderHeader(locale, alt.hrefs)}
${body}
${renderFooter(locale, alt.hrefs, site.categories)}
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<div id="lang-banner" class="lang-banner" role="region" hidden>
  <p id="lang-banner-text"></p>
  <div class="lang-banner-actions">
    <a id="lang-banner-link" class="btn btn-primary btn-sm" href="#"></a>
    <button type="button" id="lang-banner-close" class="btn btn-ghost btn-sm"></button>
  </div>
</div>
<div class="selection-bar" id="selection-bar" role="region" aria-label="${esc(t.selectionAria)}" hidden>
  <div class="selection-summary"><strong id="selection-count">0</strong><span id="selection-label">${esc(t.selectionLabel)}</span></div>
  <div class="selection-chips" id="selection-chips" role="list" aria-label="${esc(t.selectionLabel)}"></div>
  <div class="selection-actions">
    <button type="button" class="btn btn-ghost btn-sm" id="selection-all"></button>
    <button type="button" class="btn btn-ghost btn-sm selection-clear" id="selection-clear"><span class="selection-clear-ico" aria-hidden="true">${ICON.x}</span><span>${esc(t.selectionClear)}</span></button>
    <button type="button" class="btn btn-primary btn-sm" id="selection-copy"></button>
  </div>
</div>
<script async src="https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js"></script>
<script id="app-config" type="application/json">${cfg}</script>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

// data-search text used by the in-category filter.
export function searchTextFor(e, dataLocale, extraLocales = ['en']) {
  const loc = e.i18n[dataLocale];
  const parts = [loc.label, ...loc.tags];
  for (const code of extraLocales) {
    if (code !== dataLocale) parts.push(...e.i18n[code].tags);
  }
  parts.push(e.slug, e.shortcode);
  return parts.filter(Boolean).join(' ').toLowerCase();
}

export function emojiCard(e, locale, { search = '' } = {}) {
  const t = locale.t;
  const label = e.i18n[locale.code].label;
  const href = emojiPath(locale, e);
  const copyAria = esc(fmt(t.copyAria, { label }));
  const detailAria = esc(fmt(t.detailAria, { label }));
  return `<li class="emoji-card"${search ? ` data-search="${esc(search)}"` : ''}><button type="button" class="emoji-copy emoji-selectable" data-copy="${e.emoji}" data-emoji="${e.emoji}" data-slug="${e.slug}" data-label="${esc(label)}" aria-label="${copyAria}"><span class="emoji-glyph" aria-hidden="true">${e.emoji}</span><span class="emoji-name">${esc(label)}</span><span class="emoji-copied-flag" aria-hidden="true">✓</span></button><a class="emoji-more" href="${href}" aria-label="${detailAria}" title="${detailAria}">${ICON.arrow}</a></li>`;
}

export function emojiGrid(list, locale, opts = {}) {
  const items = list.map((e) => emojiCard(e, locale, opts.searchFor ? { search: opts.searchFor(e) } : {})).join('');
  return `<ul class="emoji-grid"${opts.id ? ` id="${opts.id}"` : ''}>${items}</ul>`;
}

export function kaomojiSearchText(k, locale, cat) {
  const parts = [
    k.text,
    ...Object.values(k.labels),
    ...Object.values(cat.names),
    cat.taglines[locale.code],
  ];
  return parts.filter(Boolean).join(' ').toLowerCase();
}

export function kaomojiCard(k, locale, { search = '' } = {}) {
  const t = locale.t;
  const label = k.labels[locale.code];
  const copyAria = esc(fmt(t.copyAria, { label }));
  return `<li class="emoji-card kaomoji-card"${search ? ` data-search="${esc(search)}"` : ''}><button type="button" class="emoji-copy emoji-selectable kaomoji-copy" data-copy="${esc(k.text)}" aria-label="${copyAria}"><span class="kaomoji-text" aria-hidden="true">${esc(k.text)}</span><span class="emoji-name">${esc(label)}</span><span class="emoji-copied-flag" aria-hidden="true">✓</span></button></li>`;
}

export function kaomojiGrid(list, locale, opts = {}) {
  const items = list.map((k) => kaomojiCard(k, locale, opts.searchFor ? { search: opts.searchFor(k) } : {})).join('');
  return `<ul class="emoji-grid kaomoji-grid"${opts.id ? ` id="${opts.id}"` : ''}>${items}</ul>`;
}

export function symbolSearchText(s, locale, cat) {
  const parts = [
    s.text,
    ...Object.values(s.labels),
    ...Object.values(cat.names),
    cat.taglines[locale.code],
  ];
  return parts.filter(Boolean).join(' ').toLowerCase();
}

export function symbolCard(s, locale, { search = '' } = {}) {
  const t = locale.t;
  const label = s.labels[locale.code];
  const copyAria = esc(fmt(t.copyAria, { label }));
  return `<li class="emoji-card symbol-card"${search ? ` data-search="${esc(search)}"` : ''}><button type="button" class="emoji-copy emoji-selectable symbol-copy" data-copy="${esc(s.text)}" aria-label="${copyAria}"><span class="symbol-glyph" aria-hidden="true">${esc(s.text)}</span><span class="emoji-name">${esc(label)}</span><span class="emoji-copied-flag" aria-hidden="true">✓</span></button></li>`;
}

export function symbolGrid(list, locale, opts = {}) {
  const items = list.map((s) => symbolCard(s, locale, opts.searchFor ? { search: opts.searchFor(s) } : {})).join('');
  return `<ul class="emoji-grid symbols-grid"${opts.id ? ` id="${opts.id}"` : ''}>${items}</ul>`;
}

export function breadcrumb(locale, items) {
  const t = locale.t;
  const lis = items
    .map((it, i) =>
      i === items.length - 1
        ? `<li aria-current="page">${esc(it.name)}</li>`
        : `<li><a href="${esc(it.href)}">${esc(it.name)}</a>${ICON.arrowRight.replace('width="20" height="20"', 'width="14" height="14"')}</li>`,
    )
    .join('');
  return `<nav class="breadcrumb" aria-label="${esc(t.breadcrumbAria)}"><ol>${lis}</ol></nav>`;
}
