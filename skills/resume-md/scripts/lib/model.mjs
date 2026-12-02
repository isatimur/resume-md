// Turn a JSON Resume document into one ordered model. The HTML, plain text and
// Markdown outputs all read this model, so every output has the same reading
// order: name, title, contact, then the sections in order.

import { formatRange, formatDate, shortUrl, safeHref, langDir } from './text.mjs';
import { labelsFor } from './labels.mjs';

/** The order of sections when neither the theme nor meta.order sets one. */
export const DEFAULT_ORDER = [
  'summary', 'work', 'projects', 'education', 'publications', 'certificates',
  'awards', 'volunteer', 'skills', 'languages', 'interests', 'references',
];
export const SECTION_KEYS = DEFAULT_ORDER;

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const list = (v) => (Array.isArray(v) ? v : []);
const strs = (v) => list(v).map(str).filter(Boolean);

/** Section order: meta.order first, then the theme order, then the rest. */
export function sectionOrder(doc, themeOrder = DEFAULT_ORDER) {
  const wanted = strs(doc?.meta?.order).filter((k) => SECTION_KEYS.includes(k));
  const out = [...new Set([...wanted, ...themeOrder.filter((k) => SECTION_KEYS.includes(k)), ...DEFAULT_ORDER])];
  return out;
}

function contact(basics) {
  const out = [];
  const email = str(basics.email);
  if (email) out.push({ kind: 'email', text: email, href: safeHref(`mailto:${email}`) });
  const phone = str(basics.phone);
  if (phone) out.push({ kind: 'phone', text: phone, href: safeHref(`tel:${phone.replace(/[^+0-9]/g, '')}`) });
  const loc = basics.location && typeof basics.location === 'object' ? basics.location : {};
  const place = [str(loc.city), str(loc.region) || str(loc.countryCode)].filter(Boolean).join(', ');
  if (place) out.push({ kind: 'location', text: place, href: null });
  const url = str(basics.url);
  if (url) out.push({ kind: 'url', text: shortUrl(url), href: safeHref(url) });
  for (const p of list(basics.profiles)) {
    if (!p || typeof p !== 'object') continue;
    const purl = str(p.url);
    const text = purl ? shortUrl(purl) : [str(p.network), str(p.username)].filter(Boolean).join(': ');
    if (text) out.push({ kind: 'profile', text, href: purl ? safeHref(purl) : null });
  }
  return out;
}

const paragraphs = (text) => str(text).replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/).map((p) => p.trim()).filter(Boolean);

function entries(key, items, ctx) {
  const range = (a, b) => formatRange(str(a), str(b), ctx.dates);
  const one = (d) => (str(d) ? formatDate(str(d), ctx.dates.lang, ctx.dates.style) : '');
  return list(items).filter((x) => x && typeof x === 'object').map((x) => {
    switch (key) {
      case 'work':
        return { title: str(x.position), org: str(x.name), place: str(x.location), date: range(x.startDate, x.endDate), url: str(x.url), summary: str(x.summary), bullets: strs(x.highlights), notes: [] };
      case 'volunteer':
        return { title: str(x.position), org: str(x.organization), place: str(x.location), date: range(x.startDate, x.endDate), url: str(x.url), summary: str(x.summary), bullets: strs(x.highlights), notes: [] };
      case 'education': {
        const notes = [];
        if (str(x.score)) notes.push(str(x.score));
        if (strs(x.courses).length) notes.push(`${ctx.labels.courses}: ${strs(x.courses).join(', ')}`);
        return { title: [str(x.studyType), str(x.area)].filter(Boolean).join(', '), org: str(x.institution), place: str(x.location), date: range(x.startDate, x.endDate), url: str(x.url), summary: str(x.summary), bullets: strs(x.highlights), notes };
      }
      case 'projects': {
        const org = [strs(x.roles).join(', '), str(x.entity)].filter(Boolean).join(', ');
        const notes = strs(x.keywords).length ? [strs(x.keywords).join(', ')] : [];
        return { title: str(x.name), org, place: '', date: range(x.startDate, x.endDate), url: str(x.url), summary: str(x.description), bullets: strs(x.highlights), notes };
      }
      case 'awards':
        return { title: str(x.title), org: str(x.awarder), place: '', date: one(x.date), url: '', summary: str(x.summary), bullets: [], notes: [] };
      case 'certificates':
        return { title: str(x.name), org: str(x.issuer), place: '', date: one(x.date), url: str(x.url), summary: '', bullets: [], notes: [] };
      case 'references':
        return { title: str(x.name), org: '', place: '', date: '', url: '', summary: str(x.reference), bullets: [], notes: [] };
      default:
        return null;
    }
  }).filter((e) => e && (e.title || e.org || e.summary || e.bullets.length));
}

function publications(items, ctx) {
  const self = new Set([str(ctx.name), ...strs(ctx.meta.authorNames)].filter(Boolean).map((s) => s.toLowerCase()));
  return list(items).filter((x) => x && typeof x === 'object' && str(x.name)).map((x) => ({
    title: str(x.name),
    authors: strs(x.authors).map((a) => ({ text: a, self: self.has(a.toLowerCase()) })),
    org: str(x.publisher),
    date: str(x.releaseDate) ? formatDate(str(x.releaseDate), ctx.dates.lang, 'year') : '',
    url: str(x.url),
    summary: str(x.summary),
  }));
}

function pairs(key, items) {
  return list(items).filter((x) => x && typeof x === 'object').map((x) => {
    if (key === 'skills') return { name: str(x.name), level: str(x.level), value: strs(x.keywords).join(', ') };
    if (key === 'languages') return { name: str(x.language), level: '', value: str(x.fluency) };
    return { name: str(x.name), level: '', value: strs(x.keywords).join(', ') };
  }).filter((p) => p.name || p.value);
}

/**
 * Build the model. Options: lang (page language), themeOrder, dateStyle.
 * Returns { lang, dir, labels, name, label, contact, sections }.
 */
export function buildModel(doc, { themeOrder = DEFAULT_ORDER, dateStyle = 'month' } = {}) {
  const meta = doc.meta && typeof doc.meta === 'object' ? doc.meta : {};
  const basics = doc.basics && typeof doc.basics === 'object' ? doc.basics : {};
  const lang = str(meta.lang) || 'en';
  const labels = labelsFor(lang, meta.labels);
  const ctx = { labels, meta, name: str(basics.name), dates: { lang, style: dateStyle, present: labels.present } };
  const sections = [];
  for (const key of sectionOrder(doc, themeOrder)) {
    let items;
    let kind = 'entries';
    if (key === 'summary') {
      items = paragraphs(basics.summary);
      kind = 'text';
    } else if (key === 'publications') {
      items = publications(doc.publications, ctx);
      kind = 'pubs';
    } else if (key === 'skills' || key === 'languages' || key === 'interests') {
      items = pairs(key, doc[key]);
      kind = 'pairs';
    } else items = entries(key, doc[key], ctx);
    if (items.length) sections.push({ key, title: labels[key], kind, items });
  }
  return { lang, dir: langDir(lang), labels, name: ctx.name, label: str(basics.label), contact: contact(basics), sections };
}
