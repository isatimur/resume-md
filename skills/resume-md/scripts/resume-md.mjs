#!/usr/bin/env node
// resume-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderResume, renderPreview, suggestThemes, settings } from './lib/render.mjs';
import { renderText, renderMarkdown } from './lib/export.mjs';
import { PAPERS, PAPER_IDS, PAGE_COUNTS } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const FORMATS = ['html', 'txt', 'md'];

const HELP = `resume-md ${VERSION}: a JSON Resume file to a print-ready CV

Usage:
  resume-md validate <resume.json>
  resume-md render   <resume.json> [--theme <id>] [--paper a4|letter] [--pages 1|2]
                                   [--ats] [--format html|txt|md] [--out cv.html]
  resume-md preview  <resume.json> [--themes a,b,c|all] [--paper a4|letter] [--out previews.html]
  resume-md pdf      <cv.html> [--out cv.pdf]      (needs Playwright)
  resume-md themes   [--json]
  resume-md help | --version

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default a4)
Pages:  1 or 2 (default 1). The type shrinks to fit, never below 9 pt.
--ats   One column, one reading order: the safest layout for hiring software.
--format txt|md   Plain text or Markdown, in the same order as the page.
--no-webfonts     Do not link Google Fonts; use local fonts only.

Settings in the file's "meta" object (theme, paper, pages, ats, lang) apply
when no flag is given.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'ats']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the resume JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: resume.json -> resume.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.map(String).includes(String(value))) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const pages = option(args.pages, PAGE_COUNTS, 'pages');
      const format = option(args.format, FORMATS, 'format') || 'html';
      const doc = checked(file);
      const s = settings(doc, { theme, paper, pages: pages && Number(pages), ats: args.ats ? true : undefined });
      const out = typeof args.out === 'string' ? args.out : nextTo(file, `${s.ats && format === 'html' ? '-ats' : ''}.${format}`);
      if (format === 'txt') write(out, renderText(doc, { theme: s.theme }));
      else if (format === 'md') write(out, renderMarkdown(doc, { theme: s.theme }));
      else write(out, renderResume(doc, { ...s, webfonts }));
      const what = format === 'html' ? `theme ${s.theme}${s.ats ? ' (ATS-safe)' : ''}, paper ${PAPERS[s.paper].label}, ${s.pages} page${s.pages > 1 ? 's' : ''} at most` : format === 'txt' ? 'plain text' : 'Markdown';
      process.stdout.write(`wrote ${out}: ${what}\n`);
      return;
    }
    case 'preview': {
      let themes;
      if (args.themes === 'all') themes = THEME_IDS;
      else if (typeof args.themes === 'string') themes = args.themes.split(',').map((s) => s.trim()).filter(Boolean);
      else if (args.themes !== undefined) throw new UsageError(`--themes needs a list, such as swiss,mono,accent, or "all"`);
      for (const t of themes || []) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const doc = checked(file);
      themes = themes || suggestThemes(doc);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, webfonts, ats: args.ats ? true : undefined }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages, fit, scale } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}${scale ? `, type at ${Math.round(scale * 100)}%` : ''}\n`);
      if (fit === 'overflow') {
        process.stderr.write('warning: the text does not fit its pages at a readable size. Cut text, or allow two pages (--pages 2).\n');
      }
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
