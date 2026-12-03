// Validate a newsletter document. Zero dependencies: this mirrors
// schema/newsletter-md.schema.json, and test/engine.test.mjs keeps the two in step.

import fs from 'node:fs';
import path from 'node:path';
import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, COLUMN_CHOICES } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount, imageKind, isSafeUrl, mdLinks } from './text.mjs';

export const LIMITS = {
  masthead: { title: 80, tagline: 140, issue: 40, date: 40 },
  section: { title: 80 },
  article: { title: 120, byline: 80, body: 2500 },
  image: { alt: 200, caption: 160 },
  link: { label: 40 },
  event: { title: 100, date: 40, time: 40, place: 80, note: 200 },
  callout: { title: 80, body: 600 },
  footer: { text: 300, address: 200 },
  top: { preheader: 140 },
  label: 80,
};
export const MAX = { sections: 8, articles: 8, totalArticles: 20, events: 12 };

const TOP = ['$schema', 'lang', 'theme', 'paper', 'columns', 'preheader', 'masthead', 'sections', 'events', 'callout', 'footer', 'labels'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc, { baseDir } = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  /** Check one object: allowed fields, required text, optional text, length limits. */
  const shape = (obj, where, { allowed, required = [], limits = {} }) => {
    if (!isObj(obj)) {
      err(`${where} must be an object`);
      return false;
    }
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) err(`${where}: unknown field "${k}" (allowed: ${allowed.join(', ')})`);
    for (const k of allowed) {
      if (obj[k] === undefined) {
        if (required.includes(k)) err(`${where}: "${k}" is required`);
        continue;
      }
      if (limits[k] === undefined) continue;
      if (typeof obj[k] !== 'string') err(`${where}: "${k}" must be text`);
      else if (obj[k].trim() === '') {
        if (required.includes(k)) err(`${where}: "${k}" must not be empty`);
        else err(`${where}: "${k}" is empty; remove the field or fill it`);
      } else if (charCount(obj[k]) > limits[k]) err(`${where}: "${k}" has ${charCount(obj[k])} characters; the limit is ${limits[k]}`);
    }
    return true;
  };

  const url = (value, where, { https = false } = {}) => {
    if (typeof value !== 'string' || !isSafeUrl(value)) err(`${where} must be an http(s) or mailto: link, or a merge tag such as {{unsubscribe_url}}`);
    else if (https && !/^https:/i.test(value.trim()) && !/^mailto:/i.test(value.trim()) && !/^(\{\{|\*\||%|\[)/.test(value.trim())) warnings.push(`${where} uses http; use https so mail apps do not warn`);
  };

  const markdown = (text, where) => {
    if (typeof text !== 'string') return;
    for (const { url: u } of mdLinks(text)) if (!isSafeUrl(u)) err(`${where}: the link "${u.slice(0, 60)}" is not allowed; use http(s) or mailto:`);
  };

  const image = (img, where) => {
    if (!shape(img, where, { allowed: ['src', 'alt', 'caption'], required: ['src', 'alt'], limits: { src: 2_000_000, alt: LIMITS.image.alt, caption: LIMITS.image.caption } })) return;
    if (typeof img.src !== 'string') return;
    const kind = imageKind(img.src);
    if (!kind) err(`${where}: "src" must be an https URL, a data:image URL, or a .png, .jpg, .gif or .webp file path`);
    else if (kind === 'http') warnings.push(`${where}: the image uses http; use https so mail apps show it`);
    else if (kind === 'file' && baseDir && !fs.existsSync(path.resolve(baseDir, img.src.trim()))) err(`${where}: the image file "${img.src}" does not exist next to the JSON file`);
    if (typeof img.alt === 'string' && img.alt.trim() === '') err(`${where}: "alt" must describe the image`);
  };

  const button = (b, where) => {
    if (!shape(b, where, { allowed: ['label', 'url'], required: ['label', 'url'], limits: { label: LIMITS.link.label } })) return;
    if (b.url !== undefined) url(b.url, `${where}: "url"`, { https: true });
  };

  // Top level.
  for (const k of Object.keys(doc)) if (!TOP.includes(k)) err(`unknown field "${k}" (allowed: ${TOP.slice(1).join(', ')})`);
  for (const k of ['$schema', 'theme', 'paper', 'lang', 'preheader']) if (doc[k] !== undefined && typeof doc[k] !== 'string') err(`"${k}" must be text`);
  if (typeof doc.preheader === 'string' && charCount(doc.preheader) > LIMITS.top.preheader) err(`"preheader" has ${charCount(doc.preheader)} characters; the limit is ${LIMITS.top.preheader}`);
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (doc.columns !== undefined && !COLUMN_CHOICES.includes(doc.columns)) err(`"columns" must be ${COLUMN_CHOICES.join(' or ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);

  // Masthead.
  if (doc.masthead === undefined) err('"masthead" is required');
  else shape(doc.masthead, 'masthead', { allowed: ['title', 'tagline', 'issue', 'date'], required: ['title'], limits: LIMITS.masthead });

  // Sections and articles.
  if (!Array.isArray(doc.sections) || doc.sections.length === 0) err('"sections" is required: a list with at least one section');
  else {
    if (doc.sections.length > MAX.sections) err(`"sections" has ${doc.sections.length} sections; the limit is ${MAX.sections}`);
    let total = 0;
    doc.sections.forEach((s, i) => {
      const where = `sections[${i}]`;
      if (!shape(s, where, { allowed: ['title', 'articles'], required: ['title'], limits: LIMITS.section })) return;
      if (!Array.isArray(s.articles) || s.articles.length === 0) return void err(`${where}: "articles" is required: a list with at least one article`);
      if (s.articles.length > MAX.articles) err(`${where}: ${s.articles.length} articles; the limit is ${MAX.articles}`);
      s.articles.forEach((a, j) => {
        total++;
        const aw = `${where}.articles[${j}]`;
        if (!shape(a, aw, { allowed: ['title', 'byline', 'body', 'image', 'link'], required: ['title', 'body'], limits: LIMITS.article })) return;
        markdown(a.body, `${aw}: "body"`);
        if (a.image !== undefined) image(a.image, `${aw}.image`);
        if (a.link !== undefined) button(a.link, `${aw}.link`);
      });
    });
    if (total > MAX.totalArticles) err(`the newsletter has ${total} articles; the limit is ${MAX.totalArticles}`);
  }

  // Events.
  if (doc.events !== undefined) {
    if (!Array.isArray(doc.events)) err('"events" must be a list');
    else {
      if (doc.events.length > MAX.events) err(`"events" has ${doc.events.length} items; the limit is ${MAX.events}`);
      doc.events.forEach((e, i) => {
        const where = `events[${i}]`;
        if (shape(e, where, { allowed: ['title', 'date', 'time', 'place', 'note', 'url'], required: ['title', 'date'], limits: LIMITS.event }) && e.url !== undefined) url(e.url, `${where}: "url"`, { https: true });
      });
    }
  }

  // Callout.
  if (doc.callout !== undefined && shape(doc.callout, 'callout', { allowed: ['title', 'body', 'button', 'placement'], required: ['body'], limits: LIMITS.callout })) {
    markdown(doc.callout.body, 'callout: "body"');
    if (doc.callout.button !== undefined) button(doc.callout.button, 'callout.button');
    if (doc.callout.placement !== undefined && !['top', 'end'].includes(doc.callout.placement)) err('callout: "placement" must be "top" or "end"');
  }

  // Footer.
  if (doc.footer === undefined) err('"footer" is required: it holds the unsubscribe link');
  else if (shape(doc.footer, 'footer', { allowed: ['text', 'address', 'unsubscribe_url', 'web_url'], required: ['unsubscribe_url'], limits: { ...LIMITS.footer, unsubscribe_url: 2000, web_url: 2000 } })) {
    if (doc.footer.unsubscribe_url !== undefined) url(doc.footer.unsubscribe_url, 'footer: "unsubscribe_url"', { https: true });
    if (doc.footer.web_url !== undefined) url(doc.footer.web_url, 'footer: "web_url"', { https: true });
    if (!doc.footer.address) warnings.push('footer has no "address"; many countries require a postal address in bulk email');
  }

  // Labels.
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be an object');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) err(`labels: unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > LIMITS.label) err(`labels: "${k}" must be text of at most ${LIMITS.label} characters`);
      }
    }
  }
  return { errors, warnings };
}
