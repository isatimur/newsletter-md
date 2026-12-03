// The plain-text part of the email: the same news, no markup, wrapped at 72 columns.
// Send it as the text/plain alternative next to the HTML.

import { mdToText, wrap, clean, isSafeUrl, charCount } from './text.mjs';
import { labelsFor } from './labels.mjs';

const W = 72;

const rule = (ch, n = W) => ch.repeat(n);
const center = (s) => (charCount(s) >= W ? s : ' '.repeat(Math.floor((W - charCount(s)) / 2)) + s);

/** Render the plain-text email. */
export function renderText(doc) {
  const L = labelsFor(doc);
  const m = doc.masthead;
  const out = [];
  const meta = [m.issue, m.date].filter(Boolean).map(clean).join(' · ');
  out.push(rule('='), center(clean(m.title).toUpperCase()));
  if (m.tagline) out.push(center(clean(m.tagline)));
  if (meta) out.push(center(meta));
  out.push(rule('='), '');
  if (doc.footer.web_url && isSafeUrl(doc.footer.web_url)) out.push(`${L.viewInBrowser}: ${doc.footer.web_url.trim()}`, '');

  const callout = () => {
    const c = doc.callout;
    out.push(rule('*'));
    if (c.title) out.push(wrap(clean(c.title).toUpperCase(), W));
    out.push(mdToText(c.body, W));
    if (c.button && isSafeUrl(c.button.url)) out.push('', `${clean(c.button.label)}: ${c.button.url.trim()}`);
    out.push(rule('*'), '');
  };
  if (doc.callout && doc.callout.placement !== 'end') callout();

  doc.sections.forEach((s) => {
    out.push(clean(s.title).toUpperCase(), rule('-', Math.min(W, Math.max(8, charCount(s.title)))), '');
    s.articles.forEach((a) => {
      out.push(wrap(clean(a.title), W));
      if (a.byline) out.push(clean(a.byline));
      out.push('');
      if (a.image) out.push(wrap(`[${clean(a.image.alt)}]${a.image.caption ? ` ${clean(a.image.caption)}` : ''}`, W), '');
      out.push(mdToText(a.body, W), '');
      if (a.link && isSafeUrl(a.link.url)) out.push(`${clean(a.link.label)}: ${a.link.url.trim()}`, '');
      out.push('');
    });
  });

  if (doc.events?.length) {
    out.push(clean(L.events).toUpperCase(), rule('-', Math.min(W, Math.max(8, charCount(L.events)))), '');
    doc.events.forEach((e) => {
      out.push(`* ${clean(e.date)}${e.time ? `, ${clean(e.time)}` : ''}: ${clean(e.title)}`);
      if (e.place) out.push(`  ${clean(e.place)}`);
      if (e.note) out.push(wrap(clean(e.note), W, '  '));
      if (e.url && isSafeUrl(e.url)) out.push(`  ${e.url.trim()}`);
      out.push('');
    });
  }
  if (doc.callout && doc.callout.placement === 'end') callout();

  out.push(rule('-'));
  const f = doc.footer;
  if (f.text) out.push(wrap(clean(f.text), W));
  if (f.address) out.push(wrap(clean(f.address), W));
  out.push(`${L.unsubscribe}: ${f.unsubscribe_url.trim()}`);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
