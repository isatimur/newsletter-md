// Turn an image "src" from the JSON into something a page can show.
//   print: a local file becomes a data: URI, so the HTML file stands alone.
//   email: a local file becomes imageBase + file name when --image-base is given.
//          Without it the file becomes a data: URI for preview; mail apps block those,
//          so render() returns a warning.

import fs from 'node:fs';
import path from 'node:path';
import { imageKind } from './text.mjs';

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };

function toDataUri(file) {
  const ext = path.extname(file).slice(1).toLowerCase();
  return `data:${MIME[ext]};base64,${fs.readFileSync(file).toString('base64')}`;
}

/** The src to put on the page, or null when the file cannot be read. */
export function resolveSrc(src, { baseDir, imageBase, forEmail = false, warn = () => {} } = {}) {
  const s = String(src).trim();
  const kind = imageKind(s);
  if (kind === 'https' || kind === 'http') return s;
  if (kind === 'data') {
    if (forEmail) warn('an image uses a data: URI; Gmail and Outlook do not show these. Upload it and use an https URL.');
    return s;
  }
  if (kind !== 'file') return null;
  if (forEmail && imageBase) {
    const base = imageBase.endsWith('/') ? imageBase : `${imageBase}/`;
    return new URL(encodeURI(s.replace(/^\.\//, '')), base).href;
  }
  const file = path.resolve(baseDir || process.cwd(), s);
  if (!fs.existsSync(file)) {
    warn(`the image file ${s} was not found; the alt text shows instead`);
    return null;
  }
  if (forEmail) warn('local images are embedded as data: URIs for preview only; Gmail and Outlook will not show them. Upload the files and run again with --image-base https://your.site/path/');
  return toDataUri(file);
}
