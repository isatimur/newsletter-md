// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/newsletter-md/scripts/newsletter-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'newsletter-md.mjs');
const ENGINE = path.join(root, 'skills', 'newsletter-md', 'scripts', 'newsletter-md.mjs');
const example = path.join(root, 'examples', 'st-aldric-parish.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'newsletter-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = () => ({ masthead: { title: 'T' }, sections: [{ title: 'S', articles: [{ title: 'A', body: 'B' }] }], footer: { unsubscribe_url: '{{unsubscribe_url}}' } });

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /never sends email/);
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
  const bad = write('bad.json', { masthead: {}, sections: [], theme: 'neon', extra: 1 });
  const r = run(['validate', bad]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /5 problems/);
  assert.match(r.stderr, /unsubscribe|footer/);
  assert.match(run(['validate', write('broken.json', '{ "masthead": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small()))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render print: writes one HTML file; theme, paper and columns apply', () => {
  const out = path.join(tmp, 'out', 'news.html');
  const r = run(['render', example, '--theme', 'literary', '--paper', 'letter', '--columns', '3', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /print, theme literary, US Letter, 3 columns/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /data-theme="literary"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /data-cols="3"/);
});

test('render --format all writes the print, email and text files into --out-dir', () => {
  const dir = path.join(tmp, 'all');
  const r = run(['render', example, '--format', 'all', '--out-dir', dir, '--image-base', 'https://example.com/news/']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['st-aldric-parish.email.html', 'st-aldric-parish.html', 'st-aldric-parish.txt']);
  assert.match(fs.readFileSync(path.join(dir, 'st-aldric-parish.email.html'), 'utf8'), /https:\/\/example\.com\/news\/images\/hills\.png/);
  assert.match(fs.readFileSync(path.join(dir, 'st-aldric-parish.txt'), 'utf8'), /THE LANTERN/);
  assert.doesNotMatch(r.stderr, /data: URI/);
});

test('render email warns about local images and still writes the file', () => {
  const out = path.join(tmp, 'e.html');
  const r = run(['render', example, '--format', 'email', '--out', out]);
  assert.equal(r.status, 0);
  assert.equal((r.stderr.match(/data: URIs/g) || []).length, 1, 'the warning appears once');
  assert.ok(fs.existsSync(out));
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', small());
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.equal(run(['render', input, '--format', 'text']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.txt')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview writes three themes by default', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 theme previews/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a6']).status, 2);
  assert.equal(run(['render', example, '--columns', '4']).status, 2);
  assert.equal(run(['render', example, '--format', 'pdf']).status, 2);
  assert.equal(run(['render', example, '--format', 'all', '--out', 'x.html']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
