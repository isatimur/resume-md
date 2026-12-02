// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every printed field, theme and paper, normal and ATS;
//   2. a seeded property test with random hostile text (replay with the seed).
// The Markdown export gets the same treatment: user text never becomes markup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderResume, renderPreview } from '../skills/resume-md/scripts/lib/render.mjs';
import { renderMarkdown, renderText } from '../skills/resume-md/scripts/lib/export.mjs';
import { SECTIONS } from '../skills/resume-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/resume-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/resume-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  'javascript:alert(1)',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document with `value` in every field resume-md prints. */
function everywhere(value) {
  const doc = {
    basics: {
      name: value, label: value, email: value, phone: value, url: value, summary: value,
      location: { city: value, region: value, countryCode: value },
      profiles: [{ network: value, username: value, url: value }],
    },
    meta: { authorNames: [value] },
  };
  for (const [section, [textFields, listFields, dateFields]] of Object.entries(SECTIONS)) {
    const item = {};
    for (const k of textFields) item[k] = value;
    for (const k of listFields) item[k] = [value, value];
    for (const k of dateFields) item[k] = '2020-01';
    doc[section] = [item];
  }
  return doc;
}

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*(href|src)="\s*javascript:/i, `${label}: javascript: URL in a link`);
}

test('attack strings in every field, theme, paper and mode are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = everywhere(attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        for (const ats of [false, true]) assertSafe(renderResume(doc, { theme, paper, ats }), `${theme}/${paper}/${ats}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderResume({ basics: { name: 'N' }, meta: { lang: 'en" onload="alert(1)' } });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(everywhere(ATTACKS[0]), { themes: THEME_IDS }), 'preview');
});

test('Markdown export: user text never becomes links, HTML or emphasis', () => {
  for (const attack of [...ATTACKS, '[click](https://evil.example.com)', '**bold** _it_ `code`']) {
    const md = renderMarkdown(everywhere(attack));
    assert.doesNotMatch(md, /(^|[^\\])<(script|img|svg|iframe)\b/i, attack);
    assert.doesNotMatch(md, /(^|[^\\])\]\(https:\/\/evil/m, attack);
    assert.doesNotMatch(md, /(^|[^\\])\*\*bold/, attack);
    assert.doesNotMatch(md, /\]\(<javascript/i, attack);
  }
  assert.ok(renderText(everywhere(ATTACKS[0])).includes('<script>alert(1)</script>'), 'plain text keeps the text as it is');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'javascript:', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      basics: { name: text(10), label: text(8), email: text(6), url: text(6), summary: text(40) },
      work: [{ name: text(8), position: text(8), startDate: '2020', highlights: [text(20), text(20)] }],
      publications: [{ name: text(12), authors: [text(4), text(4)], publisher: text(8), url: text(6) }],
      skills: [{ name: text(6), keywords: [text(4), text(4)] }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderResume(doc, { theme, ats: i % 2 === 0 }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
