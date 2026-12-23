// Emoji detail page renderer.
import { SITE } from './i18n/index.mjs';
import {
  esc, fmt, num, ICON, layout, alternates, emojiGrid, breadcrumb,
  homePath, categoryPath, emojiPath,
} from './ui.mjs';
import { categoryName } from './pages.mjs';
import { codepoints, htmlEntity, cssCode, formatVersion } from './data.mjs';

const TONE_KEYS = { 1: 'light', 2: 'medium-light', 3: 'medium', 4: 'medium-dark', 5: 'dark' };

function toneName(locale, site, tone) {
  const list = site.messages[locale.code].skinTones || [];
  const key = TONE_KEYS[tone];
  const found = list.find((s) => s.key === key);
  return found ? found.message : key || '';
}

function relatedFor(e, site, limit = 12) {
  const cands = site.emojis.filter((x) => x.group === e.group && x.hexcode !== e.hexcode);
  const dist = (x) => Math.abs(x.order - e.order);
  cands.sort((a, b) => {
    const sa = a.subgroup === e.subgroup ? 0 : 1;
    const sb = b.subgroup === e.subgroup ? 0 : 1;
    if (sa !== sb) return sa - sb;
    return dist(a) - dist(b);
  });
  return cands.slice(0, limit);
}

function codeRow({ label, code, kind = '', copyLabel, t, dynamic = false }) {
  const aria = esc(fmt(t.copyAria, { label: copyLabel || label }));
  return `<div class="code-row"><span class="code-label">${esc(label)}</span><code${kind ? ` data-code="${kind}"` : ''}>${esc(code)}</code><button type="button" class="copy-mini${dynamic ? ' code-copy' : ''}"${kind ? ` data-code-copy="${kind}"` : ''} data-copy="${esc(code)}" data-toast-label="${esc(copyLabel || label)}" aria-label="${aria}" title="${aria}">${ICON.copy}</button></div>`;
}

export function renderEmojiPage(locale, site, e) {
  const t = locale.t;
  const loc = e.i18n[locale.code];
  const label = loc.label;
  const cat = site.categoryByIndex.get(e.group);
  const catName = categoryName(locale, cat);
  const home = homePath(locale);
  const suffix = `/emoji/${e.slug}/`;
  const alt = alternates(suffix);
  const version = formatVersion(e.version);
  const cp = codepoints(e.hexcode);
  const html = htmlEntity(e.hexcode);
  const css = cssCode(e.hexcode);
  const shortcode = e.shortcode ? `:${e.shortcode}:` : '';
  const emoticon = loc.emoticon || e.emoticon || '';

  const titleLabel = locale.code === 'en' ? label.charAt(0).toUpperCase() + label.slice(1) : label;
  const title = fmt(t.emojiTitleTpl, { emoji: e.emoji, label: titleLabel });
  const description = fmt(t.emojiDescTpl, { emoji: e.emoji, label, category: catName });
  const about = fmt(t.detailAbout, { emoji: e.emoji, label, category: catName, version });
  const terms = fmt(t.detailSearchTerms, { keywords: loc.tags.slice(0, 6).join(['zh-cn', 'zh-tw', 'ja'].includes(locale.code) ? '、' : ', ') });

  // ---- Skin tone switcher ----
  let skinsBlock = '';
  if (e.skins.length) {
    const baseBtn = `<button type="button" class="tone is-active" data-tone-btn data-emoji="${e.emoji}" data-hex="${e.hexcode}" data-label="${esc(label)}" aria-pressed="true" aria-label="${esc(t.labels.defaultTone)}">${e.emoji}</button>`;
    const skinBtns = e.skins
      .map((s) => {
        const sl = loc.skinLabels[s.hexcode] || `${label} ${toneName(locale, site, s.tone)}`;
        return `<button type="button" class="tone" data-tone-btn data-emoji="${s.emoji}" data-hex="${s.hexcode}" data-label="${esc(sl)}" aria-pressed="false" aria-label="${esc(sl)}">${s.emoji}</button>`;
      })
      .join('');
    skinsBlock = `<div class="skins"><p class="skins-label">${esc(t.labels.skins)}</p><div class="skin-row" role="group" aria-label="${esc(t.labels.skins)}">${baseBtn}${skinBtns}</div></div>`;
  }

  // ---- Code rows ----
  const rows = [
    codeRow({ label: t.labels.unicode, code: cp, kind: 'unicode', t, dynamic: true }),
    codeRow({ label: t.labels.html, code: html, kind: 'html', t, dynamic: true }),
    codeRow({ label: t.labels.css, code: css, kind: 'css', t, dynamic: true }),
  ];
  if (shortcode) rows.push(codeRow({ label: t.labels.shortcode, code: shortcode, t }));
  if (emoticon) rows.push(codeRow({ label: t.labels.emoticon, code: emoticon, t }));
  rows.push(`<div class="code-row"><span class="code-label">${esc(t.labels.version)}</span><span class="code-plain">Emoji ${esc(version)}</span></div>`);

  // ---- Format buttons ----
  const formatBtns = [
    `<button type="button" class="btn btn-ghost btn-sm" data-copy="${e.emoji}">${ICON.copy}<span>${esc(t.copyEmoji)}</span></button>`,
    `<button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(html)}" data-toast-label="${esc(t.labels.html)}"><span>${esc(t.copyHtml)}</span></button>`,
    `<button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(css)}" data-toast-label="${esc(t.labels.css)}"><span>${esc(t.copyCss)}</span></button>`,
    `<button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(cp)}" data-toast-label="${esc(t.labels.unicode)}"><span>${esc(t.copyUnicode)}</span></button>`,
  ];
  if (shortcode) {
    formatBtns.push(`<button type="button" class="btn btn-ghost btn-sm" data-copy="${esc(shortcode)}" data-toast-label="${esc(t.labels.shortcode)}"><span>${esc(t.copyShortcode)}</span></button>`);
  }

  const tagChips = loc.tags.length
    ? `<div class="keywords"><h2>${esc(t.keywordsTitle)}</h2><p class="sub">${esc(t.keywordsLead)}</p><div class="chips">${loc.tags
        .map((tag) => `<a class="chip" href="${home}?q=${encodeURIComponent(tag)}">${esc(tag)}</a>`)
        .join('')}</div></div>`
    : '';

  const related = relatedFor(e, site);
  const relatedBlock = related.length
    ? `<section class="section related"><div class="section-head"><h2>${esc(t.relatedTitle)}</h2><a class="section-link" href="${categoryPath(locale, cat)}">${esc(catName)} ${ICON.arrowRight.replace('width="20" height="20"', 'width="16" height="16"')}</a></div>${emojiGrid(related, locale, { id: 'related-grid' })}</section>`
    : '';

  const crumb = breadcrumb(locale, [
    { name: t.breadcrumbHome, href: home },
    { name: catName, href: categoryPath(locale, cat) },
    { name: `${e.emoji} ${label}` },
  ]);

  const collPills = (e.collections || [])
    .map((c) => `<a class="cat-pill" href="${categoryPath(locale, c)}" style="--c:${c.color}"><span aria-hidden="true">${c.icon}</span><span>${esc(categoryName(locale, c))}</span></a>`)
    .join('');

  const body = `<main id="main">
<div class="wrap">
  ${crumb}
  <article class="detail" data-detail>
    <div class="detail-stage">
      <div class="stage-emoji" id="main-emoji" aria-hidden="true">${e.emoji}</div>
      <button type="button" class="btn btn-primary btn-big" id="big-copy" data-copy="${e.emoji}" data-emoji="${e.emoji}" data-slug="${e.slug}" data-label="${esc(label)}" aria-label="${esc(fmt(t.copyAria, { label }))}">${ICON.copy}<span>${esc(t.copyBig)}</span></button>
      ${skinsBlock}
    </div>
    <div class="detail-info">
      <div class="title-row">
        <h1 class="detail-title"><span class="detail-title-emoji" id="detail-title-emoji" aria-hidden="true">${e.emoji}</span><span id="detail-label">${esc(label)}</span></h1>
        <button type="button" class="fav-btn" id="fav-btn" data-emoji="${e.emoji}" data-slug="${e.slug}" data-label="${esc(label)}" aria-pressed="false" aria-label="${esc(t.favoriteAdd)}" title="${esc(t.favoriteAdd)}">${ICON.star}<span id="fav-text">${esc(t.favoriteAdd)}</span></button>
      </div>
      <div class="detail-meta">
        <a class="cat-pill" href="${categoryPath(locale, cat)}" style="--c:${cat.color}"><span aria-hidden="true">${cat.icon}</span><span>${esc(catName)}</span></a>
        ${collPills}
        <span class="meta-pill">Emoji ${esc(version)}</span>
      </div>
      <p class="detail-about">${esc(about)}</p>
      <h2 class="info-title">${esc(t.infoTitle)}</h2>
      <div class="code-list">${rows.join('')}</div>
      <div class="formats">${formatBtns.join('')}</div>
      ${tagChips}
    </div>
  </article>
  ${relatedBlock}
</div>
</main>`;

  const canonical = SITE.origin + emojiPath(locale, e);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'Thing',
          name: label,
          alternateName: e.emoji,
          identifier: cp,
          description,
          url: canonical,
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: catName, item: SITE.origin + categoryPath(locale, cat) },
          { '@type': 'ListItem', position: 3, name: `${e.emoji} ${label}`, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: emojiPath(locale, e), site, jsonLd: [ld], body,
  });
}
