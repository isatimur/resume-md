// Text helpers: HTML escaping, text direction, safe links, dates and scripts.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Base language of a BCP 47 tag: "pt-BR" -> "pt". */
export const baseLang = (lang) => String(lang ?? '').toLowerCase().split('-')[0];

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(baseLang(lang)) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** A link target we allow on the page: http(s), mailto or tel. Anything else is null. */
export function safeHref(url) {
  const s = String(url ?? '').trim();
  if (/^https?:\/\/[^\s<>"']+$/i.test(s)) return s;
  if (/^mailto:[^\s<>"']+$/i.test(s)) return s;
  if (/^tel:[+0-9 ().-]+$/i.test(s)) return s;
  return null;
}

/** A web address without the scheme and trailing slash, for print: https://a.dev/x/ -> a.dev/x */
export function shortUrl(url) {
  return String(url ?? '').trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

/** ISO 8601 partial date: 2021, 2021-03 or 2021-03-14. */
export const ISO_DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

/**
 * Format an ISO date for print. style "month": "Mar 2021" in the page language;
 * style "iso": "2021-03"; style "year": "2021". A year alone stays a year.
 */
export function formatDate(iso, lang = 'en', style = 'month') {
  const s = String(iso ?? '').trim();
  if (!ISO_DATE.test(s)) return s;
  const [y, m] = s.split('-');
  if (!m || style === 'year') return y;
  if (style === 'iso') return `${y}-${m}`;
  try {
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(+y, +m - 1, 1)));
  } catch {
    return `${y}-${m}`;
  }
}

/** "Mar 2021 – Present". An open end with a start reads as the present label. */
export function formatRange(start, end, { lang = 'en', style = 'month', present = 'Present' } = {}) {
  const a = start ? formatDate(start, lang, style) : '';
  const b = end ? formatDate(end, lang, style) : a ? present : '';
  if (a && b && a === b) return a;
  return [a, b].filter(Boolean).join(' – ');
}

/** Which extra scripts the document uses, so the page can load fonts for them. */
export function scriptsIn(text) {
  const s = String(text ?? '');
  return {
    arabic: /\p{Script=Arabic}/u.test(s),
    hebrew: /\p{Script=Hebrew}/u.test(s),
    cjk: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(s),
    cyrillic: /\p{Script=Cyrillic}/u.test(s),
    greek: /\p{Script=Greek}/u.test(s),
  };
}
