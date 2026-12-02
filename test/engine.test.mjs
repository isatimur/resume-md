// Engine tests: validation, the model, rendering, ATS-safe output, exports,
// direction and scripts, fonts, and schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, SECTIONS } from '../skills/resume-md/scripts/lib/validate.mjs';
import { renderResume, renderPreview, suggestThemes, settings, modelFor, MIN_BODY_PT } from '../skills/resume-md/scripts/lib/render.mjs';
import { buildModel, SECTION_KEYS } from '../skills/resume-md/scripts/lib/model.mjs';
import { renderText, renderMarkdown, mdEscape } from '../skills/resume-md/scripts/lib/export.mjs';
import { LABELS, LABEL_KEYS } from '../skills/resume-md/scripts/lib/labels.mjs';
import { textDir, langDir, esc, formatDate, formatRange, safeHref, scriptsIn } from '../skills/resume-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/resume-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/resume-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = {
  basics: { name: 'Ada Example', label: 'Line cook', email: 'ada@example.com', summary: 'I cook.' },
  work: [{ name: 'Fern Kitchen', position: 'Line cook', startDate: '2021-03', highlights: ['Ran the grill.'] }],
  education: [{ institution: 'City College', studyType: 'Diploma', area: 'Culinary Arts', startDate: '2019', endDate: '2021' }],
  skills: [{ name: 'Kitchen', keywords: ['grill', 'pastry'] }],
};

test('five examples, all valid, with one RTL person and one two-page CV', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  const docs = examples.map(load);
  assert.ok(docs.some((d) => langDir(d.meta?.lang) === 'rtl' && textDir(d.basics.name) === 'rtl'), 'one RTL name');
  assert.ok(docs.some((d) => d.meta?.pages === 2), 'one two-page CV');
  assert.ok(docs.some((d) => Array.isArray(d.publications) && d.publications.length), 'one CV with publications');
});

test('examples are fictional: example domains only', () => {
  for (const f of examples) {
    const text = fs.readFileSync(path.join(root, 'examples', f), 'utf8');
    for (const [, host] of text.matchAll(/(?:https?:\/\/|@)([a-z0-9.-]+\.[a-z]{2,})/gi)) {
      assert.match(host, /(^|\.)example\.(com|org|net|dev|pt|ac\.uk)$|\.example\.[a-z.]+$/, `${f}: ${host} is not an example domain`);
    }
  }
});

test('validate: required name, types, dates, enums, warnings', () => {
  assert.deepEqual(validate(base).errors, []);
  assert.match(validate({}).errors.join(), /"basics" is required/);
  assert.match(validate({ basics: { name: '  ' } }).errors.join(), /basics.name is required/);
  assert.match(validate({ basics: { name: 'x'.repeat(121) } }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, work: [{ name: 'A', startDate: 'March 2021' }] }).errors.join(), /write the date as 2021, 2021-03/);
  assert.match(validate({ ...base, work: [{ name: 'A', startDate: '2022', endDate: '2021' }] }).errors.join(), /before startDate/);
  assert.match(validate({ ...base, work: {} }).errors.join(), /"work" must be a list/);
  assert.match(validate({ ...base, meta: { theme: 'neon' } }).errors.join(), /meta.theme is "neon"/);
  assert.match(validate({ ...base, meta: { paper: 'a3' } }).errors.join(), /meta.paper is "a3"/);
  assert.match(validate({ ...base, meta: { pages: 3 } }).errors.join(), /use 1 or 2/);
  assert.match(validate({ ...base, meta: { lang: 'english!' } }).errors.join(), /meta.lang/);
  assert.match(validate({ ...base, meta: { order: ['hobbies'] } }).errors.join(), /meta.order\[0\]/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  // Never guess: a role without a start date warns.
  assert.match(validate({ ...base, work: [{ name: 'A', position: 'B' }] }).warnings.join(), /never guess a date/);
  // JSON Resume fields we do not print warn, they do not fail.
  const extra = validate({ ...base, basics: { ...base.basics, image: 'me.jpg' }, certifications: [] });
  assert.deepEqual(extra.errors, []);
  assert.match(extra.warnings.join(), /never prints photos/);
  assert.match(extra.warnings.join(), /"certifications" is not a section/);
  assert.match(validate({ ...base, meta: { labels: { work: 'My journey' } } }).warnings.join(), /standard section names/);
  assert.match(validate({ ...base, basics: { ...base.basics, summary: 'x'.repeat(1990) }, work: [{ name: 'A', startDate: '2020', summary: 'y'.repeat(1490) }, { name: 'B', startDate: '2020', summary: 'y'.repeat(1490) }] }).warnings.join(), /Cut text, or set meta.pages to 2/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ basics: { name: '🌱'.repeat(120) } }).errors, []);
  assert.equal(validate({ basics: { name: '🌱'.repeat(121) } }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/resume-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/resume-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/resume-md.schema.json to skills/resume-md/schema.json');
  const schema = JSON.parse(a);
  const meta = schema.properties.meta.properties;
  assert.deepEqual(meta.theme.enum, THEME_IDS);
  assert.deepEqual(meta.paper.enum, PAPER_IDS);
  assert.deepEqual(meta.order.items.enum, SECTION_KEYS);
  assert.deepEqual(meta.labels.propertyNames.enum, LABEL_KEYS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.equal(schema.properties.basics.properties.name.maxLength, LIMITS.name);
  assert.equal(schema.properties.basics.properties.label.maxLength, LIMITS.label);
  assert.equal(schema.properties.basics.properties.summary.maxLength, LIMITS.summary);
  for (const key of Object.keys(SECTIONS)) assert.ok(schema.properties[key], `schema lists ${key}`);
});

test('dates: month names in the page language, ISO, year, open ranges', () => {
  assert.equal(formatDate('2021-03', 'en'), 'Mar 2021');
  assert.equal(formatDate('2021-03', 'en', 'iso'), '2021-03');
  assert.equal(formatDate('2021-03-14', 'en', 'year'), '2021');
  assert.equal(formatDate('2021'), '2021');
  assert.equal(formatRange('2021-03', '', {}), 'Mar 2021 – Present');
  assert.equal(formatRange('2021', '2021', {}), '2021');
  assert.match(formatDate('2021-03', 'ar'), /2021/, 'Latin digits in Arabic, so dates read the same in every system');
});

test('model: one order for every output; meta.order wins; empty sections drop', () => {
  const m = buildModel(base);
  assert.deepEqual(m.sections.map((s) => s.key), ['summary', 'work', 'education', 'skills']);
  const ordered = buildModel({ ...base, meta: { order: ['skills'] } });
  assert.equal(ordered.sections[0].key, 'skills');
  assert.deepEqual(buildModel({ basics: { name: 'X' }, work: [] }).sections, []);
});

test('ATS-safe: standard section names by default, in every language we know', () => {
  for (const [lang, set] of Object.entries(LABELS)) for (const k of LABEL_KEYS) assert.ok(set[k], `${lang}.${k}`);
  assert.equal(LABELS.en.work, 'Experience');
  assert.equal(LABELS.en.education, 'Education');
  assert.equal(LABELS.en.skills, 'Skills');
  const html = renderResume(base, { ats: true });
  for (const h of ['Summary', 'Experience', 'Education', 'Skills']) assert.match(html, new RegExp(`<h2 class="cv-h">${h}</h2>`));
});

test('ATS-safe: words, never icons; no images, no SVG, no icon fonts; real text in the contact line', () => {
  for (const f of examples) {
    for (const theme of THEME_IDS) {
      for (const ats of [false, true]) {
        const html = renderResume(load(f), { theme, ats });
        assert.doesNotMatch(html, /<(img|svg|canvas|i class="(?!probe)[^"]*")/i, `${f}/${theme}: no images or icon tags`);
        assert.doesNotMatch(html, /Font ?Awesome|Material\+Icons|Material Symbols|icomoon/i, `${f}/${theme}: no icon fonts`);
        // Pseudo-elements never carry words: only empty content or counters.
        for (const [, c] of THEMES[theme].css.matchAll(/content:([^;}]+)/g)) assert.match(c.trim(), /^(""|counter\(\w+\)|"\[" counter\(\w+\) "\]")$/, `${theme}: content ${c}`);
      }
    }
    const doc = load(f);
    const html = renderResume(doc);
    if (doc.basics.email) assert.ok(html.includes(`>${esc(doc.basics.email)}</a>`), `${f}: the email prints as text`);
    if (doc.basics.phone) assert.ok(html.includes(esc(doc.basics.phone)), `${f}: the phone prints as text`);
  }
});

test('ATS-safe: the HTML holds the text in the same order as the plain-text export', () => {
  const strip = (html) => html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<p class="fit-note"[\s\S]*?<\/p>/g, '').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  for (const f of examples) {
    const doc = load(f);
    for (const theme of THEME_IDS) {
      const page = strip(renderResume(doc, { theme, ats: true }));
      const m = modelFor(doc, THEMES[theme]);
      const marks = [m.name, m.label, ...m.sections.flatMap((s) => [s.title, ...s.items.map((it) => (typeof it === 'string' ? it : it.title || it.name || it.org || it.value))])].filter(Boolean);
      let at = -1;
      for (const mark of marks) {
        const i = page.indexOf(mark, at + 1);
        assert.ok(i > at, `${f}/${theme}: "${mark.slice(0, 40)}" is out of order`);
        at = i;
      }
    }
  }
});

test('render: one sheet, page size, theme CSS, fit floor, settings from meta', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderResume(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="sheet /g) || []).length, 1);
      assert.match(html, new RegExp(`class="sheet theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Ada Example<\/title>/);
      const min = Number(html.match(/data-min="([\d.]+)"/)[1]);
      assert.ok(THEMES[theme].base * min >= MIN_BODY_PT - 0.01, `${theme}: floor ${THEMES[theme].base * min} pt`);
    }
  }
  assert.deepEqual(settings({ meta: { theme: 'mono', paper: 'letter', pages: 2, ats: true } }), { theme: 'mono', paper: 'letter', pages: 2, ats: true });
  assert.equal(settings({ meta: { theme: 'mono' } }, { theme: 'accent' }).theme, 'accent');
  assert.match(renderResume({ ...base, meta: { pages: 2 } }), /data-pages="2"/);
  assert.match(renderResume(base, { ats: true }), /class="sheet theme-swiss ats"/);
  assert.throws(() => renderResume(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderResume(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderResume(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderResume(base), /fonts\.googleapis/);
});

test('preview: three suggested themes, or the ones asked for', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  assert.equal((renderPreview(base, { themes: THEME_IDS }).match(/<figure/g) || []).length, THEME_IDS.length);
  for (const id of suggestThemes(base)) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal(suggestThemes({ ...base, publications: [{ name: 'P' }] })[0], 'academic');
  assert.equal(suggestThemes({ basics: { name: 'X', label: 'Backend Engineer' } })[0], 'mono');
});

test('plain text and Markdown: same order as the page, no markup leaks', () => {
  const txt = renderText(base);
  assert.equal(txt.split('\n')[0], 'Ada Example');
  assert.ok(txt.indexOf('EXPERIENCE') < txt.indexOf('EDUCATION') && txt.indexOf('EDUCATION') < txt.indexOf('SKILLS'));
  assert.match(txt, /^- Ran the grill\.$/m);
  assert.ok(txt.split('\n').every((l) => [...l].length <= 78), 'wrapped at 78 columns');
  const md = renderMarkdown(base);
  assert.match(md, /^# Ada Example$/m);
  assert.match(md, /^## Experience$/m);
  assert.match(md, /^### Line cook, Fern Kitchen$/m);
  assert.match(md, /\[ada@example\.com\]\(<mailto:ada@example\.com>\)/);
  assert.equal(mdEscape('<b>*x*</b> [a](b)'), '\\<b\\>\\*x\\*\\</b\\> \\[a\\](b)');
  assert.equal(mdEscape('# not a heading'), '\\# not a heading');
  for (const f of examples) {
    assert.ok(renderText(load(f)).length > 200, f);
    assert.ok(renderMarkdown(load(f)).startsWith('# '), f);
  }
});

test('links: only http(s), mailto and tel become links', () => {
  assert.equal(safeHref('javascript:alert(1)'), null);
  assert.equal(safeHref('https://a.example.com/x'), 'https://a.example.com/x');
  assert.equal(safeHref('mailto:a@example.com'), 'mailto:a@example.com');
  const html = renderResume({ basics: { name: 'X', url: 'javascript:alert(1)' } });
  assert.doesNotMatch(html, /href="javascript/i);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const nurse = load(examples.find((f) => load(f).meta?.lang === 'ar'));
  const html = renderResume(nurse);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /class="sheet theme-swiss rtl"/);
  assert.match(html, /<h2 class="cv-h">الخبرة العملية<\/h2>/);
  assert.match(html, /Noto\+Sans\+Arabic/, 'loads an Arabic face');
  const he = renderResume({ basics: { name: 'נועה לוי' }, meta: { lang: 'he' } });
  assert.match(he, /<html lang="he" dir="rtl"/);
  assert.match(he, /Noto\+Sans\+Hebrew/);
  for (const name of ['山田 花子', 'Анна Петрова', 'Zoë Ångström-Núñez', 'Ελένη Παππά']) {
    const page = renderResume({ basics: { name } });
    assert.ok(page.includes(`>${name}</h1>`), name);
    assert.match(page, /<html lang="en" dir="ltr"/);
  }
  assert.deepEqual(scriptsIn('山田 Анна'), { arabic: false, hebrew: false, cjk: true, cyrillic: true, greek: false });
  assert.doesNotMatch(renderResume(base), /Noto\+Sans\+Arabic/, 'no script fonts when the CV does not need them');
});

test('fonts: every theme puts the script fallbacks right after its own faces, before any system font', () => {
  // On macOS, Arial and Helvetica carry Arabic and Hebrew glyphs. If they come
  // before the Noto faces, they catch the script and print with the wrong shapes.
  const SYSTEM = /^("?(Helvetica Neue|Helvetica|Arial|Avenir Next|Georgia|Garamond|Iowan Old Style|Palatino Linotype|SFMono-Regular|Menlo|Consolas)"?|system-ui|ui-monospace|sans-serif|serif|monospace)$/;
  for (const [id, t] of Object.entries(THEMES)) {
    const stacks = [...t.css.matchAll(/font-family:([^;}]+)/g)].map((m) => m[1].split(',').map((s) => s.trim()));
    assert.ok(stacks.length, `${id}: has a font-family`);
    for (const stack of stacks) {
      const firstNoto = stack.findIndex((f) => /Noto/.test(f));
      const firstSystem = stack.findIndex((f) => SYSTEM.test(f));
      assert.ok(firstNoto > 0, `${id}: a Noto fallback follows the web font in ${stack.join(',')}`);
      assert.ok(firstSystem === -1 || firstNoto < firstSystem, `${id}: Noto before system fonts in ${stack.join(',')}`);
      for (const script of ['Arabic', 'Hebrew']) assert.ok(stack.some((f) => f.includes(script)), `${id}: ${script} fallback in ${stack.join(',')}`);
    }
  }
});

test('every theme has an id, label, mood, fonts, a sane base size and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css', 'kind']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    assert.ok(t.base >= MIN_BODY_PT && t.base <= 12, `${id}: base ${t.base} pt`);
    const css = t.css.replace(/@media print\{([^{}]*\{[^{}]*\})*\}/g, '');
    for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
