// Prove the print layout: render every example in every theme, on A4 and US Letter,
// in 2 and 3 columns. Print each to PDF in Chromium and require that:
//   - the pagination script reports fit=ok (no unit is clipped);
//   - the PDF has exactly as many pages as the script made, and 1 to 6 of them;
//   - every page carries its page number.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderPrint } from '../skills/newsletter-md/scripts/lib/print.mjs';
import { validate } from '../skills/newsletter-md/scripts/lib/validate.mjs';
import { PAPER_IDS, COLUMN_CHOICES } from '../skills/newsletter-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/newsletter-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });
const exDir = path.join(root, 'examples');
const MAX_PAGES = 6;

const examples = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(exDir, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exDir });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      for (const columns of COLUMN_CHOICES) {
        const name = `${path.basename(file, '.json')}-${theme}-${paper}-${columns}col`;
        const html = path.join(outDir, `${name}.html`);
        writeFileSync(html, renderPrint(doc, { theme, paper, columns, baseDir: exDir }));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        const info = await page.evaluate(() => ({
          fit: document.documentElement.dataset.fit,
          pages: Number(document.documentElement.dataset.pages),
          numbered: [...document.querySelectorAll('.sheet .pn')].every((e) => /\d/.test(e.textContent)),
        }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pdfPages = countPdfPages(pdf);
        const ok = info.fit === 'ok' && pdfPages === info.pages && info.pages >= 1 && info.pages <= MAX_PAGES && info.numbered;
        total++;
        if (!ok) failures++;
        console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pdfPages} pdf page${pdfPages === 1 ? '' : 's'}, script ${info.pages}, fit=${info.fit}, numbered=${info.numbered}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print with a number on every page, no clipped text, PDF pages = sheets (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
