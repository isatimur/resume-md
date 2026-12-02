// Accent column: bold and creative. A full-height cobalt column holds the
// section names in white; Bricolage Grotesque sets a huge name; Hanken Grotesk
// carries the text. Each section is one row, so the column reads in order.
// The column repeats on every printed page.

const INK = '#101114';
const SOFT = '#55585f';
const COBALT = '#2135e8';
const LIME = '#d4ff3a';
const COL = '50mm';
const DISPLAY = '"Bricolage Grotesque","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans","Avenir Next","Helvetica Neue",Arial,sans-serif';
const SANS = '"Hanken Grotesk","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans","Helvetica Neue",Arial,sans-serif';

export default {
  id: 'accent',
  label: 'Accent column',
  mood: 'Bold and creative: a cobalt column for section names, a huge expressive name. Made to be remembered.',
  kind: 'sans',
  fonts: ['Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800', 'Hanken+Grotesk:ital,wght@0,400..700;1,400'],
  base: 9.8,
  pad: { t: 15, x: 0, b: 13 },
  order: ['summary', 'work', 'projects', 'education', 'awards', 'publications', 'certificates', 'volunteer', 'skills', 'languages', 'interests', 'references'],
  dateStyle: 'month',
  css: `
.theme-accent{color:${INK};font-family:${SANS}}
.theme-accent::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:0;width:${COL};background:${COBALT}}
@media print{.theme-accent::before{position:fixed}}
.theme-accent .cv{line-height:1.4}
.theme-accent .cv-head,.theme-accent .cv-sec{display:grid;grid-template-columns:${COL} 1fr}
.theme-accent .cv-head>*,.theme-accent .cv-sec>*{grid-column:2;padding-inline:8mm 15mm}
.theme-accent .cv-head{padding-bottom:calc(var(--air)*1.2em)}
.theme-accent .cv-name{font-family:${DISPLAY};font-size:3.3em;line-height:.92;font-weight:800;letter-spacing:-.03em;word-spacing:.06em;font-variation-settings:"opsz" 96,"wdth" 92}
.theme-accent .cv-label{margin-top:.45em;font-family:${DISPLAY};font-size:1.3em;line-height:1.15;font-weight:600;color:${COBALT};letter-spacing:-.01em}
.theme-accent .cv-contact{margin-top:.75em;font-size:.88em;color:${SOFT};display:flex;flex-wrap:wrap;column-gap:.15em}
.theme-accent .cv-contact .cv-sep{color:${COBALT}}
.theme-accent .cv-sec{margin-top:calc(var(--air)*1.05em)}
.theme-accent .cv-h{break-after:auto;grid-column:1;grid-row:1;padding-inline:9mm 5mm;padding-top:.1em;color:#fff;font-family:${DISPLAY};font-size:1.08em;line-height:1.15;font-weight:700;letter-spacing:-.005em}
.theme-accent .cv-h::after{content:"";display:block;width:2.2em;height:.55mm;margin-top:.5em;background:${LIME}}
.theme-accent .cv-body{grid-row:1}
.theme-accent .cv-entry+.cv-entry{margin-top:calc(var(--air)*.85em)}
.theme-accent .cv-eh{display:grid;grid-template-columns:1fr auto;column-gap:1em;align-items:baseline}
.theme-accent .cv-et{grid-column:1;font-family:${DISPLAY};font-size:1.14em;font-weight:700;line-height:1.2;letter-spacing:-.01em}
.theme-accent .cv-eo{grid-column:1;grid-row:2}
.theme-accent .cv-org{font-weight:600;color:${COBALT}}
.theme-accent .cv-place,.theme-accent .cv-eo .cv-sep{color:${SOFT}}
.theme-accent .cv-ed{grid-column:2;grid-row:1;font-size:.8em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:${SOFT};white-space:nowrap;text-align:end}
.theme-accent .cv-es{margin-top:.25em}
.theme-accent .cv-eb{margin-top:.3em}
.theme-accent .cv-eb li{position:relative;padding-inline-start:1.05em}
.theme-accent .cv-eb li+li{margin-top:.16em}
.theme-accent .cv-eb li::before{content:"";position:absolute;inset-inline-start:.05em;top:.52em;width:.42em;height:.42em;border-radius:50%;background:${COBALT}}
.theme-accent .cv-en{margin-top:.25em;font-size:.88em;color:${SOFT}}
.theme-accent .cv-p+.cv-p{margin-top:.5em}
.theme-accent .cv-sec-summary .cv-p{font-size:1.1em;line-height:1.42}
.theme-accent .cv-pairs{display:flex;flex-direction:column;gap:.32em}
.theme-accent .cv-pk{font-weight:700}
.theme-accent .cv-pl{font-weight:400;color:${SOFT}}
.theme-accent .cv-pub{position:relative}
.theme-accent .cv-pub+.cv-pub{margin-top:.4em}
.theme-accent .cv-pt{font-weight:600}
.theme-accent .cv-self{font-weight:700;color:${COBALT}}
.theme-accent.ats{padding-inline:15mm}
.theme-accent.ats::before{width:5mm}
.theme-accent.ats .cv-head>*,.theme-accent.ats .cv-sec>*{padding-inline:0}
.theme-accent.ats .cv-h{color:${COBALT};padding:0;margin-bottom:.45em;font-size:1.12em}
.theme-accent.ats .cv-h::after{display:none}
.theme-accent.ats .cv-ed{text-align:start}
`,
};
