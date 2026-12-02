// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/resume-md/scripts/resume-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'resume-md.mjs');
const ENGINE = path.join(root, 'skills', 'resume-md', 'scripts', 'resume-md.mjs');
const example = path.join(root, 'examples', 'backend-engineer.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { basics: { name: '' }, work: [{ startDate: 'last year' }], meta: { theme: 'neon' } })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /write the date as 2021/);
  const broken = run(['validate', write('broken.json', '{ "basics": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"basics":{"name":"N"}}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme, paper, pages and ATS flags apply', () => {
  const out = path.join(tmp, 'out', 'cv.html');
  const r = run(['render', example, '--theme', 'academic', '--paper', 'a4', '--pages', '2', '--ats', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme academic \(ATS-safe\), paper A4, 2 pages at most/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-academic ats"/);
  assert.match(html, /data-pages="2"/);
  assert.match(html, /@page\{size:210mm 297mm/);
});

test('render reads meta from the file when no flag is given', () => {
  const out = path.join(tmp, 'meta.html');
  const r = run(['render', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme mono, paper US Letter, 1 page at most/);
});

test('render --format txt and md write the exports', () => {
  const txt = path.join(tmp, 'cv.txt');
  assert.equal(run(['render', example, '--format', 'txt', '--out', txt]).status, 0);
  const text = fs.readFileSync(txt, 'utf8');
  assert.match(text, /^Ingrid Solberg$/m);
  assert.match(text, /^EXPERIENCE$/m);
  assert.doesNotMatch(text, /<[a-z]/);
  const md = path.join(tmp, 'cv.md');
  assert.equal(run(['render', example, '--format', 'md', '--out', md]).status, 0);
  assert.match(fs.readFileSync(md, 'utf8'), /^# Ingrid Solberg$/m);
});

test('render defaults the output next to the input file and keeps the input', () => {
  const input = write('me.json', { basics: { name: 'N' } });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'me.html')));
  assert.equal(run(['render', input, '--ats']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'me-ats.html')));
  assert.equal(run(['render', input, '--format', 'txt']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'me.txt')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes, or three suggestions', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'swiss,mono', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  const s = run(['preview', example, '--out', out]);
  assert.match(s.stdout, /3 theme previews \(mono, swiss, accent\)/);
  assert.equal(run(['preview', example, '--themes', 'all', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 5);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--pages', '3']).status, 2);
  assert.equal(run(['render', example, '--format', 'docx']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
