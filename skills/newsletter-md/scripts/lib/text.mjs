// Text helpers: HTML escaping, text direction, safe URLs, and a tiny Markdown subset.
// Every piece of user text goes through esc() before it reaches a page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. Drops NUL and other C0 controls except tab and newline. */
export function esc(value) {
  return clean(value).replace(/[&<>"']/g, (c) => ESC[c]);
}

/** Remove control characters that have no place in a newsletter. */
export function clean(value) {
  // eslint-disable-next-line no-control-regex
  return String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

/** True when the text holds any right-to-left letter. */
export function hasRtl(text) {
  return RTL_CHAR.test(String(text ?? ''));
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

// ---------------------------------------------------------------- URLs

/** A merge tag a mail tool fills in: {{unsubscribe_url}}, *|UNSUB|*, %unsubscribe%, [unsubscribe]. */
export const MERGE_TAG = /^(\{\{\s*[\w.-]+\s*\}\}|\*\|[\w:-]+\|\*|%[\w-]+%|\[[\w-]+\])$/;

/** http(s) and mailto links are allowed; so are merge tags. Everything else is refused. */
export function isSafeUrl(url) {
  const u = String(url ?? '').trim();
  return /^https?:\/\/[^\s<>"']+$/i.test(u) || /^mailto:[^\s<>"']+$/i.test(u) || MERGE_TAG.test(u);
}

const DATA_IMAGE = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=\s]+$/i;
const LOCAL_IMAGE = /^(?![a-z][a-z0-9+.-]*:)[^<>"'*?|\0]+\.(png|jpe?g|gif|webp)$/i;

/** Kind of image source: 'https', 'http', 'data', 'file', or null when refused. */
export function imageKind(src) {
  const s = String(src ?? '').trim();
  if (/^https:\/\/[^\s<>"']+$/i.test(s)) return 'https';
  if (/^http:\/\/[^\s<>"']+$/i.test(s)) return 'http';
  if (DATA_IMAGE.test(s)) return 'data';
  if (LOCAL_IMAGE.test(s)) return 'file';
  return null;
}

// ---------------------------------------------------------------- Markdown subset
//
// Paragraphs (blank line), **bold**, *italic* or _italic_, [label](https://url),
// lists ("- " or "1. "). Nothing else. Text is escaped first and the converter
// adds only its own tags, so user text can never become markup.

const BULLET = /^[-*•]\s+/;
const NUMBER = /^(\d{1,4})[.)]\s+/;
const LINK = /\[([^\]\n]{1,300})\]\(([^()\s]{1,2000})\)/g;

/** Split Markdown into blocks: { type: 'p' | 'ul' | 'ol', lines, start }. */
export function mdBlocks(md) {
  const blocks = [];
  for (const chunk of clean(md).replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) blocks.push({ type: 'ul', lines: lines.map((l) => l.replace(BULLET, '')) });
    else if (lines.every((l) => NUMBER.test(l))) {
      blocks.push({ type: 'ol', start: Number(lines[0].match(NUMBER)[1]), lines: lines.map((l) => l.replace(NUMBER, '')) });
    } else blocks.push({ type: 'p', lines });
  }
  return blocks;
}

/** Every link URL in a Markdown text, for validation. */
export function mdLinks(md) {
  return [...clean(md).matchAll(LINK)].map((m) => ({ label: m[1], url: m[2] }));
}

function emphasis(html, style) {
  const tag = (name) => (style[name] ? `<${name} style="${style[name]}">` : `<${name}>`);
  return html
    .replace(/\*\*(?=\S)([^*]+?)(?<=\S)\*\*/g, (_, t) => `${tag('strong')}${t}</strong>`)
    .replace(/(^|[^\w*])\*(?=\S)([^*\n]+?)(?<=\S)\*(?![\w*])/g, (_, pre, t) => `${pre}${tag('em')}${t}</em>`)
    .replace(/(^|[^\p{L}\p{N}_])_(?=\S)([^_\n]+?)(?<=\S)_(?![\p{L}\p{N}_])/gu, (_, pre, t) => `${pre}${tag('em')}${t}</em>`);
}

// Link placeholders: private-use characters, which clean() and esc() leave alone.
const HOLE_OPEN = '';
const HOLE_CLOSE = '';
const HOLE = new RegExp(`${HOLE_OPEN}(\\d+)${HOLE_CLOSE}`, 'g');
const HOLE_CHARS = new RegExp(`[${HOLE_OPEN}${HOLE_CLOSE}]`, 'g');

/** Inline Markdown to safe HTML. `style` maps tag names to inline CSS (for email). */
export function mdInline(text, style = {}) {
  const links = [];
  // Pull links out first, so emphasis never runs inside a URL.
  const holed = clean(text).replace(HOLE_CHARS, '').replace(LINK, (whole, label, url) => {
    links.push({ label, url });
    return `${HOLE_OPEN}${links.length - 1}${HOLE_CLOSE}`;
  });
  let html = emphasis(esc(holed), style);
  html = html.replace(HOLE, (_, i) => {
    const { label, url } = links[Number(i)];
    const inner = emphasis(esc(label), style);
    if (!isSafeUrl(url)) return `${inner} (${esc(url)})`;
    const st = style.a ? ` style="${style.a}"` : '';
    return `<a href="${esc(url.trim())}"${st}>${inner}</a>`;
  });
  return html;
}

/** One Markdown block (from mdBlocks) to safe HTML. `style` maps p, ul, ol, li, a, strong, em to inline CSS. */
export function mdBlockToHtml(b, style = {}) {
  const attr = (name) => (style[name] ? ` style="${style[name]}"` : '');
  if (b.type === 'p') return `<p dir="auto"${attr('p')}>${mdInline(b.lines.join(' '), style)}</p>`;
  const items = b.lines.map((l) => `<li dir="auto"${attr('li')}>${mdInline(l, style)}</li>`).join('');
  if (b.type === 'ul') return `<ul${attr('ul')}>${items}</ul>`;
  return `<ol${b.start !== 1 ? ` start="${b.start}"` : ''}${attr('ol')}>${items}</ol>`;
}

/** Block Markdown to safe HTML. */
export function mdToHtml(md, style = {}) {
  return mdBlocks(md).map((b) => mdBlockToHtml(b, style)).join('\n');
}

/** Inline Markdown to plain text: emphasis markers drop, links become "label (url)". */
export function mdInlineText(text) {
  return clean(text)
    .replace(LINK, (_, label, url) => (label.trim() === url.trim().replace(/^mailto:/i, '') || label.trim() === url.trim() ? label : `${label} (${url})`))
    .replace(/\*\*(?=\S)([^*]+?)(?<=\S)\*\*/g, '$1')
    .replace(/(^|[^\w*])\*(?=\S)([^*\n]+?)(?<=\S)\*(?![\w*])/g, '$1$2')
    .replace(/(^|[^\p{L}\p{N}_])_(?=\S)([^_\n]+?)(?<=\S)_(?![\p{L}\p{N}_])/gu, '$1$2');
}

/** Wrap text at `width` characters on spaces. Long words stay whole. */
export function wrap(text, width = 72, indent = '', first = indent) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = first;
  let empty = true;
  for (const w of words) {
    if (!empty && charCount(line) + 1 + charCount(w) > width) {
      lines.push(line);
      line = indent + w;
    } else line += (empty ? '' : ' ') + w;
    empty = false;
  }
  if (!empty) lines.push(line);
  return lines.join('\n');
}

/** Block Markdown to plain text, wrapped. */
export function mdToText(md, width = 72) {
  return mdBlocks(md)
    .map((b) => {
      if (b.type === 'p') return wrap(mdInlineText(b.lines.join(' ')), width);
      return b.lines
        .map((l, i) => {
          const mark = b.type === 'ul' ? '- ' : `${b.start + i}. `;
          return wrap(mdInlineText(l), width, ' '.repeat(mark.length), mark);
        })
        .join('\n');
    })
    .join('\n\n');
}
