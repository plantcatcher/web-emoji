// Page renderers: home, category, about, privacy, 404.
import { SITE, LOCALES, LANGS_COUNT, DEFAULT_LOCALE } from './i18n/index.mjs';
import {
  esc, fmt, num, ICON, layout, alternates, emojiGrid, kaomojiGrid, kaomojiSearchText, symbolGrid, symbolSearchText, breadcrumb, searchTextFor,
  homePath, categoryPath, aboutPath, privacyPath, emojiPath, kaomojiPath, kaomojiCategoryPath, symbolsPath, symbolsCategoryPath,
} from './ui.mjs';

const titleCase = (s) => s.replace(/(^|[\s&-])([a-z])/g, (m, p, c) => p + c.toUpperCase());

// Display name for a category in a given locale ("Smileys & Emotion" in EN).
export function categoryName(locale, cat) {
  const name = cat.names[locale.code];
  return locale.code === 'en' ? titleCase(name) : name;
}

const capFirst = (s, locale) => (locale.code === 'en' ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const listSep = (locale) => (['zh-cn', 'zh-tw', 'ja'].includes(locale.code) ? '、' : ', ');

export function renderHome(locale, site) {
  const t = locale.t;
  const alt = alternates('/');
  const home = homePath(locale);
  const total = num(locale, site.emojis.length);
  const badge = fmt(t.heroBadge, { count: total, cats: site.categories.length, langs: LANGS_COUNT });
  const lead = fmt(t.heroLead, { count: total, cats: site.categories.length });
  const title = t.titleHome;
  const description = t.descHome;

  const decor = t.decorEmoji
    .map((em, i) => `<span class="decor d${i + 1}" aria-hidden="true">${em}</span>`)
    .join('');
  const chips = t.chips
    .map((c) => `<button type="button" class="chip" data-search-chip="${esc(c.q)}"><span aria-hidden="true">${c.e}</span><span>${esc(c.q)}</span></button>`)
    .join('');
  const catCard = (c) => `<a class="cat-card" href="${categoryPath(locale, c)}" style="--c:${c.color}">
  <span class="cat-icon" aria-hidden="true">${c.icon}</span>
  <span class="cat-body"><span class="cat-name">${esc(categoryName(locale, c))}</span><span class="cat-count">${esc(fmt(t.viewCategory, { count: num(locale, c.emojis.length) }))}</span></span>
  <span class="cat-arrow" aria-hidden="true">${ICON.arrowRight}</span>
</a>`;
  const catCards = site.categories.filter((c) => c.kind === 'group').map(catCard).join('');
  const platformCards = site.categories.filter((c) => c.kind === 'platform').map(catCard).join('');
  const themeCards = site.categories.filter((c) => c.kind === 'theme').map(catCard).join('');
  const features = t.features
    .map((f) => `<div class="feature"><span class="feature-icon" aria-hidden="true">${f.icon}</span><h3>${esc(f.title)}</h3><p>${esc(f.desc)}</p></div>`)
    .join('');
  const faq = t.faq
    .map((f) => `<details class="faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join('');

  const body = `<main id="main">
<section class="hero" id="search">
  <div class="hero-decor" aria-hidden="true">${decor}</div>
  <div class="wrap hero-inner">
    <p class="badge">${esc(badge)}</p>
    <h1>${t.heroTitleHtml}</h1>
    <p class="lead">${esc(lead)}</p>
    <form class="search" id="search-form" role="search" action="${home}" method="get" autocomplete="off">
      <span class="search-icon" aria-hidden="true">${ICON.search}</span>
      <input id="search-input" name="q" type="search" placeholder="${esc(t.searchPlaceholder)}" aria-label="${esc(t.searchAria)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <button type="button" class="search-clear" id="search-clear" aria-label="${esc(t.searchClear)}" hidden>${ICON.x}</button>
    </form>
    <div class="chips chips-center"><span class="chips-label">${esc(t.searchPopular)}</span>${chips}</div>
  </div>
</section>

<div class="wrap">
  <section class="section search-section" id="search-section" hidden aria-live="polite">
    <div class="section-head"><h2 id="search-title"></h2><p class="sub" id="search-count"></p></div>
    <ul class="emoji-grid" id="search-grid"></ul>
    <div class="empty" id="search-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="search-empty-text"></p><p class="sub">${esc(t.searchNoneHint)}</p></div>
  </section>

  <section class="section" id="recent-section" data-hide-on-search hidden>
    <div class="section-head"><h2>${esc(t.recentTitle)}</h2><button type="button" class="link-btn" id="recent-clear">${esc(t.recentClear)}</button></div>
    <ul class="emoji-grid" id="recent-grid"></ul>
  </section>

  <section class="section" id="fav-section" data-hide-on-search hidden>
    <div class="section-head"><h2>${esc(t.favoritesTitle)}</h2></div>
    <ul class="emoji-grid" id="fav-grid"></ul>
  </section>

  <section class="section" id="popular" data-hide-on-search>
    <div class="section-head"><h2>${esc(t.popularTitle)}</h2><p class="sub">${esc(t.popularSub)}</p></div>
    ${emojiGrid(site.popular, locale, { id: 'popular-grid' })}
  </section>

  <section class="section" id="categories" data-hide-on-search>
    <div class="section-head"><h2>${esc(t.categoriesTitle)}</h2><p class="sub">${esc(t.categoriesSub)}</p></div>
    <div class="cat-grid">${catCards}</div>
  </section>

  <section class="section" id="collections" data-hide-on-search>
    <div class="section-head"><h2>${esc(t.collectionsTitle)}</h2><p class="sub">${esc(t.collectionsSub)}</p></div>
    <h3 class="collection-subtitle">${esc(t.platformsTitle)}</h3>
    <p class="collection-sub">${esc(t.platformsSub)}</p>
    <div class="cat-grid">${platformCards}</div>
    <h3 class="collection-subtitle">${esc(t.themesTitle)}</h3>
    <p class="collection-sub">${esc(t.themesSub)}</p>
    <div class="cat-grid">${themeCards}</div>
  </section>

  <section class="section" id="kaomoji" data-hide-on-search>
    <div class="section-head">
      <h2>${esc(t.kaomojiTitle)}</h2>
      <p class="sub">${esc(t.kaomojiSub)}</p>
      <a class="section-link" href="${kaomojiPath(locale)}">${esc(fmt(t.kaomojiViewAll, { count: num(locale, site.kaomoji.all.length) }))} ${ICON.arrowRight.replace('width="20" height="20"', 'width="16" height="16"')}</a>
    </div>
    ${kaomojiGrid(site.kaomoji.featured, locale, { id: 'kaomoji-preview-grid' })}
  </section>

  <section class="section" id="symbols" data-hide-on-search>
    <div class="section-head">
      <h2>${esc(t.symbolsTitle)}</h2>
      <p class="sub">${esc(t.symbolsSub)}</p>
      <a class="section-link" href="${symbolsPath(locale)}">${esc(fmt(t.symbolsViewAll, { count: num(locale, site.symbols.all.length) }))} ${ICON.arrowRight.replace('width="20" height="20"', 'width="16" height="16"')}</a>
    </div>
    ${symbolGrid(site.symbols.featured, locale, { id: 'symbols-preview-grid' })}
  </section>

  <section class="section" id="features" data-hide-on-search>
    <div class="feature-grid">${features}</div>
  </section>

  <section class="section faq" id="faq" data-hide-on-search>
    <div class="section-head"><h2>${esc(t.faqTitle)}</h2></div>
    <div class="faq-list">${faq}</div>
  </section>
</div>
</main>`;

  const websiteLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.origin}/#website`,
        name: locale.brand,
        alternateName: ['emoji小捕手', 'Emoji Catcher'],
        url: `${SITE.origin}/`,
        description,
        inLanguage: locale.htmlLang,
        publisher: { '@id': `${SITE.origin}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${SITE.origin}${home}?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE.origin}/#organization`,
        name: SITE.orgNameZh,
        alternateName: SITE.orgNameEn,
        url: `${SITE.origin}/`,
        email: SITE.email,
        logo: `${SITE.origin}/assets/icon-512.png`,
      },
    ],
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return layout({
    locale, title, description, alt, canonicalPath: home, site,
    jsonLd: [websiteLd, faqLd], body,
  });
}

export function renderCategory(locale, site, cat) {
  const t = locale.t;
  const suffix = `/category/${cat.key}/`;
  const alt = alternates(suffix);
  const home = homePath(locale);
  const name = categoryName(locale, cat);
  const countPlain = cat.emojis.length;
  const countFmt = num(locale, countPlain);
  const tagline = locale.catTaglines[cat.key] || cat.taglines?.[locale.code] || '';
  const title = fmt(t.catTitleTpl, { name, count: countFmt });
  const description = fmt(t.catDescTpl, { count: countFmt, name, tagline });
  const h1 = fmt(t.catH1Tpl, { name });
  const introTpl = cat.kind === 'group' ? t.catIntroTpl : t.collIntroTpl;
  const sentEnd = ['zh-cn', 'zh-tw', 'ja'].includes(locale.code) ? '。' : '. ';
  const intro = `${tagline}${sentEnd}${fmt(introTpl, { count: countFmt, name })}`;

  const otherCats = site.categories
    .filter((c) => c.key !== cat.key)
    .map(
      (c) => `<a class="cat-chip" href="${categoryPath(locale, c)}" style="--c:${c.color}"><span aria-hidden="true">${c.icon}</span><span>${esc(categoryName(locale, c))}</span><span class="cat-chip-count">${num(locale, c.emojis.length)}</span></a>`,
    )
    .join('');

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name }])}
  <header class="page-head" style="--c:${cat.color}">
    <span class="page-head-icon" aria-hidden="true">${cat.icon}</span>
    <div class="page-head-text">
      <h1>${esc(h1)} <span class="count-pill">${countFmt}</span></h1>
      <p class="lead">${esc(intro)}</p>
    </div>
  </header>
  <div class="filter-bar">
    <label class="filter-box"><span class="search-icon" aria-hidden="true">${ICON.search}</span><input id="cat-filter" type="search" placeholder="${esc(t.filterPlaceholder)}" aria-label="${esc(t.filterPlaceholder)}" autocomplete="off" spellcheck="false"></label>
  </div>
  ${emojiGrid(cat.emojis, locale, { id: 'cat-grid', searchFor: (e) => searchTextFor(e, locale.code) })}
  <div class="empty" id="cat-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="cat-empty-text"></p><a class="btn btn-primary" id="cat-empty-link" href="${home}">${esc(t.searchAria)}</a></div>
  <nav class="other-cats" aria-label="${esc(t.browseOtherCats)}">
    <h2 class="other-cats-title">${esc(t.browseOtherCats)}</h2>
    <div class="cat-chips">${otherCats}</div>
  </nav>
</div>
</main>`;

  const canonical = SITE.origin + categoryPath(locale, cat);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: countPlain,
          itemListElement: cat.emojis.slice(0, 60).map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: SITE.origin + emojiPath(locale, e),
            name: `${e.emoji} ${e.i18n[locale.code].label}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: categoryPath(locale, cat), site, jsonLd: [ld], body,
  });
}

export function renderProsePage(locale, site, kind) {
  const t = locale.t;
  const isAbout = kind === 'about';
  const suffix = isAbout ? '/about/' : '/privacy/';
  const path = isAbout ? aboutPath(locale) : privacyPath(locale);
  const alt = alternates(suffix);
  const home = homePath(locale);
  const title = `${isAbout ? t.aboutTitle : t.privacyTitle} | ${locale.brand}`;
  const description = isAbout ? t.aboutDesc : t.privacyDesc;
  const paragraphs = (isAbout ? t.aboutParagraphs : t.privacyParagraphs).map((p) => `<p>${esc(p)}</p>`).join('\n');
  const contact = isAbout
    ? `<div class="contact-card"><h2>${esc(t.contactLabel)}</h2><a class="contact-mail" href="mailto:${SITE.email}">${SITE.email}</a><p>${esc(t.brandFooterNote)}</p></div>`
    : '';

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name: isAbout ? t.aboutTitle : t.privacyTitle }])}
  <article class="prose">
    <h1>${esc(isAbout ? t.aboutTitle : t.privacyTitle)}</h1>
    ${paragraphs}
    ${contact}
    <p class="prose-back"><a class="btn btn-ghost" href="${home}">${ICON.arrowLeft}<span>${esc(t.notFoundBtn)}</span></a></p>
  </article>
</div>
</main>`;

  const canonical = SITE.origin + path;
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
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: isAbout ? t.aboutTitle : t.privacyTitle, item: canonical },
        ],
      },
    ],
  };

  return layout({ locale, title, description, alt, canonicalPath: path, site, jsonLd: [ld], body });
}

export function renderKaomojiHome(locale, site) {
  const t = locale.t;
  const K = site.kaomoji;
  const countPlain = K.all.length;
  const countFmt = num(locale, countPlain);
  const home = homePath(locale);
  const suffix = '/kaomoji/';
  const alt = alternates(suffix);
  const title = fmt(t.kaomojiPageTitle, { count: countFmt });
  const description = fmt(t.kaomojiPageDesc, { count: countFmt });
  const lead = fmt(t.kaomojiLead, { count: countFmt });

  const catChips = K.categories
    .map(
      (c) => `<a class="cat-chip" href="${kaomojiCategoryPath(locale, c)}" style="--c:${c.color}"><span aria-hidden="true">${c.icon}</span><span>${esc(categoryName(locale, c))}</span><span class="cat-chip-count">${num(locale, c.items.length)}</span></a>`,
    )
    .join('');

  const sections = K.categories
    .map(
      (c) => `<section class="section kaomoji-section" data-kaomoji-section>
    <div class="section-head">
      <h2><span class="kaomoji-cat-ico" aria-hidden="true">${c.icon}</span> ${esc(categoryName(locale, c))}</h2>
      <p class="sub">${esc(c.taglines[locale.code])}</p>
      <a class="section-link" href="${kaomojiCategoryPath(locale, c)}">${esc(fmt(t.kaomojiViewCat, { count: num(locale, c.items.length) }))} ${ICON.arrowRight.replace('width="20" height="20"', 'width="16" height="16"')}</a>
    </div>
    ${kaomojiGrid(c.items, locale, { searchFor: (k) => kaomojiSearchText(k, locale, c) })}
  </section>`,
    )
    .join('');

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name: t.nav.kaomoji }])}
  <header class="page-head" style="--c:#ff5d8f">
    <span class="page-head-icon kaomoji-head-icon" aria-hidden="true">(◕ᴗ◕✿)</span>
    <div class="page-head-text">
      <h1>${esc(t.kaomojiH1)} <span class="count-pill">${countFmt}</span></h1>
      <p class="lead">${esc(lead)}</p>
    </div>
  </header>
  <div class="filter-bar">
    <label class="filter-box"><span class="search-icon" aria-hidden="true">${ICON.search}</span><input id="kaomoji-filter" type="search" placeholder="${esc(t.kaomojiFilterPlaceholder)}" aria-label="${esc(t.kaomojiFilterPlaceholder)}" autocomplete="off" spellcheck="false"></label>
  </div>
  <nav class="kaomoji-cats" aria-label="${esc(t.kaomojiBrowseOther)}">
    <div class="cat-chips">${catChips}</div>
  </nav>
  ${sections}
  <div class="empty" id="kaomoji-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="kaomoji-empty-text"></p><p class="sub">${esc(t.searchNoneHint)}</p></div>
</div>
</main>`;

  const canonical = SITE.origin + kaomojiPath(locale);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: countPlain,
          itemListElement: K.all.slice(0, 100).map((k, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${k.text} ${k.labels[locale.code]}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: t.nav.kaomoji, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: kaomojiPath(locale), site, jsonLd: [ld], body,
  });
}

export function renderKaomojiCategory(locale, site, cat) {
  const t = locale.t;
  const K = site.kaomoji;
  const suffix = `/kaomoji/${cat.key}/`;
  const alt = alternates(suffix);
  const home = homePath(locale);
  const name = categoryName(locale, cat);
  const countPlain = cat.items.length;
  const countFmt = num(locale, countPlain);
  const tagline = cat.taglines[locale.code] || '';
  const title = fmt(t.kaomojiCatTitleTpl, { name, count: countFmt });
  const description = fmt(t.kaomojiCatDescTpl, { count: countFmt, name, tagline });
  const h1 = fmt(t.kaomojiCatH1Tpl, { name });
  const sentEnd = ['zh-cn', 'zh-tw', 'ja'].includes(locale.code) ? '。' : '. ';
  const intro = `${tagline}${sentEnd}${fmt(t.kaomojiCatIntroTpl, { count: countFmt, name })}`;

  const otherCats = [
    `<a class="cat-chip" href="${kaomojiPath(locale)}" style="--c:#ff5d8f"><span aria-hidden="true">✿</span><span>${esc(t.nav.kaomoji)}</span><span class="cat-chip-count">${num(locale, K.all.length)}</span></a>`,
    ...K.categories
      .filter((c) => c.key !== cat.key)
      .map(
        (c) => `<a class="cat-chip" href="${kaomojiCategoryPath(locale, c)}" style="--c:${c.color}"><span aria-hidden="true">${c.icon}</span><span>${esc(categoryName(locale, c))}</span><span class="cat-chip-count">${num(locale, c.items.length)}</span></a>`,
      ),
  ].join('');

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name: t.nav.kaomoji, href: kaomojiPath(locale) }, { name }])}
  <header class="page-head" style="--c:${cat.color}">
    <span class="page-head-icon" aria-hidden="true">${cat.icon}</span>
    <div class="page-head-text">
      <h1>${esc(h1)} <span class="count-pill">${countFmt}</span></h1>
      <p class="lead">${esc(intro)}</p>
    </div>
  </header>
  <div class="filter-bar">
    <label class="filter-box"><span class="search-icon" aria-hidden="true">${ICON.search}</span><input id="kaomoji-filter" type="search" placeholder="${esc(t.kaomojiFilterPlaceholder)}" aria-label="${esc(t.kaomojiFilterPlaceholder)}" autocomplete="off" spellcheck="false"></label>
  </div>
  <section class="kaomoji-section kaomoji-section-single" data-kaomoji-section>
    ${kaomojiGrid(cat.items, locale, { id: 'cat-grid', searchFor: (k) => kaomojiSearchText(k, locale, cat) })}
  </section>
  <div class="empty" id="kaomoji-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="kaomoji-empty-text"></p><p class="sub">${esc(t.searchNoneHint)}</p></div>
  <nav class="other-cats" aria-label="${esc(t.kaomojiBrowseOther)}">
    <h2 class="other-cats-title">${esc(t.kaomojiBrowseOther)}</h2>
    <div class="cat-chips">${otherCats}</div>
  </nav>
</div>
</main>`;

  const canonical = SITE.origin + kaomojiCategoryPath(locale, cat);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: countPlain,
          itemListElement: cat.items.map((k, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${k.text} ${k.labels[locale.code]}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: t.nav.kaomoji, item: SITE.origin + kaomojiPath(locale) },
          { '@type': 'ListItem', position: 3, name, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: kaomojiCategoryPath(locale, cat), site, jsonLd: [ld], body,
  });
}

export function renderSymbolsHome(locale, site) {
  const t = locale.t;
  const S = site.symbols;
  const countPlain = S.all.length;
  const countFmt = num(locale, countPlain);
  const home = homePath(locale);
  const suffix = '/symbols/';
  const alt = alternates(suffix);
  const title = fmt(t.symbolsPageTitle, { count: countFmt });
  const description = fmt(t.symbolsPageDesc, { count: countFmt });
  const lead = fmt(t.symbolsLead, { count: countFmt });

  const catChips = S.categories
    .map(
      (c) => `<a class="cat-chip" href="${symbolsCategoryPath(locale, c)}" style="--c:${c.color}"><span class="symbols-cat-ico" aria-hidden="true">${esc(c.icon)}</span><span>${esc(categoryName(locale, c))}</span><span class="cat-chip-count">${num(locale, c.items.length)}</span></a>`,
    )
    .join('');

  const sections = S.categories
    .map(
      (c) => `<section class="section symbols-section" data-symbols-section>
    <div class="section-head">
      <h2><span class="symbols-cat-ico" aria-hidden="true">${esc(c.icon)}</span> ${esc(categoryName(locale, c))}</h2>
      <p class="sub">${esc(c.taglines[locale.code])}</p>
      <a class="section-link" href="${symbolsCategoryPath(locale, c)}">${esc(fmt(t.symbolsViewCat, { count: num(locale, c.items.length) }))} ${ICON.arrowRight.replace('width="20" height="20"', 'width="16" height="16"')}</a>
    </div>
    ${symbolGrid(c.items, locale, { searchFor: (s) => symbolSearchText(s, locale, c) })}
  </section>`,
    )
    .join('');

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name: t.nav.symbols }])}
  <header class="page-head" style="--c:#3b82f6">
    <span class="page-head-icon symbol-head-icon" aria-hidden="true">∑</span>
    <div class="page-head-text">
      <h1>${esc(t.symbolsH1)} <span class="count-pill">${countFmt}</span></h1>
      <p class="lead">${esc(lead)}</p>
    </div>
  </header>
  <div class="filter-bar">
    <label class="filter-box"><span class="search-icon" aria-hidden="true">${ICON.search}</span><input id="symbols-filter" type="search" placeholder="${esc(t.symbolsFilterPlaceholder)}" aria-label="${esc(t.symbolsFilterPlaceholder)}" autocomplete="off" spellcheck="false"></label>
  </div>
  <nav class="symbols-cats" aria-label="${esc(t.symbolsBrowseOther)}">
    <div class="cat-chips">${catChips}</div>
  </nav>
  ${sections}
  <div class="empty" id="symbols-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="symbols-empty-text"></p><p class="sub">${esc(t.searchNoneHint)}</p></div>
</div>
</main>`;

  const canonical = SITE.origin + symbolsPath(locale);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: countPlain,
          itemListElement: S.all.slice(0, 100).map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${s.text} ${s.labels[locale.code]}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: t.nav.symbols, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: symbolsPath(locale), site, jsonLd: [ld], body,
  });
}

export function renderSymbolsCategory(locale, site, cat) {
  const t = locale.t;
  const S = site.symbols;
  const suffix = `/symbols/${cat.key}/`;
  const alt = alternates(suffix);
  const home = homePath(locale);
  const name = categoryName(locale, cat);
  const countPlain = cat.items.length;
  const countFmt = num(locale, countPlain);
  const tagline = cat.taglines[locale.code] || '';
  const title = fmt(t.symbolsCatTitleTpl, { name, count: countFmt });
  const description = fmt(t.symbolsCatDescTpl, { count: countFmt, name, tagline });
  const h1 = fmt(t.symbolsCatH1Tpl, { name });
  const sentEnd = ['zh-cn', 'zh-tw', 'ja'].includes(locale.code) ? '。' : '. ';
  const intro = `${tagline}${sentEnd}${fmt(t.symbolsCatIntroTpl, { count: countFmt, name })}`;

  const otherCats = [
    `<a class="cat-chip" href="${symbolsPath(locale)}" style="--c:#3b82f6"><span class="symbols-cat-ico" aria-hidden="true">∑</span><span>${esc(t.nav.symbols)}</span><span class="cat-chip-count">${num(locale, S.all.length)}</span></a>`,
    ...S.categories
      .filter((c) => c.key !== cat.key)
      .map(
        (c) => `<a class="cat-chip" href="${symbolsCategoryPath(locale, c)}" style="--c:${c.color}"><span class="symbols-cat-ico" aria-hidden="true">${esc(c.icon)}</span><span>${esc(categoryName(locale, c))}</span><span class="cat-chip-count">${num(locale, c.items.length)}</span></a>`,
      ),
  ].join('');

  const body = `<main id="main">
<div class="wrap">
  ${breadcrumb(locale, [{ name: t.breadcrumbHome, href: home }, { name: t.nav.symbols, href: symbolsPath(locale) }, { name }])}
  <header class="page-head" style="--c:${cat.color}">
    <span class="page-head-icon symbol-head-icon" aria-hidden="true">${esc(cat.icon)}</span>
    <div class="page-head-text">
      <h1>${esc(h1)} <span class="count-pill">${countFmt}</span></h1>
      <p class="lead">${esc(intro)}</p>
    </div>
  </header>
  <div class="filter-bar">
    <label class="filter-box"><span class="search-icon" aria-hidden="true">${ICON.search}</span><input id="symbols-filter" type="search" placeholder="${esc(t.symbolsFilterPlaceholder)}" aria-label="${esc(t.symbolsFilterPlaceholder)}" autocomplete="off" spellcheck="false"></label>
  </div>
  <section class="symbols-section symbols-section-single" data-symbols-section>
    ${symbolGrid(cat.items, locale, { id: 'cat-grid', searchFor: (s) => symbolSearchText(s, locale, cat) })}
  </section>
  <div class="empty" id="symbols-empty" hidden><p class="empty-emoji" aria-hidden="true">🔍</p><p class="empty-title" id="symbols-empty-text"></p><p class="sub">${esc(t.searchNoneHint)}</p></div>
  <nav class="other-cats" aria-label="${esc(t.symbolsBrowseOther)}">
    <h2 class="other-cats-title">${esc(t.symbolsBrowseOther)}</h2>
    <div class="cat-chips">${otherCats}</div>
  </nav>
</div>
</main>`;

  const canonical = SITE.origin + symbolsCategoryPath(locale, cat);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: locale.htmlLang,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: countPlain,
          itemListElement: cat.items.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${s.text} ${s.labels[locale.code]}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.breadcrumbHome, item: SITE.origin + home },
          { '@type': 'ListItem', position: 2, name: t.nav.symbols, item: SITE.origin + symbolsPath(locale) },
          { '@type': 'ListItem', position: 3, name, item: canonical },
        ],
      },
    ],
  };

  return layout({
    locale, title, description, alt, canonicalPath: symbolsCategoryPath(locale, cat), site, jsonLd: [ld], body,
  });
}

export function render404(site) {
  const locale = DEFAULT_LOCALE;
  const t = locale.t;
  const alt = alternates('/');
  const home = homePath(locale);
  const langLinks = LOCALES.map(
    (l) => `<a class="chip" href="${l.prefix}/" hreflang="${l.hreflang}" lang="${l.htmlLang}"><span aria-hidden="true">${l.flag}</span><span>${esc(l.name)}</span></a>`,
  ).join('');
  const body = `<main id="main">
<div class="wrap">
  <section class="notfound">
    <p class="notfound-emoji" aria-hidden="true">🫥</p>
    <h1>404 · ${esc(t.notFoundTitle)}</h1>
    <p class="lead">${esc(t.notFoundDesc)}</p>
    <div class="notfound-actions">
      <a class="btn btn-primary" href="${home}">${esc(t.notFoundBtn)}</a>
      <a class="btn btn-ghost" href="${home}#search">${esc(t.notFoundSearch)}</a>
    </div>
    <div class="chips chips-center">${langLinks}</div>
  </section>
</div>
</main>`;
  return layout({ locale, title: `404 · ${t.notFoundTitle} | ${locale.brand}`, description: t.notFoundDesc, alt, canonicalPath: '/404.html', site, body, noindex: true });
}
