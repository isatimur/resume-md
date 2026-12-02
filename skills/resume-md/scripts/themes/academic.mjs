// Academic CV: the classic scholar's layout. EB Garamond throughout, the name
// in letter-spaced small capitals, years in a left margin column, numbered
// publications with the author's own name in bold. Education comes first.

const INK = '#17181a';
const SOFT = '#55575c';
const NAVY = '#1f3157';
const SERIF = '"EB Garamond","Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP","Noto Serif",Garamond,"Iowan Old Style","Palatino Linotype",Georgia,serif';
const YEARS = '24mm';

export default {
  id: 'academic',
  label: 'Classic academic',
  mood: 'The scholar\'s CV: Garamond, small capitals, years in the margin, numbered publications. Quiet authority.',
  kind: 'serif',
  fonts: ['EB+Garamond:ital,wght@0,400..800;1,400..800'],
  base: 10.8,
  pad: { t: 17, x: 19, b: 15 },
  order: ['summary', 'education', 'work', 'publications', 'awards', 'projects', 'certificates', 'skills', 'languages', 'volunteer', 'interests', 'references'],
  dateStyle: 'year',
  css: `
.theme-academic{color:${INK};font-family:${SERIF};font-variant-numeric:oldstyle-nums}
.theme-academic .cv{line-height:1.3}
.theme-academic .cv-head{text-align:center;padding-bottom:calc(var(--air)*.75em);border-bottom:.25mm solid ${INK}}
.theme-academic .cv-name{font-size:2.25em;line-height:1.1;font-weight:500;letter-spacing:.07em;font-variant-caps:small-caps}
.theme-academic .cv-label{margin-top:.15em;font-size:1.08em;font-style:italic;color:${SOFT}}
.theme-academic .cv-contact{margin-top:.45em;font-size:.92em;font-variant-numeric:lining-nums}
.theme-academic .cv-contact .cv-sep{color:${SOFT}}
.theme-academic .cv-sec{margin-top:calc(var(--air)*1em)}
.theme-academic .cv-h{margin-bottom:calc(var(--air)*.45em);padding-bottom:.12em;border-bottom:.2mm solid #b9bbc0;font-size:1.12em;font-weight:500;letter-spacing:.09em;font-variant-caps:small-caps;color:${NAVY}}
.theme-academic .cv-entry{display:grid;grid-template-columns:${YEARS} 1fr;column-gap:4mm}
.theme-academic .cv-entry+.cv-entry{margin-top:calc(var(--air)*.6em)}
.theme-academic .cv-eh{display:contents}
.theme-academic .cv-et{grid-column:2;grid-row:1;font-weight:600}
.theme-academic .cv-eo{grid-column:2;grid-row:2}
.theme-academic .cv-org{font-style:italic}
.theme-academic .cv-place,.theme-academic .cv-eo .cv-sep{color:${SOFT}}
.theme-academic .cv-ed{grid-column:1;grid-row:1 / span 2;align-self:start;padding-top:.05em;color:${SOFT};font-variant-numeric:oldstyle-nums tabular-nums}
.theme-academic .cv-ec{grid-column:2}
.theme-academic .cv-es{margin-top:.15em}
.theme-academic .cv-eb{margin-top:.15em}
.theme-academic .cv-eb li{position:relative;padding-inline-start:1em}
.theme-academic .cv-eb li::before{content:"";position:absolute;inset-inline-start:.2em;top:.62em;width:.25em;height:.25em;border-radius:50%;background:${INK}}
.theme-academic .cv-en{margin-top:.1em;font-style:italic;color:${SOFT}}
.theme-academic .cv-p+.cv-p{margin-top:.45em}
.theme-academic .cv-sec-summary .cv-p{font-size:1.02em}
.theme-academic .cv-pubs{counter-reset:pub}
.theme-academic .cv-pub{position:relative;padding-inline-start:calc(${YEARS} + 4mm);counter-increment:pub}
.theme-academic .cv-pub+.cv-pub{margin-top:.38em}
.theme-academic .cv-pub::before{content:"[" counter(pub) "]";position:absolute;inset-inline-start:0;color:${SOFT};font-variant-numeric:lining-nums}
.theme-academic .cv-pt{font-style:italic}
.theme-academic .cv-self{font-weight:700}
.theme-academic .cv-pp{color:${SOFT}}
.theme-academic .cv-pairs li{padding-inline-start:calc(${YEARS} + 4mm)}
.theme-academic .cv-pairs li+li{margin-top:.2em}
.theme-academic .cv-pk{font-style:italic}
.theme-academic .cv-pl{color:${SOFT}}
.theme-academic.ats .cv-entry{display:block}
.theme-academic.ats .cv-eh{display:flex}
.theme-academic.ats .cv-pub,.theme-academic.ats .cv-pairs li{padding-inline-start:2.2em}
.theme-academic.ats .cv-pairs li{padding-inline-start:0}
`,
};
