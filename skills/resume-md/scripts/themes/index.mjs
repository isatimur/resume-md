// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.
//
// A theme is { id, label, mood, kind, fonts, base, pad, order, dateStyle, css }:
//   kind       'sans', 'serif' or 'mono': picks fallback fonts for other scripts
//   base       body size in points at full scale; the fit never goes below 9 pt
//   pad        page margins in mm: { t, x, b }
//   order      section order (meta.order still wins)
//   dateStyle  'month' (Mar 2021), 'iso' (2021-03) or 'year' (2021)
//   css        every rule scoped to .theme-<id>; .theme-<id>.ats is the ATS-safe mode

import swiss from './swiss.mjs';
import editorial from './editorial.mjs';
import mono from './mono.mjs';
import accent from './accent.mjs';
import academic from './academic.mjs';

export const THEMES = Object.fromEntries([swiss, editorial, mono, accent, academic].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'swiss';
