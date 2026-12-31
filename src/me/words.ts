import type { L } from '../data/lang';

/* Words that stand on more than one of these pages, so that they cannot say
   different things. */

export const LOOKING: L = {
  en: 'UX and AI product design roles in Germany: up to 20 hours a week now, full-time from June 2027. I live in Siegen and am happy to relocate.',
  de: 'Stellen in UX und AI Product Design in Deutschland: jetzt bis zu 20 Stunden pro Woche, Vollzeit ab Juni 2027. Ich wohne in Siegen und ziehe für die Stelle um.',
};

/** the full names of the degrees */
export const DEGREE: Record<string, L> = {
  'BCA Computer Science': { en: 'Bachelor of Computer Applications (BCA), Computer Science', de: 'Bachelor of Computer Applications (BCA), Informatik' },
};

/* ── the projects of the CV ─────────────────────────────────────────────────
   A CV travels alone, without the page that explains a project. So a project
   has its own switch here: set `cv: true`, then run tools/cv-pdf.mjs. */
export interface CvProject { cv: boolean; name?: L; kind: L; text: L }
export const CV_PROJECTS: Record<string, CvProject> = {
  zeiss: {
    cv: true, name: { en: 'Ear viewer', de: 'HNO-Viewer' }, kind: { en: 'ZEISS Medical Technology, UX internship 2024', de: 'ZEISS Medical Technology, UX-Praktikum 2024' },
    text: { en: 'A screen for ear doctors. One slider moves the image and the mark on the chart together. Six prototypes, each followed by interviews with doctors and an internal test.', de: 'Ein Regler bewegt das Bild und die Marke auf der Kurve gemeinsam. Sechs Prototypen, je mit Arztinterviews und einem internen Test.' },
  },
  'grey-button': {
    cv: true, name: { en: 'Grey button', de: 'Grauer Knopf' }, kind: { en: 'Own project, 2026', de: 'Eigenes Projekt, 2026' },
    text: { en: 'A blocked button that says what is missing, where, and who can do it. Runs in the browser, not yet used by people who write bills.', de: 'Ein gesperrter Knopf, der sagt, was fehlt, wo es fehlt und wer es tun kann. Läuft im Browser, noch nicht von Menschen benutzt, die Rechnungen schreiben.' },
  },
  studigo: {
    cv: true, name: { en: 'StudiGo', de: 'StudiGo' }, kind: { en: 'Universität Siegen, 2025', de: 'Universität Siegen, 2025' },
    text: { en: 'Why international students find German bureaucracy hard. Survey with 50 people, five interviews, journey map, concept test with five.', de: 'Deutsche Bürokratie für internationale Studierende: Umfrage mit 50, fünf Interviews, Konzepttest mit fünf.' },
  },
  foureyes: {
    cv: false, kind: { en: 'Concept, 2026', de: 'Konzept, 2026' },
    text: { en: 'An AI prepares a payment, a person signs it. From published studies, not tested yet.', de: 'Eine KI bereitet eine Zahlung vor, ein Mensch gibt sie frei. Nach veröffentlichten Studien, noch nicht getestet.' },
  },
};
