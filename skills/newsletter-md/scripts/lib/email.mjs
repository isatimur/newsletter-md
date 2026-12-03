// Render a newsletter document to email HTML that survives Gmail, Outlook and Apple Mail.
//
// The rules, each one tested in test/email.test.mjs:
//   - Layout is tables. Width is 600 px at most.
//   - Every style sits in a style="" attribute. No <style>, <link>, <script>, <form>, <svg>, <video>.
//   - Fonts are web-safe stacks. Buttons are a table cell with a background colour and a link inside.
//   - Colours are set on every cell, never inherited, and avoid pure black and white, so mail
//     apps that invert colours in dark mode keep the text readable.
// The engine writes a file. It never sends mail.

import { esc, langDir, mdBlocks, mdBlockToHtml, mdInline, isSafeUrl } from './text.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { labelsFor } from './labels.mjs';
import { resolveSrc } from './images.mjs';

const WIDTH = 600;
const PAD = 28;

function pickTheme(id) {
  const t = THEMES[id];
  if (!t) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return t;
}

const safe = (u) => isSafeUrl(u);
const href = (u) => esc(String(u).trim());

/** Render the email. Options: theme, baseDir, imageBase, warn. */
export function renderEmail(doc, { theme, baseDir, imageBase, warn = () => {} } = {}) {
  const th = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const T = th.email;
  const L = labelsFor(doc);
  const lang = doc.lang || 'en';
  const dir = langDir(lang);
  const start = dir === 'rtl' ? 'right' : 'left';
  const end = dir === 'rtl' ? 'left' : 'right';
  const m = doc.masthead;
  const band = T.band || T.accent;
  const bandInk = T.bandInk || '#fcfcfb';
  const sun = T.sun || T.accent;
  const paper = T.paper === '#ffffff' ? '#fcfcfb' : T.paper;
  const F = (family, size, weight = 'normal', extra = '') => `font-family:${family};font-size:${size}px;font-weight:${weight};${extra}`;
  const innerW = WIDTH - 2 * PAD;
  const imgOpts = { baseDir, imageBase, forEmail: true, warn };

  // Markdown styles: every tag carries its style inline.
  const md = {
    p: `margin:0 0 12px;`,
    ul: `margin:0 0 12px;padding:0;padding-${start}:22px;`,
    ol: `margin:0 0 12px;padding:0;padding-${start}:24px;`,
    li: `margin:0 0 5px;`,
    a: `color:${T.accent};text-decoration:underline;`,
  };
  const body = (text, color = T.ink, size = 16) =>
    `<div style="${F(T.body, size, 'normal', `line-height:1.55;color:${color};text-align:${start};`)}">${mdBlocks(text).map((b) => mdBlockToHtml(b, md)).join('')}</div>`;

  const table = (inner, attrs = '', style = '') =>
    `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"${attrs} style="border-collapse:collapse;${style}">${inner}</table>`;
  const row = (tdStyle, inner, tdAttrs = '') => `<tr><td${tdAttrs} style="${tdStyle}">${inner}</td></tr>`;

  const button = (label, url, { bg = T.accent, ink = T.accentInk } = {}) =>
    !safe(url)
      ? ''
      : `<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:4px 0 0"><tr><td align="center" bgcolor="${bg}" style="background-color:${bg};border-radius:${T.btn}px;mso-padding-alt:12px 24px"><a href="${href(url)}" style="${F(T.head, 15, 'bold', `display:inline-block;padding:12px 24px;line-height:20px;color:${ink};text-decoration:none;border-radius:${T.btn}px;`)}">${esc(label)}</a></td></tr></table>`;

  const rows = [];

  // View in browser line.
  if (doc.footer.web_url && safe(doc.footer.web_url)) {
    rows.push(row(`padding:0 ${PAD}px 10px;text-align:center;${F(T.body, 12, 'normal', `color:${T.muted};`)}`, `<a href="${href(doc.footer.web_url)}" style="color:${T.muted};text-decoration:underline;">${esc(L.viewInBrowser)}</a>`));
  }

  // Masthead.
  const meta = [m.issue, m.date].filter(Boolean).map(esc).join('  ·  ');
  const caps = (px) => (T.caps ? `letter-spacing:${px}px;text-transform:uppercase;` : '');
  if (T.mast === 'band') {
    rows.push(row(`background-color:${band};padding:30px ${PAD}px 26px;text-align:${start};`,
      `${meta ? `<div style="${F("'Courier New',Courier,monospace", 12, 'normal', `${caps(2)}color:${T.bandAccent};margin:0 0 12px;`)}">${meta}</div>` : ''}<div dir="auto" style="${F(T.head, 34, 'bold', `${caps(1)}line-height:1.05;color:${bandInk};`)}">${esc(m.title)}</div>${m.tagline ? `<div dir="auto" style="${F(T.body, 15, 'normal', `line-height:1.45;color:#c3d3dd;margin:10px 0 0;`)}">${esc(m.tagline)}</div>` : ''}`, ` bgcolor="${band}"`));
    rows.push(`<tr><td height="5" bgcolor="${T.bandAccent}" style="background-color:${T.bandAccent};font-size:0;line-height:0;height:5px;">&nbsp;</td></tr>`);
  } else if (T.mast === 'block') {
    rows.push(row(`background-color:${band};padding:30px ${PAD}px 26px;text-align:${start};`,
      `${meta ? `<div style="${F(T.head, 13, 'bold', `color:${bandInk};margin:0 0 10px;`)}"><span style="background-color:${sun};color:#1d1d1b;padding:3px 12px;border-radius:99px;">${meta}</span></div>` : ''}<div dir="auto" style="${F(T.head, 40, 'bold', `line-height:1.02;color:${bandInk};`)}">${esc(m.title)}</div>${m.tagline ? `<div dir="auto" style="${F(T.body, 15, 'normal', `line-height:1.45;color:${bandInk};margin:10px 0 0;`)}">${esc(m.tagline)}</div>` : ''}`, ` bgcolor="${band}"`));
    rows.push(`<tr><td height="6" bgcolor="${sun}" style="background-color:${sun};font-size:0;line-height:0;height:6px;">&nbsp;</td></tr>`);
  } else {
    const italic = T.italicHead ? 'font-style:italic;' : '';
    rows.push(row(`background-color:${paper};padding:30px ${PAD}px 20px;text-align:center;border-top:5px solid ${T.accent};`,
      `${meta ? `<div style="${F(T.head, 12, 'bold', `${caps(2.5)}color:${T.muted};margin:0 0 12px;`)}">${meta}</div>` : ''}<div dir="auto" style="${F(T.head, T.italicHead ? 46 : 36, T.italicHead ? 'normal' : 'bold', `${italic}${T.italicHead ? '' : caps(1)}line-height:1.05;color:${T.accent};`)}">${esc(m.title)}</div>${m.tagline ? `<div dir="auto" style="${F(T.body, 15, 'normal', `font-style:italic;line-height:1.45;color:${T.muted};margin:10px 0 0;`)}">${esc(m.tagline)}</div>` : ''}`, ` bgcolor="${paper}" align="center"`));
    rows.push(`<tr><td style="background-color:${paper};padding:0 ${PAD}px;"><table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr><td height="3" style="border-top:1px solid ${T.accent};border-bottom:1px solid ${T.accent};font-size:0;line-height:0;height:3px;">&nbsp;</td></tr></table></td></tr>`);
  }

  const spacer = (h) => `<tr><td height="${h}" style="font-size:0;line-height:0;height:${h}px;">&nbsp;</td></tr>`;

  // Section heading in the theme's style.
  const heading = (text, i) => {
    const pop = T.pop ? T.pop[i % T.pop.length] : T.accent;
    let inner;
    if (T.sec === 'pill') inner = `<span style="${F(T.head, 18, 'bold', `background-color:${pop};color:#fcfcfb;padding:6px 18px;border-radius:99px;display:inline-block;`)}">${esc(text)}</span>`;
    else if (T.sec === 'num') inner = `<div style="${F(T.head, 17, 'bold', `${caps(1.5)}color:${T.ink};border-top:3px solid ${T.ink};padding:10px 0 0;`)}"><span style="font-family:'Courier New',Courier,monospace;font-size:12px;color:${T.accent};">${String(i + 1).padStart(2, '0')}</span>&nbsp; ${esc(text)}</div>`;
    else if (T.sec === 'bar') inner = `<div style="${F(T.head, 24, 'bold', `color:${T.accent};border-bottom:4px solid ${sun};padding:0 0 6px;display:inline-block;`)}">${esc(text)}</div>`;
    else if (T.sec === 'italic') inner = `<div style="${F(T.head, 12, 'bold', `${caps(3)}color:${T.muted};margin:0 0 6px;`)}">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i] || i + 1}</div><div style="${F(T.head, 28, 'normal', `font-style:italic;line-height:1.1;color:${T.accent};`)}">${esc(text)}</div>`;
    else inner = `<div style="${F(T.head, 15, 'bold', `${caps(3)}color:${T.accent};text-align:center;border-top:1px solid ${T.accent};border-bottom:1px solid ${T.accent};padding:8px 0;`)}">${esc(text)}</div>`;
    return row(`background-color:${paper};padding:26px ${PAD}px 12px;text-align:${T.sec === 'rules' ? 'center' : start};`, `<div dir="auto">${inner}</div>`, ` bgcolor="${paper}"`);
  };

  const callout = () => {
    const c = doc.callout;
    const edge = `border-${start}:5px solid ${T.accent};`;
    const inner = `${c.title ? `<div dir="auto" style="${F(T.head, 19, 'bold', `color:${T.ink};margin:0 0 8px;`)}">${esc(c.title)}</div>` : ''}${body(c.body, T.ink, 15)}${c.button ? button(c.button.label, c.button.url) : ''}`;
    return row(`background-color:${paper};padding:18px ${PAD}px 8px;`,
      table(row(`background-color:${T.soft};${edge}padding:18px 20px;border-radius:${T.radius}px;text-align:${start};`, inner, ` bgcolor="${T.soft}"`)), ` bgcolor="${paper}"`);
  };

  if (doc.callout && doc.callout.placement !== 'end') rows.push(callout());

  doc.sections.forEach((s, si) => {
    rows.push(heading(s.title, si));
    s.articles.forEach((a) => {
      let inner = '';
      if (a.image) {
        const src = resolveSrc(a.image.src, imgOpts);
        if (src) {
          inner += `<img src="${esc(src)}" alt="${esc(a.image.alt)}" width="${innerW}" style="display:block;width:100%;max-width:${innerW}px;height:auto;border:0;outline:none;border-radius:${T.radius}px;margin:0 0 ${a.image.caption ? 6 : 14}px;">`;
          if (a.image.caption) inner += `<div dir="auto" style="${F(T.body, 12, 'normal', `line-height:1.4;color:${T.muted};margin:0 0 14px;text-align:${start};`)}">${esc(a.image.caption)}</div>`;
        } else inner += `<div dir="auto" style="${F(T.body, 13, 'normal', `color:${T.muted};margin:0 0 12px;`)}">${esc(a.image.alt)}</div>`;
      }
      inner += `<div dir="auto" style="${F(T.head, 22, 'bold', `${T.italicHead ? '' : ''}line-height:1.2;color:${T.ink};margin:0 0 6px;text-align:${start};`)}">${esc(a.title)}</div>`;
      if (a.byline) inner += `<div dir="auto" style="${F(T.body, 13, 'normal', `${caps(T.caps ? 1 : 0)}color:${T.muted};margin:0 0 12px;text-align:${start};`)}">${esc(a.byline)}</div>`;
      inner += body(a.body);
      if (a.link) inner += button(a.link.label, a.link.url);
      rows.push(row(`background-color:${paper};padding:6px ${PAD}px 20px;text-align:${start};`, inner, ` bgcolor="${paper}"`));
    });
  });

  // Events.
  if (doc.events?.length) {
    rows.push(heading(L.events, doc.sections.length));
    const items = doc.events
      .map((e, i) => {
        const title = e.url && safe(e.url) ? `<a href="${href(e.url)}" style="color:${T.ink};text-decoration:underline;">${esc(e.title)}</a>` : esc(e.title);
        const border = i === 0 ? '' : `border-top:1px solid ${T.rule};`;
        return `<tr><td width="132" valign="top" style="${border}padding:12px 12px 12px 0;${F(T.head, 14, 'bold', `color:${T.accent};text-align:${start};`)}"><div dir="auto">${esc(e.date)}</div>${e.time ? `<div dir="auto" style="${F(T.body, 13, 'normal', `color:${T.muted};margin:2px 0 0;`)}">${esc(e.time)}</div>` : ''}</td><td valign="top" style="${border}padding:12px 0;text-align:${start};"><div dir="auto" style="${F(T.head, 16, 'bold', `color:${T.ink};line-height:1.3;`)}">${title}</div>${e.place ? `<div dir="auto" style="${F(T.body, 14, 'normal', `color:${T.muted};margin:2px 0 0;`)}">${esc(e.place)}</div>` : ''}${e.note ? `<div dir="auto" style="${F(T.body, 14, 'normal', `color:${T.ink};line-height:1.45;margin:4px 0 0;`)}">${esc(e.note)}</div>` : ''}</td></tr>`;
      })
      .join('');
    rows.push(row(`background-color:${paper};padding:0 ${PAD}px 20px;`, `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">${items}</table>`, ` bgcolor="${paper}"`));
  }

  if (doc.callout && doc.callout.placement === 'end') rows.push(callout());

  // Footer.
  const f = doc.footer;
  const unsub = safe(f.unsubscribe_url) ? `<a href="${href(f.unsubscribe_url)}" style="color:${T.muted};text-decoration:underline;">${esc(L.unsubscribe)}</a>` : esc(L.unsubscribe);
  rows.push(spacer(8));
  rows.push(row(`background-color:${T.soft};padding:22px ${PAD}px;text-align:center;border-top:1px solid ${T.rule};${F(T.body, 12, 'normal', `line-height:1.6;color:${T.muted};`)}`,
    `${f.text ? `<div dir="auto" style="margin:0 0 6px;">${esc(f.text)}</div>` : ''}${f.address ? `<div dir="auto" style="margin:0 0 6px;">${esc(f.address)}</div>` : ''}<div>${unsub}</div>`, ` bgcolor="${T.soft}"`));

  const preheader = doc.preheader || m.tagline || doc.sections[0].articles[0].title;
  const html = `<!doctype html>
<html lang="${esc(lang)}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(m.title)}${m.issue ? ` · ${esc(m.issue)}` : ''}</title>
</head>
<body style="margin:0;padding:0;background-color:${T.outer};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${T.outer};">${esc(preheader)}</div>
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="${T.outer}" style="border-collapse:collapse;background-color:${T.outer};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${WIDTH}" dir="${dir}" style="border-collapse:collapse;width:100%;max-width:${WIDTH}px;">
${rows.join('\n')}
</table>
</td></tr>
</table>
</body>
</html>
`;
  if (html.length > 102000) warn(`the email is ${Math.round(html.length / 1024)} KB; Gmail clips messages over 102 KB. Use https image URLs and cut text.`);
  return html;
}
