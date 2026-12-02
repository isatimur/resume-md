// Engineer mono: a README for a person. JetBrains Mono for the name, section
// names, dates and skills; IBM Plex Sans for the prose. ISO dates, a terminal
// green accent, skills first.

const INK = '#0f1419';
const MUTED = '#5a6470';
const RULE = '#cfd6dd';
const GREEN = '#0b7a4f';
const MONO = '"JetBrains Mono","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans Mono","SFMono-Regular",Menlo,Consolas,monospace';
const SANS = '"IBM Plex Sans","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans","Helvetica Neue",Arial,sans-serif';

export default {
  id: 'mono',
  label: 'Engineer mono',
  mood: 'A README for a person: monospace headings and dates, clean sans text, skills first. Precise.',
  kind: 'mono',
  fonts: ['JetBrains+Mono:ital,wght@0,400..800;1,400', 'IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400'],
  base: 9.6,
  pad: { t: 14, x: 15, b: 12 },
  order: ['summary', 'skills', 'work', 'projects', 'education', 'publications', 'certificates', 'awards', 'volunteer', 'languages', 'interests', 'references'],
  dateStyle: 'iso',
  css: `
.theme-mono{color:${INK};font-family:${SANS}}
.theme-mono .cv{line-height:1.42}
.theme-mono .cv-head{padding:.15em 0 calc(var(--air)*.95em);border-bottom:.3mm solid ${INK}}
.theme-mono .cv-name{font-family:${MONO};font-size:2.45em;line-height:1.05;font-weight:800;letter-spacing:-.045em}
.theme-mono .cv-label{margin-top:.35em;font-family:${MONO};font-size:1.02em;font-weight:500;color:${GREEN};letter-spacing:-.01em}
.theme-mono .cv-contact{margin-top:.7em;font-family:${MONO};font-size:.82em;color:${MUTED};display:flex;flex-wrap:wrap;gap:.15em .1em}
.theme-mono .cv-contact .cv-sep{color:${RULE}}
.theme-mono .cv-contact a{color:${INK}}
.theme-mono .cv-sec{margin-top:calc(var(--air)*1.05em)}
.theme-mono .cv-h{display:flex;align-items:center;gap:.6em;margin-bottom:calc(var(--air)*.5em);font-family:${MONO};font-size:.9em;font-weight:700;letter-spacing:.01em;text-transform:lowercase}
.theme-mono .cv-h::before{content:"";flex:none;width:.6em;height:.6em;background:${GREEN}}
.theme-mono .cv-h::after{content:"";flex:1;border-top:.3mm dashed ${RULE}}
.theme-mono .cv-entry+.cv-entry{margin-top:calc(var(--air)*.8em)}
.theme-mono .cv-eh{display:grid;grid-template-columns:1fr auto;column-gap:1em;align-items:baseline}
.theme-mono .cv-et{grid-column:1;font-size:1.05em;font-weight:600;line-height:1.25}
.theme-mono .cv-eo{grid-column:1;grid-row:2;color:${INK}}
.theme-mono .cv-org{font-weight:500;color:${GREEN}}
.theme-mono .cv-place,.theme-mono .cv-eo .cv-sep{color:${MUTED}}
.theme-mono .cv-ed{grid-column:2;grid-row:1;font-family:${MONO};font-size:.84em;color:${MUTED};white-space:nowrap;text-align:end}
.theme-mono .cv-es{margin-top:.25em}
.theme-mono .cv-eb{margin-top:.3em}
.theme-mono .cv-eb li{position:relative;padding-inline-start:1.15em}
.theme-mono .cv-eb li+li{margin-top:.16em}
.theme-mono .cv-eb li::before{content:"";position:absolute;inset-inline-start:.1em;top:.66em;width:.55em;border-top:.35mm solid ${GREEN}}
.theme-mono .cv-en{margin-top:.3em;font-family:${MONO};font-size:.8em;color:${MUTED}}
.theme-mono .cv-p+.cv-p{margin-top:.5em}
.theme-mono .cv-sec-summary .cv-p{font-size:1.04em}
.theme-mono .cv-pairs{display:grid;grid-template-columns:max-content 1fr;gap:.32em 1.2em}
.theme-mono .cv-pairs li{display:contents}
.theme-mono .cv-pk{font-family:${MONO};font-size:.88em;font-weight:700;padding-top:.08em}
.theme-mono .cv-pl{font-weight:400;color:${MUTED}}
.theme-mono .cv-pc{display:none}
.theme-mono .cv-pv{color:${INK}}
.theme-mono .cv-pubs{counter-reset:pub}
.theme-mono .cv-pub{position:relative;padding-inline-start:2.4em;counter-increment:pub}
.theme-mono .cv-pub+.cv-pub{margin-top:.4em}
.theme-mono .cv-pub::before{content:counter(pub);position:absolute;inset-inline-start:0;font-family:${MONO};font-size:.85em;color:${GREEN}}
.theme-mono .cv-self{font-weight:700}
.theme-mono.ats .cv-pairs{display:block}
.theme-mono.ats .cv-pairs li{display:block;margin-top:.2em}
.theme-mono.ats .cv-pc{display:inline}
.theme-mono.ats .cv-ed{text-align:start}
`,
};
