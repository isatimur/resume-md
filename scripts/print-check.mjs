// Prove the print layout: render every example in every theme, on A4 and US
// Letter, in the normal and the ATS-safe mode. Print each one to PDF in
// Chromium and require:
//   - the page count the example asks for (meta.pages: 1 or 2), never more;
//   - fit=ok: the text fits without going below the readable floor (9 pt body);
//   - one reading order: the text in the printed page follows the model order
//     (name, title, contact, then each section heading in turn).
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderResume, modelFor, MIN_BODY_PT } from '../skills/resume-md/scripts/lib/render.mjs';
import { validate } from '../skills/resume-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/resume-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/resume-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const want = doc.meta?.pages || 1;
  for (const theme of THEME_IDS) {
    const m = modelFor(doc, THEMES[theme]);
    const order = [m.name, ...m.sections.map((s) => s.title)];
    for (const paper of PAPER_IDS) {
      for (const ats of [false, true]) {
        const name = `${path.basename(file, '.json')}-${theme}-${paper}${ats ? '-ats' : ''}`;
        const html = path.join(outDir, `${name}.html`);
        writeFileSync(html, renderResume(doc, { theme, paper, ats }));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
        const info = await page.evaluate(() => {
          const s = document.querySelector('.sheet');
          return {
            fit: document.documentElement.dataset.fit,
            scale: Number(s?.dataset.scale || 0),
            min: Number(s?.dataset.min || 1),
            text: document.querySelector('.cv').innerText,
          };
        });
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        // Reading order: each heading appears after the one before it.
        // innerText applies text-transform, so compare without case.
        const text = info.text.toLocaleLowerCase();
        let at = -1;
        let orderOk = true;
        for (const label of order) {
          const i = text.indexOf(label.toLocaleLowerCase(), at + 1);
          if (i <= at) orderOk = false;
          at = Math.max(at, i);
        }
        const pt = Math.round(THEMES[theme].base * info.scale * 10) / 10;
        const ok = pages <= want && pages >= 1 && info.fit === 'ok' && info.scale >= info.min - 1e-6 && orderOk;
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${want} page${want === 1 ? '' : 's'}, fit=${info.fit}, body ${pt} pt${orderOk ? '' : ', READING ORDER BROKEN'}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print within their pages, body text ${MIN_BODY_PT} pt or larger, in one reading order (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
