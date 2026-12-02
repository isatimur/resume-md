// Standard section names in each language. Hiring software looks for these
// words, so the defaults are the plain ones. meta.labels overrides any of them.

import { baseLang } from './text.mjs';

export const LABEL_KEYS = [
  'summary', 'work', 'volunteer', 'education', 'projects', 'publications', 'awards',
  'certificates', 'skills', 'languages', 'interests', 'references', 'present', 'courses',
];

export const LABELS = {
  en: {
    summary: 'Summary', work: 'Experience', volunteer: 'Volunteering', education: 'Education', projects: 'Projects',
    publications: 'Publications', awards: 'Awards', certificates: 'Certifications', skills: 'Skills', languages: 'Languages',
    interests: 'Interests', references: 'References', present: 'Present', courses: 'Courses',
  },
  ar: {
    summary: 'الملخص', work: 'الخبرة العملية', volunteer: 'العمل التطوعي', education: 'التعليم', projects: 'المشاريع',
    publications: 'المنشورات', awards: 'الجوائز', certificates: 'الشهادات المهنية', skills: 'المهارات', languages: 'اللغات',
    interests: 'الاهتمامات', references: 'المراجع', present: 'حتى الآن', courses: 'المقررات',
  },
  he: {
    summary: 'תקציר', work: 'ניסיון תעסוקתי', volunteer: 'התנדבות', education: 'השכלה', projects: 'פרויקטים',
    publications: 'פרסומים', awards: 'פרסים', certificates: 'תעודות', skills: 'כישורים', languages: 'שפות',
    interests: 'תחומי עניין', references: 'ממליצים', present: 'היום', courses: 'קורסים',
  },
  es: {
    summary: 'Resumen', work: 'Experiencia', volunteer: 'Voluntariado', education: 'Formación', projects: 'Proyectos',
    publications: 'Publicaciones', awards: 'Premios', certificates: 'Certificaciones', skills: 'Habilidades', languages: 'Idiomas',
    interests: 'Intereses', references: 'Referencias', present: 'Actualidad', courses: 'Cursos',
  },
  fr: {
    summary: 'Profil', work: 'Expérience', volunteer: 'Bénévolat', education: 'Formation', projects: 'Projets',
    publications: 'Publications', awards: 'Distinctions', certificates: 'Certifications', skills: 'Compétences', languages: 'Langues',
    interests: "Centres d'intérêt", references: 'Références', present: "Aujourd'hui", courses: 'Cours',
  },
  de: {
    summary: 'Profil', work: 'Berufserfahrung', volunteer: 'Ehrenamt', education: 'Ausbildung', projects: 'Projekte',
    publications: 'Publikationen', awards: 'Auszeichnungen', certificates: 'Zertifikate', skills: 'Kenntnisse', languages: 'Sprachen',
    interests: 'Interessen', references: 'Referenzen', present: 'heute', courses: 'Kurse',
  },
  pt: {
    summary: 'Resumo', work: 'Experiência', volunteer: 'Voluntariado', education: 'Formação', projects: 'Projetos',
    publications: 'Publicações', awards: 'Prémios', certificates: 'Certificações', skills: 'Competências', languages: 'Idiomas',
    interests: 'Interesses', references: 'Referências', present: 'Atual', courses: 'Disciplinas',
  },
};
export const LABEL_LANGS = Object.keys(LABELS);

/** Labels for a language, with meta.labels on top. Unknown languages use English. */
export function labelsFor(lang, overrides = {}) {
  const base = LABELS[baseLang(lang)] || LABELS.en;
  const out = { ...base };
  for (const [k, v] of Object.entries(overrides || {})) if (LABEL_KEYS.includes(k) && typeof v === 'string' && v.trim()) out[k] = v.trim();
  return out;
}

/** True when a label is one of the standard names in any language we know. */
export function isStandardLabel(key, text) {
  return Object.values(LABELS).some((set) => set[key] === text);
}
