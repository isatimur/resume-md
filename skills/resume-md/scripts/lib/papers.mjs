// Paper sizes in millimetres, portrait. A CV prints on A4 or US Letter.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

/** A CV is one or two pages. More than two: cut text instead. */
export const PAGE_COUNTS = [1, 2];
export const DEFAULT_PAGES = 1;
