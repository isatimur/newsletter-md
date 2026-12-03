// Every piece of user text must reach the print page escaped. Two layers:
//   1. known attack strings in every field and theme;
//   2. a seeded property test with random hostile text (replay with the seed).
// The email has its own checks in email.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPrint, renderPreview } from '../skills/newsletter-md/scripts/lib/print.mjs';
import { THEME_IDS } from '../skills/newsletter-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</template><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '[x](javascript:alert(1)) [y](data:text/html,<script>alert(1)</script>)',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** The only <script> in a page is the pagination script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(svg|iframe|b)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<img src=x/i, `${label}: injected image`);
  assert.doesNotMatch(html, /<[^>]*href="javascript:/i, `${label}: javascript: URL in a tag`);
}

function docWith(x) {
  return {
    lang: 'en',
    masthead: { title: x, tagline: x, issue: x, date: x },
    callout: { title: x, body: x, button: { label: x, url: 'https://example.com' } },
    sections: [{ title: x, articles: [{ title: x, byline: x, body: `${x}\n\n- ${x}\n\n${x}`, image: { src: 'https://example.com/a.png', alt: x, caption: x }, link: { label: x, url: 'https://example.com/a' } }] }],
    events: [{ title: x, date: x, time: x, place: x, note: x, url: 'https://example.com/e' }],
    footer: { text: x, address: x, unsubscribe_url: 'https://example.com/u' },
    labels: { events: x, page: x, of: x },
  };
}

test('attack strings in every field and theme are escaped', () => {
  for (const attack of ATTACKS) {
    for (const theme of THEME_IDS) {
      assertSafe(renderPrint(docWith(attack), { theme }), `${theme}: ${attack}`);
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderPrint({ ...docWith('x'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('a hostile image source is refused, not rendered', () => {
  const d = docWith('x');
  d.sections[0].articles[0].image.src = 'javascript:alert(1)';
  const html = renderPrint(d);
  assert.doesNotMatch(html, /javascript:/);
  assertSafe(html, 'image');
});

test('preview escapes too', () => {
  const html = renderPreview(docWith(ATTACKS[0]));
  assert.equal((html.match(/<script\b/gi) || []).length, 0, 'the preview page itself holds no script');
  assert.doesNotMatch(html, /<iframe[^>]*onload/i);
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

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', '[a](', ')', '**', '_', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < 200; i++) {
    const doc = docWith('x');
    doc.masthead.title = text(10);
    doc.sections[0].title = text(8);
    doc.sections[0].articles[0].title = text(10);
    doc.sections[0].articles[0].body = text(40) || 'x';
    doc.events[0].title = text(8);
    doc.callout.body = text(20) || 'x';
    doc.footer.text = text(8);
    try {
      assertSafe(renderPrint(doc, { theme: THEME_IDS[i % THEME_IDS.length] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i})`;
      throw e;
    }
  }
});
