import type { L } from './lang';

/* Name, address and a few facts that stand on more than one page. */

export const PROFILE = {
  name: 'Priyanshu Rai',
  availability: {
    en: 'Looking for a UX role in Germany: up to 20 hours a week now, full-time from June 2027',
    de: 'Ich suche eine UX-Stelle in Deutschland: jetzt bis zu 20 Stunden pro Woche, Vollzeit ab Juni 2027',
  } as L,
  email: 'priyanshurai5432@gmail.com',
  linkedin: 'https://www.linkedin.com/in/priyanshu-rai-4531001a0/',
};

/** the work of these months: this one quiet line and nothing more, wherever it stands (first screen, strip, "All projects", About) */
export const THESIS = 'Until June 2027 I am also writing my master’s thesis. It is about how people work with AI.';

export const LANGUAGES: L[] = [
  { en: 'English C2', de: 'Englisch C2' },
  { en: 'German A1, working towards B1', de: 'Deutsch A1, auf dem Weg zu B1' },
  { en: 'Hindi native', de: 'Hindi Muttersprache' },
];
