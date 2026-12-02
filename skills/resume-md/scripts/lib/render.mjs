// Render a resume to one self-contained HTML file.
// The output is print-ready: @page matches the paper, and a small inline script
// tightens the spacing, then the type, until the CV fits its 1 or 2 pages.
// It never goes below a readable size: when the text still does not fit, the
// page says so on screen (data-fit="overflow") and the user cuts text.

import { esc, scriptsIn } from './text.mjs';
import { buildModel } from './model.mjs';
import { PAPERS, DEFAULT_PAPER, DEFAULT_PAGES } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

/** Body text never prints smaller than this, in points. */
export const MIN_BODY_PT = 9;

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%;text-rendering:optimizeLegibility;font-kerning:normal}
body{background:#d8d9d4;min-height:100vh;display:flex;flex-wrap:wrap;gap:48px 40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.sheet{position:relative;flex:none;width:var(--w);min-height:var(--h);padding:var(--pt) var(--px) var(--pb);background:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.08),0 18px 44px rgba(0,0,0,.16);overflow-wrap:break-word;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.probe{position:absolute;top:0;inset-inline-start:0;width:0;height:calc(var(--h) - var(--pt) - var(--pb));visibility:hidden;pointer-events:none}
.cv{position:relative;z-index:1;font-size:calc(var(--base) * var(--scale, 1));--air:1}
.cv ul,.cv ol{list-style:none}
.cv a{color:inherit;text-decoration:none}
.cv strong{font-weight:inherit}
.cv cite{font-style:inherit}
.cv-entry,.cv-pub,.cv-pairs>li,.cv-p{break-inside:avoid}
.cv-h,.cv-eh{break-after:avoid}
.cv-contact .cv-ci{white-space:nowrap}
.sheet.ats .cv-head,.sheet.ats .cv-sec,.sheet.ats .cv-entry{display:block}
.sheet.ats .cv-eh{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:.55em}
.sheet.ats .cv-eh>*{grid-area:auto}
.sheet.ats .cv-pairs{columns:auto;display:block}
.fit-note{display:none;flex-basis:100%;max-width:60em;margin:0 auto;padding:12px 16px;border-radius:8px;background:#fff4d6;color:#4a3500;border:1px solid #e2c36b;font:500 15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
html[data-fit=overflow] .fit-note{display:block}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview .sheet{zoom:.62}
.preview figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#202225}
.preview figcaption span{color:#5d6066;font-weight:400}
@media print{
  html,body{background:none}
  body{padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;min-height:0}
  .fit-note{display:none!important}
}`;

// Fit each sheet to its pages. Lever one: the spacing (--air) down to .75.
// Lever two: the type (--scale) down to data-min, the readable floor.
// Lever three: the spacing down to .6. Runs again after web fonts load and
// before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(s){var cv=s.querySelector('.cv'),probe=s.querySelector('.probe');if(!cv||!probe)return;var pages=+s.getAttribute('data-pages')||1,min=+s.getAttribute('data-min')||.9,sc=1,air=1;
function set(){cv.style.setProperty('--scale',String(sc));cv.style.setProperty('--air',String(air));}
function room(){return probe.offsetHeight*pages*(pages>1?.92:.99);}
function over(){return cv.offsetHeight>room();}
set();while(over()){if(air>.75)air=Math.round((air-.05)*100)/100;else if(sc>min)sc=Math.max(min,Math.round((sc-.01)*1000)/1000);else if(air>.6)air=Math.round((air-.05)*100)/100;else break;set();}
s.setAttribute('data-scale',String(sc));s.setAttribute('data-air',String(air));if(over())bad++;});
document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

// Fallback faces for scripts the theme fonts do not cover.
const SCRIPT_FONTS = {
  arabic: { sans: 'Noto+Sans+Arabic:wght@400..700', serif: 'Noto+Naskh+Arabic:wght@400..700', mono: 'Noto+Sans+Arabic:wght@400..700' },
  hebrew: { sans: 'Noto+Sans+Hebrew:wght@400..700', serif: 'Noto+Serif+Hebrew:wght@400..700', mono: 'Noto+Sans+Hebrew:wght@400..700' },
  cjk: { sans: 'Noto+Sans+JP:wght@400;700', serif: 'Noto+Serif+JP:wght@400;700', mono: 'Noto+Sans+JP:wght@400;700' },
  cyrillic: { sans: 'Noto+Sans:wght@400..700', serif: 'Noto+Serif:wght@400..700', mono: 'Noto+Sans+Mono:wght@400..700' },
  greek: { sans: 'Noto+Sans:wght@400..700', serif: 'Noto+Serif:wght@400..700', mono: 'Noto+Sans+Mono:wght@400..700' },
};
const FALLBACK_STACK = {
  sans: '"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans",system-ui,sans-serif',
  serif: '"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP","Noto Serif",Georgia,serif',
  mono: '"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans Mono",ui-monospace,monospace',
};
export const fallback = (kind) => FALLBACK_STACK[kind] || FALLBACK_STACK.sans;

function fontLink(themes, doc) {
  const used = scriptsIn(JSON.stringify(doc));
  const families = new Set(themes.flatMap((t) => t.fonts || []));
  for (const [script, faces] of Object.entries(SCRIPT_FONTS)) {
    if (used[script]) for (const t of themes) families.add(faces[t.kind] || faces.sans);
  }
  if (!families.size) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${[...families].map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const link = (href, inner) => (href ? `<a href="${esc(href)}">${inner}</a>` : inner);

function head(m) {
  const contact = m.contact
    .map((c) => `<span class="cv-ci cv-ci-${c.kind}" dir="auto">${link(c.href, esc(c.text))}</span>`)
    .join('<span class="cv-sep"> · </span>');
  return `<header class="cv-head">
<h1 class="cv-name" dir="auto">${esc(m.name)}</h1>
${m.label ? `<p class="cv-label" dir="auto">${esc(m.label)}</p>` : ''}
${contact ? `<p class="cv-contact">${contact}</p>` : ''}
</header>`;
}

function entry(e) {
  let { title, org } = e;
  if (!title) [title, org] = [org, ''];
  const where = [org && `<span class="cv-org">${esc(org)}</span>`, e.place && `<span class="cv-place">${esc(e.place)}</span>`].filter(Boolean).join('<span class="cv-sep"> · </span>');
  const url = e.url ? `<p class="cv-en cv-url">${link(e.url.match(/^https?:/i) ? e.url : null, esc(e.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')))}</p>` : '';
  return `<div class="cv-entry">
<div class="cv-eh"><h3 class="cv-et" dir="auto">${esc(title)}</h3>${where ? `<p class="cv-eo" dir="auto">${where}</p>` : ''}${e.date ? `<p class="cv-ed">${esc(e.date)}</p>` : ''}</div>
<div class="cv-ec">${e.summary ? `<p class="cv-es" dir="auto">${esc(e.summary)}</p>` : ''}${e.bullets.length ? `<ul class="cv-eb">${e.bullets.map((b) => `<li dir="auto">${esc(b)}</li>`).join('')}</ul>` : ''}${e.notes.map((n) => `<p class="cv-en" dir="auto">${esc(n)}</p>`).join('')}${url}</div>
</div>`;
}

function pub(p) {
  const authors = p.authors.map((a) => (a.self ? `<strong class="cv-self">${esc(a.text)}</strong>` : esc(a.text))).join(', ');
  const parts = [];
  if (authors) parts.push(`<span class="cv-au">${authors}</span>${p.date ? ` <span class="cv-py">(${esc(p.date)})</span>` : ''}. `);
  else if (p.date) parts.push(`<span class="cv-py">(${esc(p.date)})</span>. `);
  parts.push(`<cite class="cv-pt">${esc(p.title)}</cite>. `);
  if (p.org) parts.push(`<span class="cv-pp">${esc(p.org)}</span>. `);
  if (p.url) parts.push(`<span class="cv-url">${link(p.url.match(/^https?:/i) ? p.url : null, esc(p.url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')))}</span>`);
  const sum = p.summary ? `<span class="cv-ps"> ${esc(p.summary)}</span>` : '';
  return `<li class="cv-pub" dir="auto">${parts.join('').trim()}${sum}</li>`;
}

function pair(p) {
  const name = p.name ? `<span class="cv-pk">${esc(p.name)}${p.level ? `<span class="cv-pl"> (${esc(p.level)})</span>` : ''}</span>` : '';
  const sep = p.name && p.value ? '<span class="cv-pc">: </span>' : '';
  return `<li dir="auto">${name}${sep}${p.value ? `<span class="cv-pv">${esc(p.value)}</span>` : ''}</li>`;
}

function section(s) {
  let body;
  if (s.kind === 'text') body = s.items.map((p) => `<p class="cv-p" dir="auto">${esc(p)}</p>`).join('');
  else if (s.kind === 'pubs') body = `<ol class="cv-pubs">${s.items.map(pub).join('')}</ol>`;
  else if (s.kind === 'pairs') body = `<ul class="cv-pairs">${s.items.map(pair).join('')}</ul>`;
  else body = s.items.map(entry).join('\n');
  return `<section class="cv-sec cv-sec-${s.key}">
<h2 class="cv-h">${esc(s.title)}</h2>
<div class="cv-body">${body}</div>
</section>`;
}

/** Resolve the settings: options win over doc.meta, then the defaults. */
export function settings(doc, opts = {}) {
  const meta = doc?.meta && typeof doc.meta === 'object' ? doc.meta : {};
  return {
    theme: opts.theme || meta.theme || DEFAULT_THEME,
    paper: opts.paper || meta.paper || DEFAULT_PAPER,
    pages: Number(opts.pages || meta.pages || DEFAULT_PAGES),
    ats: opts.ats ?? meta.ats ?? false,
  };
}

/** The model for a theme: its section order and date style. */
export function modelFor(doc, theme) {
  return buildModel(doc, { themeOrder: theme.order, dateStyle: theme.dateStyle });
}

function sheet(doc, theme, paper, { pages, ats }) {
  const m = modelFor(doc, theme);
  const min = Math.min(1, MIN_BODY_PT / theme.base).toFixed(3);
  const style = `--w:${paper.w}mm;--h:${paper.h}mm;--pt:${theme.pad.t}mm;--px:${theme.pad.x}mm;--pb:${theme.pad.b}mm;--base:${theme.base}pt`;
  return `<article class="sheet theme-${theme.id}${ats ? ' ats' : ''}${m.dir === 'rtl' ? ' rtl' : ''}" data-pages="${pages}" data-min="${min}" style="${style}">
<i class="probe" aria-hidden="true"></i>
<div class="cv">
${head(m)}
${m.sections.map(section).join('\n')}
</div>
</article>`;
}

function page({ doc, themes, paper, body, webfonts, pages, title }) {
  const m = buildModel(doc);
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="resume-md">
<title>${esc(title || m.name)}</title>
${webfonts ? fontLink(themes, doc) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
<p class="fit-note" role="status">This CV does not fit on ${pages === 1 ? 'one page' : 'two pages'} at a readable size. Cut some text${pages === 1 ? ', or allow two pages with meta.pages: 2' : ''}. resume-md will not shrink the type further.</p>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready CV. Options override doc.meta: theme, paper, pages, ats, webfonts. */
export function renderResume(doc, opts = {}) {
  const s = settings(doc, opts);
  const t = pickTheme(s.theme);
  const p = pickPaper(s.paper);
  return page({ doc, themes: [t], paper: p, pages: s.pages, body: sheet(doc, t, p, s), webfonts: opts.webfonts ?? true });
}

/** Pick three themes to preview: the ones that suit this CV best. */
export function suggestThemes(doc) {
  if (Array.isArray(doc?.publications) && doc.publications.length) return ['academic', 'editorial', 'swiss'];
  const text = JSON.stringify(doc?.skills || []) + JSON.stringify(doc?.basics?.label || '');
  if (/engineer|developer|software|backend|frontend|devops|data|program/i.test(text)) return ['mono', 'swiss', 'accent'];
  return ['swiss', 'editorial', 'accent'];
}

/** Render the same CV in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes, paper, pages, ats, webfonts = true } = {}) {
  const ids = themes && themes.length ? themes : suggestThemes(doc);
  const list = ids.map(pickTheme);
  const s = settings(doc, { paper, pages, ats });
  const p = pickPaper(s.paper);
  const body = list
    .map((t) => `<figure class="preview">${sheet(doc, t, p, s)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, pages: s.pages, body, webfonts, title: `${buildModel(doc).name}: theme preview` });
}
