// Email tests: tables, inline styles only, 600 px, no forbidden tags or attributes,
// bulletproof buttons, escaped text, safe links.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderEmail } from '../skills/newsletter-md/scripts/lib/email.mjs';
import { THEME_IDS } from '../skills/newsletter-md/scripts/themes/index.mjs';

const exDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'examples');
const docs = fs.readdirSync(exDir).filter((f) => f.endsWith('.json')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8'))]);

const FORBIDDEN_TAGS = ['script', 'style', 'link', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'select', 'textarea', 'svg', 'video', 'audio', 'canvas', 'base', 'template', 'noscript', 'img-map'];

/** Every tag in the HTML with its attribute names. */
function tags(html) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>/gi)].map((m) => ({
    name: m[1].toLowerCase(),
    attrs: [...m[2].matchAll(/\s+([^\s=>]+)(?:="([^"]*)")?/g)].map((a) => [a[1].toLowerCase(), a[2]]),
    raw: m[0],
  }));
}

function check(html, label) {
  const list = tags(html);
  for (const t of list) {
    assert.ok(!FORBIDDEN_TAGS.includes(t.name), `${label}: forbidden <${t.name}>`);
    for (const [name, value] of t.attrs) {
      assert.ok(!name.startsWith('on'), `${label}: event attribute ${name}`);
      assert.ok(!['class', 'id', 'srcset', 'background', 'ping', 'formaction'].includes(name), `${label}: attribute ${name} is not inline-only`);
      if (name === 'style') {
        assert.doesNotMatch(value, /url\(|expression|@import|javascript:|position\s*:|behavior/i, `${label}: risky style ${value.slice(0, 60)}`);
      }
      if (name === 'href') assert.match(value, /^(https?:\/\/|mailto:|\{\{|\*\||%|\[)/i, `${label}: href ${value}`);
      if (name === 'src') assert.match(value, /^(https:\/\/|http:\/\/|data:image\/)/i, `${label}: src ${value.slice(0, 40)}`);
    }
    if (t.name === 'meta') {
      const n = t.attrs.find((a) => a[0] === 'name')?.[1];
      assert.ok(t.attrs.some((a) => a[0] === 'charset') || ['viewport', 'color-scheme', 'supported-color-schemes'].includes(n), `${label}: meta ${t.raw}`);
    }
  }
  assert.doesNotMatch(html, /<style|@import|<link|<script/i, `${label}: no style block, no script`);
  return list;
}

test('every example in every theme passes the forbidden-tag and inline-only checks', () => {
  for (const [f, doc] of docs) {
    for (const theme of THEME_IDS) {
      const html = renderEmail(doc, { theme, baseDir: exDir });
      const list = check(html, `${f}/${theme}`);
      assert.ok(list.filter((t) => t.name === 'table').length >= 3, 'tables carry the layout');
      for (const t of list.filter((x) => ['td', 'div', 'span', 'a'].includes(x.name))) {
        const bare = t.attrs.every((a) => a[0] === 'dir'); // a text wrapper that only sets direction
        assert.ok(t.attrs.some((a) => a[0] === 'style') || t.name === 'td' || (t.name === 'div' && bare),`${f}/${theme}: ${t.raw.slice(0, 70)} has no inline style`);
      }
      for (const t of list.filter((x) => x.name === 'img')) assert.ok(t.attrs.some((a) => a[0] === 'alt' && a[1]), `${f}/${theme}: img needs alt`);
    }
  }
});

test('the layout is 600 px at most and the document sets language and direction', () => {
  for (const [f, doc] of docs) {
    const html = renderEmail(doc, { baseDir: exDir });
    assert.match(html, /width="600"[^>]*max-width:600px/);
    assert.doesNotMatch(html, /width="(?!100%|600|544|132|\d{1,3}")\d+"/);
    assert.match(html, new RegExp(`<html lang="${doc.lang}" dir="${doc.lang === 'ar' ? 'rtl' : 'ltr'}"`));
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<meta name="color-scheme" content="light dark">/);
  }
});

test('colours are set on cells, and no pure black or white is used for text or paper (dark-mode friendly)', () => {
  for (const [, doc] of docs) for (const theme of THEME_IDS) {
    const html = renderEmail(doc, { theme, baseDir: exDir });
    assert.doesNotMatch(html, /color:#000(000)?[;"]/i);
    assert.doesNotMatch(html, /background-color:#fff(fff)?[;"]/i);
    assert.match(html, /bgcolor="#/);
  }
});

test('buttons are bulletproof: a table cell with a background colour and a styled link', () => {
  const html = renderEmail(docs.find(([f]) => f.startsWith('st-aldric'))[1], { baseDir: exDir });
  const m = html.match(/<td align="center" bgcolor="(#[0-9a-f]{6})" style="background-color:\1;border-radius:\d+px;mso-padding-alt:[^"]+"><a href="https:[^"]+" style="[^"]*display:inline-block;padding:12px 24px[^"]*">/i);
  assert.ok(m, 'bulletproof button markup');
  assert.doesNotMatch(html, /<button|<input/i);
});

test('local images: data URIs for preview, or a base URL for sending', () => {
  const doc = docs.find(([f]) => f.startsWith('meadowbank'))[1];
  const warnings = [];
  assert.match(renderEmail(doc, { baseDir: exDir, warn: (m) => warnings.push(m) }), /src="data:image\/png;base64,/);
  assert.match(warnings.join(), /data: URIs/);
  const sent = renderEmail(doc, { baseDir: exDir, imageBase: 'https://example.com/news' });
  assert.match(sent, /src="https:\/\/example\.com\/news\/images\/tiles\.png"/);
  assert.doesNotMatch(sent, /data:image/);
});

test('the unsubscribe link and the web link are in the footer', () => {
  const doc = docs.find(([f]) => f.startsWith('st-aldric'))[1];
  const html = renderEmail(doc);
  assert.match(html, /<a href="https:\/\/example\.com\/aldric\/unsubscribe"[^>]*>Unsubscribe<\/a>/);
  assert.match(html, /<a href="https:\/\/example\.com\/aldric\/lantern-14"[^>]*>View in your browser<\/a>/);
  const merge = renderEmail(docs.find(([f]) => f.startsWith('tideline'))[1]);
  assert.match(merge, /<a href="\{\{unsubscribe_url\}\}"/);
});

test('hostile text is escaped in every field', () => {
  const X = '<script>alert(1)</script><img src=x onerror=alert(1)>"\'';
  const doc = {
    preheader: X,
    masthead: { title: X, tagline: X, issue: X, date: X },
    callout: { title: X, body: X, button: { label: X, url: 'https://example.com/?a="b"&c=<d>' } },
    sections: [{ title: X, articles: [{ title: X, byline: X, body: `${X}\n\n- ${X}\n\n[${X}](javascript:alert(1)) [ok](https://example.com/x"onmouseover="y)`, image: { src: 'https://example.com/a.png?x="><script>', alt: X, caption: X }, link: { label: X, url: 'https://example.com' } }] }],
    events: [{ title: X, date: X, time: X, place: X, note: X, url: 'https://example.com/e' }],
    footer: { text: X, address: X, unsubscribe_url: 'https://example.com/u', web_url: 'https://example.com/w' },
    labels: { events: X, unsubscribe: X, viewInBrowser: X },
  };
  for (const theme of THEME_IDS) {
    const html = renderEmail(doc, { theme });
    check(html, `hostile/${theme}`);
    assert.doesNotMatch(html, /<img src=x/i);
  }
});
