// Editorial: a magazine profile page. Newsreader at display size for the name,
// italic for titles and employers, small capitals for section names between
// two rules, oldstyle figures, and one oxblood accent.

const INK = '#1c1a19';
const SOFT = '#5e5955';
const OX = '#8c1d2f';
const SERIF = '"Newsreader","Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP","Noto Serif","Iowan Old Style","Palatino Linotype",Georgia,serif';

export default {
  id: 'editorial',
  label: 'Editorial serif',
  mood: 'A magazine profile: a large serif name, italic detail, small capitals between rules. Warm and literate.',
  kind: 'serif',
  fonts: ['Newsreader:ital,opsz,wght@0,6..72,300..800;1,6..72,300..800'],
  base: 10.4,
  pad: { t: 16, x: 18, b: 14 },
  order: ['summary', 'work', 'projects', 'education', 'publications', 'awards', 'certificates', 'volunteer', 'skills', 'languages', 'interests', 'references'],
  dateStyle: 'month',
  css: `
.theme-editorial{color:${INK};font-family:${SERIF};font-optical-sizing:auto;font-variant-numeric:oldstyle-nums proportional-nums}
.theme-editorial .cv{line-height:1.36}
.theme-editorial .cv-head{text-align:center;padding-bottom:calc(var(--air)*.9em);border-bottom:.3mm solid ${INK};position:relative;margin-bottom:calc(var(--air)*.4em)}
.theme-editorial .cv-head::after{content:"";position:absolute;left:0;right:0;bottom:-1.4mm;border-bottom:1mm solid ${INK}}
.theme-editorial .cv-name{font-size:3.35em;line-height:1;font-weight:400;letter-spacing:-.022em;font-variation-settings:"opsz" 72}
.theme-editorial .cv-label{margin-top:.3em;font-size:1.22em;font-style:italic;color:${OX};font-variation-settings:"opsz" 24}
.theme-editorial .cv-contact{margin-top:.6em;letter-spacing:.06em;font-variant-caps:all-small-caps;font-variant-numeric:lining-nums;color:${SOFT};font-size:.95em}
.theme-editorial .cv-contact .cv-sep{color:${OX}}
.theme-editorial .cv-sec{margin-top:calc(var(--air)*1.05em)}
.theme-editorial .cv-h{display:flex;align-items:center;gap:.8em;margin-bottom:calc(var(--air)*.55em);font-size:1em;font-weight:600;letter-spacing:.16em;font-variant-caps:all-small-caps;color:${OX}}
.theme-editorial .cv-h::after{content:"";flex:1;border-top:.25mm solid #c9c3bd}
.theme-editorial .cv-entry+.cv-entry{margin-top:calc(var(--air)*.8em)}
.theme-editorial .cv-eh{display:grid;grid-template-columns:1fr auto;column-gap:1em;align-items:baseline}
.theme-editorial .cv-et{grid-column:1;font-size:1.1em;font-weight:600;line-height:1.22;letter-spacing:-.005em}
.theme-editorial .cv-eo{grid-column:1;grid-row:2;font-style:italic}
.theme-editorial .cv-place,.theme-editorial .cv-eo .cv-sep{color:${SOFT}}
.theme-editorial .cv-ed{grid-column:2;grid-row:1;font-size:.92em;letter-spacing:.05em;font-variant-caps:all-small-caps;color:${SOFT};white-space:nowrap;text-align:end}
.theme-editorial .cv-es{margin-top:.25em}
.theme-editorial .cv-eb{margin-top:.25em}
.theme-editorial .cv-eb li{position:relative;padding-inline-start:1.1em}
.theme-editorial .cv-eb li+li{margin-top:.12em}
.theme-editorial .cv-eb li::before{content:"";position:absolute;inset-inline-start:.15em;top:.62em;width:.42em;border-top:.25mm solid ${OX}}
.theme-editorial .cv-en{margin-top:.2em;font-style:italic;color:${SOFT}}
.theme-editorial .cv-sec-summary .cv-p{font-size:1.12em;line-height:1.42;font-variation-settings:"opsz" 18}
.theme-editorial:not(.rtl) .cv-sec-summary .cv-p:first-child::first-letter{float:inline-start;font-size:3.05em;line-height:.86;padding-inline-end:.08em;margin-top:.06em;color:${OX};font-weight:500}
.theme-editorial .cv-p+.cv-p{margin-top:.5em}
.theme-editorial .cv-pairs{columns:2;column-gap:2em}
.theme-editorial .cv-pairs li{break-inside:avoid;margin-bottom:.22em}
.theme-editorial .cv-pk{font-weight:600}
.theme-editorial .cv-pl{font-style:italic;font-weight:400;color:${SOFT}}
.theme-editorial .cv-pc{color:${SOFT}}
.theme-editorial .cv-pub{position:relative;padding-inline-start:1.1em;text-indent:-1.1em}
.theme-editorial .cv-pub+.cv-pub{margin-top:.35em}
.theme-editorial .cv-pt{font-style:italic}
.theme-editorial .cv-self{font-weight:700}
.theme-editorial.ats .cv-head::after{display:none}
.theme-editorial.ats:not(.rtl) .cv-sec-summary .cv-p:first-child::first-letter{float:none;font-size:inherit;color:inherit;padding:0;margin:0;font-weight:inherit;line-height:inherit}
.theme-editorial.ats .cv-ed{text-align:start}
.theme-editorial.ats .cv-pairs li{margin-bottom:.25em}
`,
};
