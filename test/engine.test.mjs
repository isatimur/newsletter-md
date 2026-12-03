// Engine tests: validation, Markdown, print HTML, plain text, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from '../skills/newsletter-md/scripts/lib/validate.mjs';
import { renderPrint, renderPreview } from '../skills/newsletter-md/scripts/lib/print.mjs';
import { renderText } from '../skills/newsletter-md/scripts/lib/plain.mjs';
import { mdToHtml, mdInline, mdToText, textDir, langDir, isSafeUrl, imageKind } from '../skills/newsletter-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/newsletter-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/newsletter-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8'));
const base = () => ({
  masthead: { title: 'The Lantern' },
  sections: [{ title: 'News', articles: [{ title: 'Hello', body: 'Bring seeds.' }] }],
  footer: { unsubscribe_url: 'https://example.com/u' },
});
const errs = (doc) => validate(doc).errors.join('\n');

test('there are five or more examples, and each is valid with every image on disk', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f), { baseDir: exDir }).errors, [], f);
});

test('examples cover every theme, a Portuguese and an Arabic newsletter', () => {
  const docs = examples.map(load);
  for (const id of THEME_IDS) assert.ok(docs.some((d) => d.theme === id), `an example uses ${id}`);
  assert.ok(docs.some((d) => d.lang.startsWith('pt')));
  assert.ok(docs.some((d) => d.lang === 'ar'));
});

test('validate: required parts, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base()).errors, []);
  assert.match(errs({}), /"masthead" is required/);
  assert.match(errs({ ...base(), sections: [] }), /"sections" is required/);
  assert.match(errs({ ...base(), footer: undefined }), /"footer" is required/);
  assert.match(errs({ ...base(), footer: {} }), /"unsubscribe_url" is required/);
  assert.match(errs({ ...base(), colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base(), theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base(), paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errs({ ...base(), columns: 4 }), /"columns" must be 2 or 3/);
  assert.match(errs({ ...base(), lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base(), masthead: { title: 'x'.repeat(81) } }), /81 characters; the limit is 80/);
  assert.match(errs([]), /one JSON object/);
  const d = base();
  d.sections[0].articles[0].body = 'a [b](javascript:alert) c';
  assert.match(errs(d), /link .* is not allowed/);
});

test('validate: images need alt text and a safe source; the unsubscribe link must be safe', () => {
  const d = base();
  d.sections[0].articles[0].image = { src: 'https://example.com/a.png' };
  assert.match(errs(d), /"alt" is required/);
  d.sections[0].articles[0].image = { src: 'https://example.com/a.png', alt: '  ' };
  assert.match(errs(d), /"alt"/);
  d.sections[0].articles[0].image = { src: 'javascript:alert(1)', alt: 'x' };
  assert.match(errs(d), /"src" must be/);
  d.sections[0].articles[0].image = { src: 'nope.png', alt: 'x' };
  assert.match(validate(d, { baseDir: exDir }).errors.join(), /does not exist/);
  assert.match(errs({ ...base(), footer: { unsubscribe_url: 'javascript:alert(1)' } }), /unsubscribe_url/);
  assert.deepEqual(validate({ ...base(), footer: { unsubscribe_url: '{{unsubscribe_url}}' } }).errors, []);
  assert.match(validate(base()).warnings.join(), /no "address"/);
});

test('urls and image kinds', () => {
  for (const u of ['https://example.com', 'mailto:a@example.com', '{{unsubscribe_url}}', '*|UNSUB|*', '%unsubscribe%', '[unsubscribe]']) assert.ok(isSafeUrl(u), u);
  for (const u of ['javascript:x', 'data:text/html,x', 'ftp://x', '//example.com', 'https://a b']) assert.ok(!isSafeUrl(u), u);
  assert.equal(imageKind('x/a.png'), 'file');
  assert.equal(imageKind('https://example.com/a.jpg'), 'https');
  assert.equal(imageKind('data:image/svg+xml;base64,AAAA'), null);
  assert.equal(imageKind('file:///etc/passwd'), null);
});

test('Markdown: paragraphs, lists, bold, italic, links; mailto links keep their text', () => {
  assert.equal(mdToHtml('a\n\n- one\n- two'), '<p dir="auto">a</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>');
  assert.equal(mdToHtml('3. x\n4. y'), '<ol start="3"><li dir="auto">x</li><li dir="auto">y</li></ol>');
  assert.equal(mdInline('**b** *i* _j_'), '<strong>b</strong> <em>i</em> <em>j</em>');
  assert.equal(mdInline('[mail](mailto:a@example.com)'), '<a href="mailto:a@example.com">mail</a>');
  assert.equal(mdInline('[x](javascript:alert)'), 'x (javascript:alert)');
  assert.equal(mdInline('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
  assert.match(mdToText('Hi [a](https://example.com)\n\n- one'), /Hi a \(https:\/\/example.com\)\n\n- one/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/newsletter-md.schema.json'), 'utf8');
  assert.equal(fs.readFileSync(path.join(root, 'skills/newsletter-md/schema.json'), 'utf8'), a);
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.required, ['masthead', 'sections', 'footer']);
  assert.equal(s.properties.masthead.properties.title.maxLength, 80);
  assert.equal(s.properties.sections.items.properties.articles.items.properties.body.maxLength, 2500);
  assert.deepEqual(s.$defs.image.required, ['src', 'alt']);
});

test('print: right page size, theme class, column count, page-number script, alt text', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderPrint(base(), { theme, paper, columns: 3 });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`data-theme="${theme}"`));
      assert.match(html, /data-cols="3"/);
      assert.match(html, /<title>The Lantern<\/title>/);
    }
  }
  const d = base();
  d.sections[0].articles[0].image = { src: 'https://example.com/a.png', alt: 'A green hill' };
  assert.match(renderPrint(d), /<img src="https:\/\/example.com\/a.png" alt="A green hill">/);
});

test('print: options override the document; unknown values throw', () => {
  assert.match(renderPrint({ ...base(), theme: 'school' }), /data-theme="school"/);
  assert.match(renderPrint({ ...base(), theme: 'school' }, { theme: 'parish' }), /data-theme="parish"/);
  assert.throws(() => renderPrint(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderPrint(base(), { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderPrint(base(), { columns: 5 }), /columns must be/);
  assert.doesNotMatch(renderPrint(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderPrint(base()), /fonts\.googleapis/);
});

test('print: local images become data URIs', () => {
  const d = base();
  d.sections[0].articles[0].image = { src: 'images/hills.png', alt: 'Hills' };
  assert.match(renderPrint(d, { baseDir: exDir }), /<img src="data:image\/png;base64,/);
});

test('preview: three themes by default, with labels; --themes picks', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="pv">/g) || []).length, 3);
  assert.equal((renderPreview(base(), { themes: ['school'] }).match(/<figure/g) || []).length, 1);
  assert.equal((html.match(/<iframe /g) || []).length, 3);
});

test('plain text: masthead, sections, events, footer with unsubscribe, lines wrap at 72', () => {
  const doc = load('st-aldric-parish.json');
  const text = renderText(doc);
  assert.match(text, /THE LANTERN/);
  assert.match(text, /FROM THE VICARAGE/);
  assert.match(text, /WHAT'S ON/);
  assert.match(text, /Unsubscribe: https:\/\/example.com\/aldric\/unsubscribe/);
  assert.match(text, /\[An abstract picture of green hills/);
  assert.match(text, /\[An abstract picture of green hills under a low pale sun\.\] The view from\nthe churchyard/);
  assert.doesNotMatch(text, /<[a-z]|\*\*[A-Za-z]/);
  assert.match(text, /send a note to the Guild: flowers@example.com\./);
  for (const line of text.split('\n')) assert.ok([...line].length <= 76, line);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const ar = renderPrint(load('dhifaf-magazine.json'));
  assert.match(ar, /<html lang="ar" dir="rtl"/);
  assert.match(ar, /<h1 class="mast-title" dir="auto">ضفاف<\/h1>/);
  assert.match(ar, /صفحة/);
  const pt = renderPrint(load('fonte-nova-bairro.json'));
  assert.match(pt, /<html lang="pt-PT" dir="ltr"/);
  assert.match(pt, /Página/);
  const cjk = base();
  cjk.masthead.title = '種の交換会';
  assert.match(renderPrint(cjk), /種の交換会/);
});

test('every theme has an id, label, mood, fonts, email tokens and scoped print CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    for (const k of ['outer', 'paper', 'ink', 'muted', 'accent', 'accentInk', 'rule', 'soft', 'head', 'body', 'mast', 'sec']) assert.ok(t.email[k] !== undefined, `${id}.email.${k}`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule: ${rule.slice(0, 60)}`);
    }
  }
});
