// Swiss: an International Typographic Style grid. One grotesk in many weights,
// a heavy name, a hairline under each section, section names in a narrow left
// column, one signal-red accent. All sizes are in em of the body size.

const INK = '#111111';
const GREY = '#62636a';
const RED = '#e1251b';
const SANS = '"Schibsted Grotesk","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans","Helvetica Neue",Arial,sans-serif';

export default {
  id: 'swiss',
  label: 'Swiss grid',
  mood: 'A strict grid, one grotesk, a heavy name and one red accent. Clear and confident.',
  kind: 'sans',
  fonts: ['Schibsted+Grotesk:ital,wght@0,400..900;1,400..900'],
  base: 9.8,
  pad: { t: 15, x: 15, b: 13 },
  order: ['summary', 'work', 'projects', 'education', 'publications', 'certificates', 'awards', 'volunteer', 'skills', 'languages', 'interests', 'references'],
  dateStyle: 'month',
  css: `
.theme-swiss{color:${INK};font-family:${SANS};font-feature-settings:"tnum" 0}
.theme-swiss .cv{line-height:1.38}
.theme-swiss .cv-head{display:grid;grid-template-columns:31mm 1fr;column-gap:6mm;padding-bottom:calc(var(--air)*1.1em);border-bottom:.9mm solid ${INK};margin-bottom:calc(var(--air)*.2em)}
.theme-swiss .cv-name{grid-column:1/-1;font-size:3.05em;line-height:.94;font-weight:800;letter-spacing:-.035em}
.theme-swiss .cv-label{grid-column:2;margin-top:.5em;font-size:1.22em;line-height:1.2;font-weight:500;color:${RED};letter-spacing:-.01em}
.theme-swiss .cv-contact{grid-column:2;margin-top:.55em;font-size:.88em;color:${GREY};display:flex;flex-wrap:wrap;column-gap:.2em}
.theme-swiss .cv-contact .cv-sep{color:${RED}}
.theme-swiss .cv-sec{display:grid;grid-template-columns:31mm 1fr;column-gap:6mm;padding-top:calc(var(--air)*.75em);margin-top:calc(var(--air)*.75em);border-top:.25mm solid ${INK}}
.theme-swiss .cv-head+.cv-sec{border-top:0;margin-top:0}
.theme-swiss .cv-h{break-after:auto;font-size:.76em;font-weight:700;text-transform:uppercase;letter-spacing:.09em;line-height:1.6}
.theme-swiss .cv-entry+.cv-entry{margin-top:calc(var(--air)*.85em)}
.theme-swiss .cv-eh{display:grid;grid-template-columns:1fr auto;column-gap:1em;align-items:baseline}
.theme-swiss .cv-et{grid-column:1;font-size:1.04em;font-weight:700;letter-spacing:-.01em;line-height:1.25}
.theme-swiss .cv-eo{grid-column:1;grid-row:2}
.theme-swiss .cv-org{font-weight:500}
.theme-swiss .cv-place,.theme-swiss .cv-eo .cv-sep{color:${GREY}}
.theme-swiss .cv-ed{grid-column:2;grid-row:1;font-size:.86em;color:${GREY};font-variant-numeric:tabular-nums;white-space:nowrap;text-align:end}
.theme-swiss .cv-es{margin-top:.25em}
.theme-swiss .cv-eb{margin-top:.3em}
.theme-swiss .cv-eb li{position:relative;padding-inline-start:1.05em}
.theme-swiss .cv-eb li+li{margin-top:.18em}
.theme-swiss .cv-eb li::before{content:"";position:absolute;inset-inline-start:.1em;top:.58em;width:.36em;height:.36em;background:${RED}}
.theme-swiss .cv-en{margin-top:.25em;font-size:.88em;color:${GREY}}
.theme-swiss .cv-p+.cv-p{margin-top:.5em}
.theme-swiss .cv-sec-summary .cv-p{font-size:1.06em;line-height:1.42;letter-spacing:-.005em}
.theme-swiss .cv-pairs{display:grid;grid-template-columns:1fr 1fr;gap:.35em 1.4em}
.theme-swiss .cv-pairs li{break-inside:avoid}
.theme-swiss .cv-pk{font-weight:700}
.theme-swiss .cv-pl{font-weight:400;color:${GREY}}
.theme-swiss .cv-pubs{counter-reset:pub}
.theme-swiss .cv-pub{position:relative;padding-inline-start:1.9em;counter-increment:pub}
.theme-swiss .cv-pub+.cv-pub{margin-top:.4em}
.theme-swiss .cv-pub::before{content:counter(pub);position:absolute;inset-inline-start:0;font-weight:700;color:${RED};font-variant-numeric:tabular-nums}
.theme-swiss .cv-self{font-weight:700}
.theme-swiss .cv-pt{font-weight:500}
.theme-swiss.ats .cv-head{border-bottom-width:.5mm}
.theme-swiss.ats .cv-label,.theme-swiss.ats .cv-contact{margin-top:.4em}
.theme-swiss.ats .cv-h{margin-bottom:.45em;font-size:.86em}
.theme-swiss.ats .cv-ed{text-align:start}
.theme-swiss.ats .cv-pairs li+li{margin-top:.25em}
`,
};
