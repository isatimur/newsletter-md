// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html   every example, printed in every theme
//   site/examples/<example>.email.html     the email version, in the example's own theme
//   site/examples/<example>.txt            the plain-text version
//   site/shots/<theme>.jpg                 page one of the example that uses that theme
//   site/shots/<theme>-2.jpg               page two of the same example
//   site/shots/email-<theme>.jpg           the top of that example's email
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPrint } from '../skills/newsletter-md/scripts/lib/print.mjs';
import { renderEmail } from '../skills/newsletter-md/scripts/lib/email.mjs';
import { renderText } from '../skills/newsletter-md/scripts/lib/plain.mjs';
import { validate } from '../skills/newsletter-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/newsletter-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/newsletter-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exSrc = path.join(root, 'examples');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(exSrc).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const byTheme = {};
for (const file of files) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(exSrc, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exSrc });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  byTheme[doc.theme] ??= name;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderPrint(doc, { theme, baseDir: exSrc }));
    pages.push(out);
  }
  const email = path.join(exDir, `${name}.email.html`);
  writeFileSync(email, renderEmail(doc, { baseDir: exSrc }));
  writeFileSync(path.join(exDir, `${name}.txt`), renderText(doc));
  pages.push(email, path.join(exDir, `${name}.txt`));
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
  for (const theme of THEME_IDS) {
    const name = byTheme[theme];
    if (!name) throw new Error(`no example uses the ${theme} theme`);
    await openCard(page, path.join(exDir, `${name}-${theme}.html`));
    if ((await page.evaluate(() => document.documentElement.dataset.fit)) !== 'ok') throw new Error(`${name}-${theme}: the text does not fit`);
    const sheets = await page.$$('.sheet');
    await sheets[0].screenshot({ path: path.join(shotDir, `${theme}.jpg`), type: 'jpeg', quality: 84 });
    if (sheets[1] && theme === 'parish') await sheets[1].screenshot({ path: path.join(shotDir, `${theme}-2.jpg`), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${theme}.jpg (${sheets.length} pages)`);
  }
  const mail = await browser.newPage({ viewport: { width: 660, height: 1000 }, deviceScaleFactor: 1.5 });
  for (const theme of THEME_IDS) {
    await mail.goto(`file://${path.join(exDir, `${byTheme[theme]}.email.html`)}`, { waitUntil: 'load' });
    await mail.screenshot({ path: path.join(shotDir, `email-${theme}.jpg`), type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 660, height: 1500 } });
    console.log(`shot site/shots/email-${theme}.jpg`);
  }
  await browser.close();
}
