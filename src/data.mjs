// Loads and normalizes emojibase data for all locales.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, CATEGORY_META, POPULAR } from './i18n/index.mjs';
import { COLLECTION_META } from './collections.mjs';
import { loadKaomoji } from './kaomoji.mjs';
import { loadSymbols } from './symbols.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'node_modules', 'emojibase-data');

const readJson = (locale, file) =>
  JSON.parse(fs.readFileSync(path.join(DATA_DIR, locale, file), 'utf8'));

const SPECIAL_SLUGS = {
  '0023-FE0F-20E3': 'keycap-hash',
  '002A-FE0F-20E3': 'keycap-asterisk',
};

export function slugify(label) {
  return label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const hexParts = (hexcode) => hexcode.split('-');

export const formatVersion = (v) => (Number.isInteger(v) ? `${v}.0` : String(v));

export function codepoints(hexcode) {
  return hexParts(hexcode).map((h) => `U+${h}`).join(' ');
}

export function htmlEntity(hexcode) {
  return hexParts(hexcode).map((h) => `&#x${h};`).join('');
}

export function cssCode(hexcode) {
  return hexParts(hexcode).map((h) => `\\${h}`).join('');
}

export function loadData() {
  const messages = Object.fromEntries(
    LOCALES.map((l) => [l.code, readJson(l.dataLocale, 'messages.json')]),
  );
  const raw = Object.fromEntries(
    LOCALES.map((l) => [l.code, readJson(l.dataLocale, 'data.json')]),
  );
  const shortcodes = readJson('en', 'shortcodes/emojibase.json');

  const enLocale = LOCALES[0];
  const enMessages = messages[enLocale.code];
  const groupByOrder = new Map(enMessages.groups.map((g) => [g.order, g.key]));

  // Map hexcode -> localized entry for every locale.
  const maps = Object.fromEntries(
    LOCALES.map((l) => [l.code, new Map(raw[l.code].map((e) => [e.hexcode, e]))]),
  );

  const base = raw[enLocale.code].filter(
    (e) => e.group !== undefined && groupByOrder.get(e.group) !== 'component',
  );

  const usedSlugs = new Set();
  const emojis = base
    .map((entry) => {
      const en = maps[enLocale.code].get(entry.hexcode);
      let slug = SPECIAL_SLUGS[entry.hexcode] || slugify(en.label) || `emoji-${entry.hexcode.toLowerCase()}`;
      if (usedSlugs.has(slug)) {
        let n = 2;
        while (usedSlugs.has(`${slug}-${n}`)) n += 1;
        slug = `${slug}-${n}`;
      }
      usedSlugs.add(slug);

      const i18n = {};
      for (const l of LOCALES) {
        const loc = maps[l.code].get(entry.hexcode);
        const tags = [];
        const seen = new Set();
        for (const tag of loc?.tags || []) {
          const t = String(tag).trim();
          if (t && !seen.has(t.toLowerCase())) {
            seen.add(t.toLowerCase());
            tags.push(t);
          }
        }
        i18n[l.code] = {
          label: (loc?.label || en.label).trim(),
          tags,
          emoticon: loc?.emoticon || '',
          skinLabels: Object.fromEntries((loc?.skins || []).map((s) => [s.hexcode, s.label])),
        };
      }

      const skins = (entry.skins || [])
        .slice()
        .sort((a, b) => (a.tone || 0) - (b.tone || 0))
        .map((s) => ({ emoji: s.emoji, hexcode: s.hexcode, tone: s.tone }));

      const sc = shortcodes[entry.hexcode] || [];

      return {
        emoji: entry.emoji,
        hexcode: entry.hexcode,
        slug,
        group: entry.group,
        groupKey: groupByOrder.get(entry.group),
        subgroup: entry.subgroup,
        order: entry.order ?? 99999,
        version: entry.version ?? 0,
        skins,
        shortcodes: sc,
        shortcode: sc[0] || '',
        emoticon: entry.emoticon || '',
        i18n,
      };
    })
    .sort((a, b) => a.order - b.order);

  const bySlug = new Map(emojis.map((e) => [e.slug, e]));
  const byEmoji = new Map(emojis.map((e) => [e.emoji, e]));

  const groupCategories = CATEGORY_META.map((meta, idx) => {
    const index = enMessages.groups.find((g) => g.key === meta.key).order;
    return {
      ...meta,
      kind: 'group',
      index,
      names: Object.fromEntries(LOCALES.map((l) => [l.code, messages[l.code].groups.find((g) => g.key === meta.key).message])),
      emojis: emojis.filter((e) => e.group === index),
      seq: idx,
    };
  });

  // Cross-category collections (platform picks, themed picks): curated lists
  // that reference emojis from any Unicode group.
  const collectionCategories = COLLECTION_META.map((meta, idx) => {
    const seen = new Set();
    const list = [];
    for (const ch of meta.emojis) {
      const e = byEmoji.get(ch);
      if (!e) {
        console.warn(`[collection:${meta.key}] skipping missing emoji: ${ch}`);
        continue;
      }
      if (seen.has(e.hexcode)) continue;
      seen.add(e.hexcode);
      list.push(e);
    }
    const coll = Object.fromEntries(LOCALES.map((l) => [l.code, l.collections[meta.key]]));
    return {
      key: meta.key,
      kind: meta.kind,
      icon: meta.icon,
      color: meta.color,
      index: null,
      names: Object.fromEntries(LOCALES.map((l) => [l.code, coll[l.code].name])),
      taglines: Object.fromEntries(LOCALES.map((l) => [l.code, coll[l.code].tagline])),
      emojis: list,
      seq: CATEGORY_META.length + idx,
    };
  });

  const categories = [...groupCategories, ...collectionCategories];
  const categoryByIndex = new Map(groupCategories.map((c) => [c.index, c]));

  // Which collections each emoji belongs to (used on detail pages).
  const membership = new Map();
  for (const c of collectionCategories) {
    for (const e of c.emojis) {
      if (!membership.has(e.hexcode)) membership.set(e.hexcode, []);
      membership.get(e.hexcode).push(c);
    }
  }
  for (const e of emojis) e.collections = membership.get(e.hexcode) || [];

  const popular = [];
  const seenPopular = new Set();
  for (const ch of POPULAR) {
    const e = byEmoji.get(ch);
    if (e && !seenPopular.has(e.hexcode)) {
      seenPopular.add(e.hexcode);
      popular.push(e);
    } else if (!e) {
      console.warn(`[popular] skipping missing emoji: ${ch}`);
    }
  }

  const kaomoji = loadKaomoji();
  const symbols = loadSymbols();

  return { emojis, bySlug, byEmoji, categories, categoryByIndex, messages, popular, kaomoji, symbols };
}
