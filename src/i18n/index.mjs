import en from './en.mjs';
import ja from './ja.mjs';
import zhCn from './zh-cn.mjs';
import zhTw from './zh-tw.mjs';
import ko from './ko.mjs';

export const SITE = {
  origin: 'https://emoji.webcoding.com.cn',
  domain: 'emoji.webcoding.com.cn',
  orgNameEn: 'Planet Catcher',
  orgNameZh: '星球小捕手',
  email: 'planetcatcher@163.com',
  year: new Date().getFullYear(),
};

// Order matters: first entry is the default (English at site root).
export const LOCALES = [en, ja, zhCn, zhTw, ko];
export const LOCALE_BY_CODE = Object.fromEntries(LOCALES.map((l) => [l.code, l]));
export const DEFAULT_LOCALE = en;

export const LANGS_COUNT = LOCALES.length;

// Category metadata keyed by emojibase group key. `order` matches the emoji
// group index (0-9); "component" (index 2) is excluded from the site.
export const CATEGORY_META = [
  { key: 'smileys-emotion', icon: '😊', color: '#f59e0b' },
  { key: 'people-body', icon: '👋', color: '#f97362' },
  { key: 'animals-nature', icon: '🐻', color: '#22b573' },
  { key: 'food-drink', icon: '🍔', color: '#ff5d8f' },
  { key: 'travel-places', icon: '✈️', color: '#3b82f6' },
  { key: 'activities', icon: '🎉', color: '#8b5cf6' },
  { key: 'objects', icon: '💡', color: '#14b8a6' },
  { key: 'symbols', icon: '💯', color: '#e11d48' },
  { key: 'flags', icon: '🚩', color: '#6366f1' },
];

// Popular emojis shown on the home page (filtered against real data at build time).
export const POPULAR = [
  '😂', '❤️', '😍', '🥰', '😊', '🔥', '✨', '👍', '🙏', '🎉', '💕', '😭',
  '😘', '🤔', '😎', '🥺', '😅', '🙌', '💖', '💪', '🤣', '😁', '🥳', '😉',
  '😇', '🤗', '😋', '🤤', '🥹', '😮', '😱', '🤯', '🥶', '😴', '🤢', '😷',
  '🤡', '👻', '💀', '👽', '🤖', '💩', '👏', '🤝', '👀', '💯', '💥', '💫',
  '💦', '💤', '🎶', '🎵', '🎊', '🎈', '🎁', '🏆', '🥇', '⚽', '🏀', '🎮',
  '📱', '💻', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥',
  '💘', '💝', '✅', '❌', '⭐', '🌟', '🌙', '☀️', '🌈', '🍕', '🍔', '🍟',
  '🍣', '🍜', '☕', '🍺', '🍎', '🍉', '🍓', '🌸', '🌺', '🌻', '🌹', '🐶',
  '🐱', '🐼', '🦊', '🐰', '🦁', '🐯', '🐸', '🐵', '🦄', '🐳', '🌍', '🚀',
  '✈️', '🏠', '🚗', '💰', '💡', '🎂', '🎓',
];
