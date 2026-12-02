// Validate a resume. Zero dependencies: this mirrors schema/resume-md.schema.json,
// and test/engine.test.mjs keeps the two in step.
//
// The input is a JSON Resume document (https://jsonresume.org/schema), so a file
// exported from another JSON Resume tool works as it is. Fields we do not print
// give a warning, never an error. Errors are reserved for things that would
// print wrong: a missing name, a wrong type, a date we cannot read.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, PAGE_COUNTS } from './papers.mjs';
import { charCount, ISO_DATE, safeHref } from './text.mjs';
import { LABEL_KEYS, isStandardLabel } from './labels.mjs';
import { SECTION_KEYS } from './model.mjs';

export const LIMITS = { name: 120, label: 160, summary: 2000, highlight: 500, entrySummary: 1500, labelText: 40 };
export const REQUIRED = ['basics'];

// Fields per section: [text fields, list-of-text fields, date fields].
export const SECTIONS = {
  work: [['name', 'position', 'url', 'summary', 'location', 'description'], ['highlights'], ['startDate', 'endDate']],
  volunteer: [['organization', 'position', 'url', 'summary', 'location'], ['highlights'], ['startDate', 'endDate']],
  education: [['institution', 'url', 'area', 'studyType', 'score', 'location', 'summary'], ['courses', 'highlights'], ['startDate', 'endDate']],
  awards: [['title', 'awarder', 'summary'], [], ['date']],
  certificates: [['name', 'issuer', 'url'], [], ['date']],
  publications: [['name', 'publisher', 'url', 'summary'], ['authors'], ['releaseDate']],
  skills: [['name', 'level'], ['keywords'], []],
  languages: [['language', 'fluency'], [], []],
  interests: [['name'], ['keywords'], []],
  references: [['name', 'reference'], [], []],
  projects: [['name', 'description', 'url', 'entity', 'type'], ['highlights', 'keywords', 'roles'], ['startDate', 'endDate']],
};
const TOP = ['$schema', 'basics', 'meta', ...Object.keys(SECTIONS)];
const BASICS_TEXT = ['name', 'label', 'image', 'email', 'phone', 'url', 'summary'];
const LOCATION = ['address', 'postalCode', 'city', 'countryCode', 'region'];
const PROFILE = ['network', 'username', 'url'];
const META = ['theme', 'paper', 'pages', 'lang', 'ats', 'order', 'labels', 'authorNames', 'canonical', 'version', 'lastModified'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
// Rough capacity of one printed page, in characters of text, at a readable size.
export const CHARS_PER_PAGE = 3800;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const text = (where, v, max) => {
    if (v === undefined || v === null) return;
    if (typeof v !== 'string') errors.push(`${where} must be text`);
    else if (max && charCount(v) > max) errors.push(`${where} has ${charCount(v)} characters; the limit is ${max}. Cut it down.`);
  };
  const texts = (where, v, max) => {
    if (v === undefined || v === null) return;
    if (!Array.isArray(v)) return errors.push(`${where} must be a list of text, such as ["one", "two"]`);
    v.forEach((s, i) => text(`${where}[${i}]`, s, max));
  };
  const date = (where, v) => {
    if (v === undefined || v === null || v === '') return;
    if (typeof v !== 'string' || !ISO_DATE.test(v.trim())) errors.push(`${where} is ${JSON.stringify(v)}; write the date as 2021, 2021-03 or 2021-03-14`);
  };
  const link = (where, v) => {
    if (typeof v === 'string' && v.trim() && !safeHref(v)) warnings.push(`${where} is not an http(s) address, so it prints as plain text`);
  };

  for (const key of Object.keys(doc)) {
    if (!TOP.includes(key)) warnings.push(`"${key}" is not a section resume-md prints; it is ignored`);
  }

  // basics
  if (!isObj(doc.basics)) errors.push('"basics" is required: an object with at least "name"');
  else {
    const b = doc.basics;
    if (typeof b.name !== 'string' || !b.name.trim()) errors.push('basics.name is required: the person\'s name as they write it');
    text('basics.name', b.name, LIMITS.name);
    text('basics.label', b.label, LIMITS.label);
    text('basics.summary', b.summary, LIMITS.summary);
    for (const k of ['image', 'email', 'phone', 'url']) text(`basics.${k}`, b[k]);
    link('basics.url', b.url);
    if (typeof b.email === 'string' && b.email.trim() && !/^[^\s@<>"']+@[^\s@<>"']+$/.test(b.email.trim())) warnings.push(`basics.email "${b.email}" does not look like an email address`);
    if (typeof b.image === 'string' && b.image.trim()) warnings.push('basics.image is not printed: resume-md never prints photos, so hiring software and readers see only text');
    for (const k of Object.keys(b)) if (![...BASICS_TEXT, 'location', 'profiles'].includes(k)) warnings.push(`basics.${k} is not printed`);
    if (b.location !== undefined) {
      if (!isObj(b.location)) errors.push('basics.location must be an object, such as { "city": "Lisbon", "countryCode": "PT" }');
      else {
        for (const k of LOCATION) text(`basics.location.${k}`, b.location[k]);
        for (const k of Object.keys(b.location)) if (!LOCATION.includes(k)) warnings.push(`basics.location.${k} is not printed`);
        if (b.location.address || b.location.postalCode) warnings.push('basics.location: the street address and postal code are not printed; the CV shows the city and region only');
      }
    }
    if (b.profiles !== undefined) {
      if (!Array.isArray(b.profiles)) errors.push('basics.profiles must be a list of { "network", "username", "url" }');
      else b.profiles.forEach((p, i) => {
        if (!isObj(p)) return errors.push(`basics.profiles[${i}] must be an object`);
        for (const k of PROFILE) text(`basics.profiles[${i}].${k}`, p[k]);
        link(`basics.profiles[${i}].url`, p.url);
      });
    }
  }

  // sections
  let chars = charCount(doc.basics?.summary);
  for (const [section, [textFields, listFields, dateFields]] of Object.entries(SECTIONS)) {
    const items = doc[section];
    if (items === undefined || items === null) continue;
    if (!Array.isArray(items)) {
      errors.push(`"${section}" must be a list of objects`);
      continue;
    }
    items.forEach((item, i) => {
      const at = `${section}[${i}]`;
      if (!isObj(item)) return errors.push(`${at} must be an object`);
      for (const k of textFields) text(`${at}.${k}`, item[k], k === 'summary' || k === 'description' || k === 'reference' ? LIMITS.entrySummary : undefined);
      for (const k of listFields) texts(`${at}.${k}`, item[k], k === 'highlights' ? LIMITS.highlight : undefined);
      for (const k of dateFields) date(`${at}.${k}`, item[k]);
      if (textFields.includes('url')) link(`${at}.url`, item.url);
      for (const k of Object.keys(item)) {
        if (![...textFields, ...listFields, ...dateFields].includes(k)) warnings.push(`${at}.${k} is not printed`);
      }
      const { startDate: s, endDate: e } = item;
      if (typeof s === 'string' && typeof e === 'string' && ISO_DATE.test(s) && ISO_DATE.test(e) && e < s.slice(0, e.length)) {
        errors.push(`${at}: endDate ${e} is before startDate ${s}`);
      }
      if ((section === 'work' || section === 'volunteer') && !item.startDate) {
        warnings.push(`${at} has no startDate. Ask the person for it; never guess a date`);
      }
      for (const v of Object.values(item)) {
        if (typeof v === 'string') chars += charCount(v);
        else if (Array.isArray(v)) for (const s2 of v) if (typeof s2 === 'string') chars += charCount(s2);
      }
    });
  }

  // meta: resume-md settings live here, next to the JSON Resume meta fields.
  const meta = doc.meta;
  if (meta !== undefined) {
    if (!isObj(meta)) errors.push('"meta" must be an object');
    else {
      for (const k of Object.keys(meta)) if (!META.includes(k)) warnings.push(`meta.${k} is not a setting resume-md reads; it is ignored`);
      if (meta.theme !== undefined && !THEME_IDS.includes(meta.theme)) errors.push(`meta.theme is ${JSON.stringify(meta.theme)}; use one of: ${THEME_IDS.join(', ')}`);
      if (meta.paper !== undefined && !PAPER_IDS.includes(meta.paper)) errors.push(`meta.paper is ${JSON.stringify(meta.paper)}; use one of: ${PAPER_IDS.join(', ')}`);
      if (meta.pages !== undefined && !PAGE_COUNTS.includes(meta.pages)) errors.push(`meta.pages is ${JSON.stringify(meta.pages)}; use 1 or 2. A CV longer than two pages needs cutting, not smaller type`);
      if (meta.ats !== undefined && typeof meta.ats !== 'boolean') errors.push('meta.ats must be true or false');
      if (meta.lang !== undefined && (typeof meta.lang !== 'string' || !LANG.test(meta.lang))) errors.push(`meta.lang is ${JSON.stringify(meta.lang)}; use a language tag such as "en", "pt-BR" or "ar"`);
      for (const k of ['canonical', 'version', 'lastModified']) text(`meta.${k}`, meta[k]);
      texts('meta.authorNames', meta.authorNames);
      if (meta.order !== undefined) {
        if (!Array.isArray(meta.order)) errors.push(`meta.order must be a list of section names: ${SECTION_KEYS.join(', ')}`);
        else meta.order.forEach((k, i) => {
          if (!SECTION_KEYS.includes(k)) errors.push(`meta.order[${i}] is ${JSON.stringify(k)}; use one of: ${SECTION_KEYS.join(', ')}`);
        });
      }
      if (meta.labels !== undefined) {
        if (!isObj(meta.labels)) errors.push('meta.labels must be an object, such as { "work": "Clinical experience" }');
        else for (const [k, v] of Object.entries(meta.labels)) {
          if (!LABEL_KEYS.includes(k)) errors.push(`meta.labels.${k} is not a label; use one of: ${LABEL_KEYS.join(', ')}`);
          else if (typeof v !== 'string' || !v.trim()) errors.push(`meta.labels.${k} must be non-empty text`);
          else if (charCount(v) > LIMITS.labelText) errors.push(`meta.labels.${k} has ${charCount(v)} characters; the limit is ${LIMITS.labelText}`);
          else if (k !== 'present' && k !== 'courses' && !isStandardLabel(k, v.trim())) warnings.push(`meta.labels.${k} is "${v}"; hiring software looks for standard section names, so a custom one may not be found`);
        }
      }
    }
  }

  const pages = isObj(meta) && PAGE_COUNTS.includes(meta.pages) ? meta.pages : 1;
  if (chars > CHARS_PER_PAGE * pages) {
    warnings.push(`the CV holds about ${chars} characters of text; ${pages === 1 ? 'one page holds' : 'two pages hold'} about ${CHARS_PER_PAGE * pages}. ` +
      (pages === 1 ? 'Cut text, or set meta.pages to 2.' : 'Cut text: resume-md stops at two pages.'));
  }
  return { errors, warnings, chars };
}
