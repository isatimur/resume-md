// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/examples/<example>-ats.html      every example, ATS-safe, in its own theme
//   site/examples/<example>.txt / .md     the plain-text and Markdown exports
//   site/shots/<theme>.jpg                 page one of the example that uses that theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderResume } from '../skills/resume-md/scripts/lib/render.mjs';
import { renderText, renderMarkdown } from '../skills/resume-md/scripts/lib/export.mjs';
import { validate } from '../skills/resume-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/resume-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/resume-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const own = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderResume(doc, { theme }));
    pages.push({ out, name, theme });
  }
  const theme = doc.meta?.theme || THEME_IDS[0];
  if (!own[theme]) own[theme] = name;
  const ats = path.join(exDir, `${name}-ats.html`);
  writeFileSync(ats, renderResume(doc, { ats: true }));
  pages.push({ out: ats, name, theme: 'ats' });
  writeFileSync(path.join(exDir, `${name}.txt`), renderText(doc));
  writeFileSync(path.join(exDir, `${name}.md`), renderMarkdown(doc));
}
console.log(`rendered ${pages.length} pages and ${examples.length * 2} exports into site/examples/`);

// The hero shows the real plain-text export of the hero CV, between two markers.
const HERO_TXT = 'backend-engineer';
const indexFile = path.join(site, 'index.html');
const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const heroTxt = readFileSync(path.join(exDir, `${HERO_TXT}.txt`), 'utf8').split('\n').slice(0, 24).join('\n');
const index = readFileSync(indexFile, 'utf8');
if (!index.includes('<!-- txt:start -->')) throw new Error('site/index.html: the <!-- txt:start --> marker is missing');
writeFileSync(indexFile, index.replace(/<!-- txt:start -->[\s\S]*?<!-- txt:end -->/, `<!-- txt:start -->${escHtml(heroTxt)}<!-- txt:end -->`));
console.log(`put examples/${HERO_TXT}.txt into the hero`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
  // Each theme is shown on the example made for it; a theme no example uses shows the first example.
  const shots = THEME_IDS.map((theme) => pages.find((p) => p.theme === theme && p.name === (own[theme] || path.basename(examples[0], '.json'))));
  shots.push({ ...pages.find((p) => p.theme === 'ats' && p.name === own.academic), theme: 'ats' });
  for (const p of shots) {
    await openCard(page, p.out);
    // Screen view: no shadow, page one only.
    await page.addStyleTag({ content: 'body{padding:0!important;background:#fff!important}.sheet{box-shadow:none!important}' });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
    const box = await page.evaluate(() => {
      const s = document.querySelector('.sheet').getBoundingClientRect();
      const h = document.querySelector('.probe').getBoundingClientRect().height;
      const pad = parseFloat(getComputedStyle(document.querySelector('.sheet')).paddingTop) + parseFloat(getComputedStyle(document.querySelector('.sheet')).paddingBottom);
      return { x: s.x, y: s.y, width: s.width, height: Math.min(s.height, h + pad) };
    });
    const target = path.join(shotDir, `${p.theme}.jpg`);
    await page.screenshot({ path: target, type: 'jpeg', quality: 84, clip: box });
    console.log(`shot site/shots/${p.theme}.jpg (${p.name})`);
  }
  await browser.close();
}
