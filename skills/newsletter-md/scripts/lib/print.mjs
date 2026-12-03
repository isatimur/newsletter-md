// Render a newsletter document to one print-ready HTML file: A4 or US Letter,
// 2 or 3 columns, as many pages as the text needs, a page number on every page.
//
// How it works. The page holds the content as a flat list of "units" (a heading, a
// paragraph, a picture, an event). A small inline script measures each unit at the
// real column width, then deals the units into columns and pages. Headings stay with
// the text under them. The last page is balanced so its columns end level.
// Without the script the page still reads, as one long column.

import { esc, langDir, mdBlocks, mdBlockToHtml, mdToHtml, isSafeUrl } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, DEFAULT_COLUMNS } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { labelsFor } from './labels.mjs';
import { resolveSrc } from './images.mjs';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d9dc;padding:28px 12px;font-family:Georgia,serif}
.pages{display:flex;flex-direction:column;align-items:center;gap:26px}
.sheet{--fs:9.6pt;--mx:15mm;--mt:14mm;--mb:11mm;--gap:6mm;--ug:.85em;--rule:#999;
  position:relative;flex:none;width:var(--page-w);height:calc(var(--page-h) - .3mm);overflow:hidden;display:flex;flex-direction:column;
  padding:var(--mt) var(--mx) var(--mb);background:#fff;color:#111;font-size:var(--fs);line-height:1.42;
  overflow-wrap:break-word;hyphens:auto;box-shadow:0 1px 3px rgba(0,0,0,.12),0 12px 34px rgba(0,0,0,.16)}
.sheet.c3{--fs:8.8pt;--gap:5mm}
.sheet-head{flex:none}
.cols{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-template-rows:minmax(0,1fr);column-gap:var(--gap);overflow:clip;overflow-clip-margin:3mm}
.endband{flex:none;margin-top:3mm}
.endband .u{padding-bottom:0}
.col{position:relative;min-width:0}
.col+.col::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:calc(var(--gap) / -2);border-inline-start:.2mm solid var(--rule);opacity:var(--rule-o,0)}
.sheet-foot{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:6mm;font-size:.82em;padding-top:2.4mm}
.u{display:flow-root;padding-bottom:var(--ug);break-inside:avoid}
.u p+p,.u p+ul,.u ul+p{margin-top:.5em}
.u ul,.u ol{padding-inline-start:1.3em}
.u li+li{margin-top:.2em}
.u a{color:inherit}
.u-fig img{display:block;width:100%;height:30mm;object-fit:cover}
.sheet.c3 .u-fig img{height:26mm}
.u-fig figcaption{font-size:.82em;line-height:1.3;margin-top:1.2mm}
.u-sec h2,.u-ah h3,.u-ev-title{overflow-wrap:break-word}
.measure{position:absolute;left:0;top:0;visibility:hidden;overflow:visible}
html[dir=rtl] .sheet *{letter-spacing:0!important;font-style:normal!important;font-variant:normal!important;text-transform:none!important}
html[dir=rtl] .u-b.first p::first-letter{float:none!important;font:inherit!important;padding:0!important;color:inherit!important;line-height:inherit!important}
.src{width:var(--page-w);margin:0 auto;padding:14mm;background:#fff;font-size:10pt;line-height:1.45}
html.paged .src{display:none}
@media print{
  html,body{width:var(--page-w);background:none}
  body{padding:0}
  .pages{display:block}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-child{break-after:auto;page-break-after:auto}
}`;

const PAGINATE = `(function(){
function el(c,t){var e=document.createElement(t||'div');e.className=c;return e}
function build(){if(!attempt(true))attempt(false)}
function attempt(band){
  var src=document.getElementById('src'),root=document.getElementById('pages');
  if(!src||!root)return true;
  var N=Number(src.getAttribute('data-cols'))||2,theme=src.getAttribute('data-theme');
  var units=Array.prototype.slice.call(src.children);
  var endIdx=-1;units.forEach(function(u,i){if(u.getAttribute('data-end')==='1')endIdx=i});
  if(band&&endIdx<0)band=false;
  while(root.firstChild)root.removeChild(root.firstChild);
  function tpl(id){return document.getElementById(id).content.cloneNode(true)}
  function sheet(first){
    var s=el('sheet theme-'+theme+' c'+N);s.style.setProperty('--cols',N);
    var head=el('sheet-head');head.appendChild(tpl(first?'t-mast':'t-run'));
    var box=el('cols'),list=[];
    for(var i=0;i<N;i++){var c=el('col');box.appendChild(c);list.push(c)}
    var foot=el('sheet-foot');foot.appendChild(tpl('t-foot'));
    s.appendChild(head);s.appendChild(box);s.appendChild(foot);root.appendChild(s);
    return {el:s,box:box,cols:list,foot:foot,pn:foot.querySelector('.pn')};
  }
  var first=sheet(true);
  var m=el('col measure');m.style.width=first.cols[0].getBoundingClientRect().width+'px';
  first.el.appendChild(m);
  var h=units.map(function(u){var c=u.cloneNode(true);m.appendChild(c);return c}).map(function(c){return c.getBoundingClientRect().height});
  first.el.removeChild(m);
  var groups=[],cur=[],ch=0;
  units.forEach(function(u,i){if(band&&i===endIdx)return;cur.push(i);ch+=h[i];if(u.getAttribute('data-keep')!=='1'){groups.push({idx:cur,h:ch});cur=[];ch=0}});
  if(cur.length)groups.push({idx:cur,h:ch});
  var pages=[],overflow=false;
  function newPage(){var sh=pages.length?sheet(false):first;var p={sh:sh,cap:sh.box.getBoundingClientRect().height,cols:[[]]};pages.push(p);return p}
  var page=newPage(),used=0;
  groups.forEach(function(g){
    var col=page.cols[page.cols.length-1];
    if(used+g.h>page.cap+0.5&&col.length){
      if(page.cols.length<N)page.cols.push([]);else page=newPage();
      used=0;col=page.cols[page.cols.length-1];
    }
    if(g.h>page.cap+0.5)overflow=true;
    col.push(g);used+=g.h;
  });
  var last=pages[pages.length-1],flat=[],tot=0,mx=0;
  last.cols.forEach(function(c){c.forEach(function(g){flat.push(g);tot+=g.h;if(g.h>mx)mx=g.h})});
  function deal(cap){var cols=[[]],u=0;flat.forEach(function(g){if(u+g.h>cap+0.5&&u>0&&cols.length<N){cols.push([]);u=0}cols[cols.length-1].push(g);u+=g.h});return cols}
  function count(cap){var n=1,u=0;flat.forEach(function(g){if(u+g.h>cap+0.5&&u>0){n++;u=0}u+=g.h});return n}
  var capL=last.cap;
  if(band){
    var be=el('endband');be.appendChild(units[endIdx].cloneNode(true));last.sh.el.insertBefore(be,last.sh.foot);
    capL=last.cap-be.getBoundingClientRect().height-parseFloat(getComputedStyle(be).marginTop)-1;
    if(Math.max(mx,tot/N)>capL||count(capL)>N)return false;
  }
  if(!overflow){var lo=Math.max(mx,tot/N),hi=capL;for(var k=0;k<24&&hi-lo>0.5;k++){var mid=(lo+hi)/2;if(count(mid)<=N)hi=mid;else lo=mid}last.cols=deal(hi)}
  var L=root.dataset;
  pages.forEach(function(p,pi){
    p.cols.forEach(function(col,ci){col.forEach(function(g){g.idx.forEach(function(i){p.sh.cols[ci].appendChild(units[i].cloneNode(true))})})});
    p.sh.pn.textContent=L.page+' '+(pi+1)+' '+L.of+' '+pages.length;
  });
  pages.forEach(function(p){p.sh.cols.forEach(function(c){var l=c.lastElementChild;if(l&&l.offsetTop+l.offsetHeight-parseFloat(getComputedStyle(l).paddingBottom)>c.clientHeight+1)overflow=true})});
  var de=document.documentElement;de.classList.add('paged');
  de.setAttribute('data-pages',String(pages.length));de.setAttribute('data-fit',overflow?'overflow':'ok');
  return true;
}
function go(){try{build()}catch(e){document.documentElement.setAttribute('data-fit','error')}}
go();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);addEventListener('load',go);addEventListener('beforeprint',go);
})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

/** Google Fonts links for the given themes. */
export function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** A link's address as short readable text for paper: no scheme, no "www.". */
function shortUrl(url) {
  const u = String(url).trim().replace(/^mailto:/i, '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  return u.length > 46 ? `${u.slice(0, 45)}…` : u;
}

/** Section numbers for themes that show them: "01" and "I". */
const numAttrs = (i) => ` data-n="${String(i + 1).padStart(2, '0')}" data-r="${ROMAN[i] || i + 1}"`;

/** The content as a list of unit strings. */
function buildUnits(doc, L, imgOpts) {
  const units = [];
  const unit = (cls, inner, { keep = false, tag = 'div', attrs = '' } = {}) =>
    units.push(`<${tag} class="u ${cls}"${keep ? ' data-keep="1"' : ''}${attrs}>${inner}</${tag}>`);
  const call = doc.callout;
  const callout = () => {
    const btn = call.button && isSafeUrl(call.button.url)
      ? `<p class="call-link"><a href="${esc(call.button.url.trim())}">${esc(call.button.label)}</a> <span class="url">${esc(shortUrl(call.button.url))}</span></p>`
      : '';
    unit('u-call', `<div class="box">${call.title ? `<h3 dir="auto">${esc(call.title)}</h3>` : ''}${mdToHtml(call.body)}${btn}</div>`, { tag: 'aside' });
  };
  if (call && call.placement !== 'end') callout();
  doc.sections.forEach((s, i) => {
    unit('u-sec', `<h2 dir="auto"${numAttrs(i)}><span>${esc(s.title)}</span></h2>`, { keep: true, attrs: ` data-i="${i % 4}"` });
    s.articles.forEach((a) => {
      const blocks = mdBlocks(a.body);
      unit('u-ah', `<h3 dir="auto">${esc(a.title)}</h3>${a.byline ? `<p class="byline" dir="auto">${esc(a.byline)}</p>` : ''}`, { keep: true });
      if (a.image) {
        const src = resolveSrc(a.image.src, imgOpts);
        const img = src ? `<img src="${esc(src)}" alt="${esc(a.image.alt)}">` : `<p class="noimg" dir="auto">${esc(a.image.alt)}</p>`;
        unit('u-fig', `${img}${a.image.caption ? `<figcaption dir="auto">${esc(a.image.caption)}</figcaption>` : ''}`, { keep: true, tag: 'figure' });
      }
      blocks.forEach((b, j) => unit(`u-b${j === 0 && b.type === 'p' ? ' first' : ''}`, mdBlockToHtml(b), { keep: false }));
      if (a.link && isSafeUrl(a.link.url)) {
        unit('u-more', `<a href="${esc(a.link.url.trim())}" dir="auto">${esc(a.link.label)}</a> <span class="url">${esc(shortUrl(a.link.url))}</span>`);
      }
    });
  });
  if (doc.events?.length) {
    unit('u-sec u-ev-h', `<h2 dir="auto"${numAttrs(doc.sections.length)}><span>${esc(L.events)}</span></h2>`, { keep: true, attrs: ` data-i="${doc.sections.length % 4}"` });
    doc.events.forEach((e, i) => {
      const url = e.url && isSafeUrl(e.url) ? `<p class="ev-url"><a href="${esc(e.url.trim())}">${esc(shortUrl(e.url))}</a></p>` : '';
      unit(
        'u-ev',
        `<p class="ev-when"><span class="ev-date" dir="auto">${esc(e.date)}</span>${e.time ? `<span class="ev-time" dir="auto">${esc(e.time)}</span>` : ''}</p>` +
          `<h4 class="ev-title" dir="auto">${esc(e.title)}</h4>${e.place ? `<p class="ev-where" dir="auto">${esc(e.place)}</p>` : ''}${e.note ? `<p class="ev-note" dir="auto">${esc(e.note)}</p>` : ''}${url}`,
        { attrs: ` data-i="${i % 4}"` },
      );
    });
  }
  if (call && call.placement === 'end') callout();
  const f = doc.footer || {};
  if (f.text || f.address) {
    unit('u-end', `${f.text ? `<p class="end-text" dir="auto">${esc(f.text)}</p>` : ''}${f.address ? `<p class="end-addr" dir="auto">${esc(f.address)}</p>` : ''}`, { attrs: ' data-end="1"' });
  }
  return units;
}

function mastHtml(m) {
  return `<header class="mast">
<p class="mast-meta" dir="auto">${m.issue ? `<span class="mast-issue">${esc(m.issue)}</span>` : ''}${m.date ? `<span class="mast-date">${esc(m.date)}</span>` : ''}</p>
<h1 class="mast-title" dir="auto">${esc(m.title)}</h1>${m.tagline ? `\n<p class="mast-tag" dir="auto">${esc(m.tagline)}</p>` : ''}
</header>`;
}

function runHtml(m) {
  return `<div class="run"><span class="run-title" dir="auto">${esc(m.title)}</span><span class="run-meta" dir="auto">${esc([m.issue, m.date].filter(Boolean).join(' · '))}</span></div>`;
}

function page({ doc, themes, paper, body, webfonts, single }) {
  const lang = doc.lang || 'en';
  const m = doc.masthead;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}${m.issue ? ` · ${esc(m.issue)}` : ''}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}${single ? '\nbody{padding:0;background:none}.sheet{box-shadow:none}.sheet+.sheet{display:none}' : ''}
</style>
</head>
<body>
${body}
<script>${PAGINATE}</script>
</body>
</html>
`;
}

/**
 * Render the newsletter for paper. Options: theme, paper, columns, webfonts,
 * baseDir (where local images live), warn (a function that takes a message).
 */
export function renderPrint(doc, { theme, paper, columns, webfonts = true, baseDir, warn = () => {}, single = false } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const cols = Number(columns || doc.columns || DEFAULT_COLUMNS);
  if (![2, 3].includes(cols)) throw new Error('columns must be 2 or 3');
  const L = labelsFor(doc);
  const units = buildUnits(doc, L, { baseDir, warn });
  const body = `<div class="pages" id="pages" data-page="${esc(L.page)}" data-of="${esc(L.of)}"></div>
<main class="src theme-${t.id}" id="src" data-cols="${cols}" data-theme="${t.id}">
${units.join('\n')}
</main>
<template id="t-mast">${mastHtml(doc.masthead)}</template>
<template id="t-run">${runHtml(doc.masthead)}</template>
<template id="t-foot"><span class="foot-title" dir="auto">${esc(doc.masthead.title)}</span><span class="pn"></span></template>`;
  return page({ doc, themes: [t], paper: p, body, webfonts, single });
}

/** The same newsletter in several themes side by side: page one of each, for the user to pick from. */
export function renderPreview(doc, { themes, paper, columns, webfonts = true, baseDir, warn } = {}) {
  const first = doc.theme && THEMES[doc.theme] ? doc.theme : DEFAULT_THEME;
  const ids = themes && themes.length ? themes : [first, ...THEME_IDS.filter((x) => x !== first)].slice(0, 3);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const S = 0.4;
  const figs = ids
    .map((id) => {
      const t = pickTheme(id);
      const inner = renderPrint(doc, { theme: id, paper, columns, webfonts, baseDir, warn, single: true });
      return `<figure class="pv"><div class="frame" style="width:${(p.w * S).toFixed(1)}mm;height:${(p.h * S).toFixed(1)}mm"><iframe title="${esc(t.label)}: first page" scrolling="no" style="width:${p.w}mm;height:${p.h}mm;transform:scale(${S})" srcdoc="${esc(inner)}"></iframe></div><figcaption><b>${esc(t.id)}</b> <span>${esc(t.label)}</span><br>${esc(t.mood)}</figcaption></figure>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.masthead.title)}: pick a theme</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e4e5e8;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1f23;padding:28px 20px}
h1{font-size:18px;margin-bottom:20px;text-align:center}
.row{display:flex;flex-wrap:wrap;justify-content:center;gap:34px}
.pv{display:flex;flex-direction:column;gap:12px}
.frame{overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.14),0 14px 34px rgba(0,0,0,.18);background:#fff}
iframe{border:0;transform-origin:0 0;display:block}
figcaption{max-width:84mm;font-size:13px;color:#555a63}
figcaption b{color:#1d1f23;font-size:15px}
</style>
</head>
<body>
<h1>Pick a theme for ${esc(doc.masthead.title)}</h1>
<div class="row">
${figs}
</div>
</body>
</html>
`;
}
