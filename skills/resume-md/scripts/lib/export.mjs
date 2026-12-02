// Plain text and Markdown exports. Both read the same model as the HTML, so
// the order of every line matches the printed page. Plain text is what to
// paste into a job portal's form; Markdown is for READMEs and wikis.

import { buildModel } from './model.mjs';
import { THEMES, DEFAULT_THEME } from '../themes/index.mjs';

const WIDTH = 78;

/** Wrap one paragraph to WIDTH columns, with a hanging indent. */
function wrap(text, indent = '', first = indent) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = first;
  let empty = true;
  for (const w of words) {
    if (!empty && [...line].length + 1 + [...w].length > WIDTH) {
      lines.push(line);
      line = indent + w;
    } else line += (empty ? '' : ' ') + w;
    empty = false;
  }
  if (!empty) lines.push(line);
  return lines.join('\n');
}

const pubText = (p) =>
  [
    p.authors.length ? `${p.authors.map((a) => a.text).join(', ')}${p.date ? ` (${p.date})` : ''}.` : p.date ? `(${p.date}).` : '',
    `${p.title}.`,
    p.org ? `${p.org}.` : '',
    p.url,
    p.summary,
  ].filter(Boolean).join(' ');

const pairText = (p) => `${p.name}${p.level ? ` (${p.level})` : ''}${p.name && p.value ? ': ' : ''}${p.value}`;

/** The theme's section order, so the text matches the page; dates always as "Mar 2021". */
function model(doc, themeId) {
  const theme = THEMES[themeId || doc?.meta?.theme] || THEMES[DEFAULT_THEME];
  return buildModel(doc, { themeOrder: theme.order, dateStyle: 'month' });
}

/** Plain text, wrapped at 78 columns. Section names in capitals. */
export function renderText(doc, { theme } = {}) {
  const m = model(doc, theme);
  const out = [m.name];
  if (m.label) out.push(m.label);
  if (m.contact.length) out.push(m.contact.map((c) => c.text).join(' | '));
  for (const s of m.sections) {
    out.push('', s.title.toLocaleUpperCase(m.lang));
    if (s.kind === 'text') out.push(s.items.map((p) => wrap(p)).join('\n\n'));
    else if (s.kind === 'pairs') for (const p of s.items) out.push(wrap(pairText(p), '  ', ''));
    else if (s.kind === 'pubs') s.items.forEach((p, i) => out.push(wrap(pubText(p), '    ', `[${i + 1}] `)));
    else {
      s.items.forEach((e, i) => {
        if (i) out.push('');
        let { title, org } = e;
        if (!title) [title, org] = [org, ''];
        out.push([title, org].filter(Boolean).join(', ') + (e.place ? ` (${e.place})` : ''));
        if (e.date) out.push(e.date);
        if (e.summary) out.push(wrap(e.summary));
        for (const b of e.bullets) out.push(wrap(b, '  ', '- '));
        for (const n of e.notes) out.push(wrap(n));
        if (e.url) out.push(e.url);
      });
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

/** Escape Markdown so user text stays text: no links, emphasis or raw HTML. */
export function mdEscape(text) {
  return String(text ?? '')
    .replace(/[\\`*_{}[\]<>|~]/g, (c) => `\\${c}`)
    .replace(/^(\s*)([-+#=]|\d+[.)])/gm, (_, a, b) => `${a}\\${b}`)
    .replace(/&/g, '&amp;');
}

const mdLink = (text, href) => (href && /^(https?:|mailto:|tel:)/i.test(href) ? `[${mdEscape(text)}](<${href.replace(/[<>\s[\]()*_`]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`)}>)` : mdEscape(text));

/** Markdown: # name, ## sections, ### entries. */
export function renderMarkdown(doc, { theme } = {}) {
  const m = model(doc, theme);
  const out = [`# ${mdEscape(m.name)}`];
  if (m.label) out.push('', `**${mdEscape(m.label)}**`);
  if (m.contact.length) out.push('', m.contact.map((c) => mdLink(c.text, c.href)).join(' · '));
  for (const s of m.sections) {
    out.push('', `## ${mdEscape(s.title)}`, '');
    if (s.kind === 'text') out.push(s.items.map(mdEscape).join('\n\n'));
    else if (s.kind === 'pairs') for (const p of s.items) out.push(`- ${p.name ? `**${mdEscape(p.name)}${p.level ? ` (${mdEscape(p.level)})` : ''}**${p.value ? ': ' : ''}` : ''}${mdEscape(p.value)}`);
    else if (s.kind === 'pubs') {
      s.items.forEach((p, i) => {
        const authors = p.authors.map((a) => (a.self ? `**${mdEscape(a.text)}**` : mdEscape(a.text))).join(', ');
        const bits = [authors ? `${authors}${p.date ? ` (${mdEscape(p.date)})` : ''}.` : p.date ? `(${mdEscape(p.date)}).` : '', `*${mdEscape(p.title)}*.`, p.org ? `${mdEscape(p.org)}.` : '', p.url ? mdLink(p.url.replace(/^https?:\/\/(www\.)?/i, ''), p.url) : '', mdEscape(p.summary)];
        out.push(`${i + 1}. ${bits.filter(Boolean).join(' ')}`);
      });
    } else {
      s.items.forEach((e, i) => {
        if (i) out.push('');
        let { title, org } = e;
        if (!title) [title, org] = [org, ''];
        out.push(`### ${mdEscape([title, org].filter(Boolean).join(', '))}`);
        const line = [e.place, e.date].filter(Boolean).map(mdEscape).join(' · ');
        if (line) out.push('', `*${line}*`);
        if (e.summary) out.push('', mdEscape(e.summary));
        if (e.bullets.length) out.push('', ...e.bullets.map((b) => `- ${mdEscape(b)}`));
        for (const n of e.notes) out.push('', mdEscape(n));
        if (e.url) out.push('', mdLink(e.url.replace(/^https?:\/\/(www\.)?/i, ''), e.url));
      });
    }
  }
  return out.join('\n') + '\n';
}
