import type { L } from './projects';

/* ═══ THE ABOUT STORY ═══════════════════════════════════════════════════════
   Six short chapters in the first person. Every sentence is a fact from the
   CV or the case studies: no scenes, no feelings and no dates were added.
   Where a chapter is thin, it is waiting for his own words.

   Each chapter also says where the earth should look while it is read. */

export type PlaceId = 'pune' | 'siegen' | 'munich';

export interface Place { id: PlaceId; lat: number; lon: number; name: L; side: 'left' | 'right' }

export const PLACES: Place[] = [
  { id: 'pune', lat: 18.52, lon: 73.86, name: { en: 'Pune', de: 'Pune' }, side: 'right' },
  { id: 'siegen', lat: 50.87, lon: 8.02, name: { en: 'Siegen', de: 'Siegen' }, side: 'left' },
  { id: 'munich', lat: 48.14, lon: 11.58, name: { en: 'Munich', de: 'München' }, side: 'right' },
];

export interface Chapter {
  year: string;
  /** where the earth looks: a point, and how close */
  view: { lat: number; lon: number; zoom: number };
  /** the place he is at in this chapter */
  at: PlaceId;
  text: L;
}

export const CHAPTERS: Chapter[] = [
  {
    year: '2020', at: 'pune', view: { lat: 19, lon: 76, zoom: 1.35 },
    text: {
      en: 'Pune is where this starts. I studied computer science there from 2020 to 2022. In September 2021, while I was still a student, I began freelancing as a UX designer. I kept at it until November 2022.',
      de: 'In Pune fängt das hier an. Dort habe ich von 2020 bis 2022 Informatik studiert. Im September 2021, noch als Student, habe ich angefangen, freiberuflich als UX Designer zu arbeiten. Das habe ich bis November 2022 gemacht.',
    },
  },
  {
    year: '2022', at: 'pune', view: { lat: 24, lon: 66, zoom: 1 },
    text: {
      en: 'In December 2022 I joined Ozibook as a UX designer and team lead. The job was remote and lasted three months. From June to October 2023 I was a support engineer at Screen Magic Media, for CRM tools: Salesforce and Zoho.',
      de: 'Im Dezember 2022 kam ich als UX Designer und Teamleiter zu Ozibook. Die Stelle war remote und dauerte drei Monate. Von Juni bis Oktober 2023 war ich Support Engineer bei Screen Magic Media, für CRM-Werkzeuge: Salesforce und Zoho.',
    },
  },
  {
    year: '2023', at: 'siegen', view: { lat: 31, lon: 43, zoom: 1 },
    text: {
      en: 'In 2023 I flew to Germany. In October I started a master’s in Human-Computer Interaction at Universität Siegen. The line from Pune to Siegen is 6,735 kilometres long.',
      de: '2023 bin ich nach Deutschland geflogen. Im Oktober habe ich an der Universität Siegen den Master in Human-Computer Interaction begonnen. Die Linie von Pune nach Siegen ist 6.735 Kilometer lang.',
    },
  },
  {
    year: '2024', at: 'munich', view: { lat: 48.5, lon: 10.5, zoom: 1.5 },
    text: {
      en: 'From February to August 2024 I was a UX design intern at ZEISS Medical Technology in Munich. I worked on a viewer for ear examinations: 320 images per ear, moved by one control. I built six prototypes, and doctors tested them.',
      de: 'Von Februar bis August 2024 war ich UX-Design-Praktikant bei ZEISS Medical Technology in München. Ich habe an einem Viewer für Ohruntersuchungen gearbeitet: 320 Bilder pro Ohr, bewegt mit einem Regler. Ich habe sechs Prototypen gebaut, und Ärztinnen und Ärzte haben sie getestet.',
    },
  },
  {
    year: '2025', at: 'siegen', view: { lat: 49.5, lon: 9, zoom: 1.5 },
    text: {
      en: 'In 2025 I ran a study in Siegen about German paperwork for international students. It was research about the exact thing that was happening to me. Fifty students answered my survey and I interviewed five. Their lowest point was the wait after sending a form.',
      de: '2025 habe ich in Siegen eine Studie über deutsche Behördenformulare für internationale Studierende gemacht. Ich habe genau das erforscht, was mir selbst gerade passierte. Fünfzig Studierende haben meine Umfrage beantwortet, fünf habe ich interviewt. Ihr Tiefpunkt war das Warten nach dem Absenden.',
    },
  },
  {
    year: '2026', at: 'siegen', view: { lat: 50, lon: 12, zoom: 1.1 },
    text: {
      en: 'My German is at A1 and I am working towards B1. My master’s thesis runs from December 2026 to June 2027. It is about human-AI interaction. After that I want to work as a UX designer in Germany.',
      de: 'Mein Deutsch ist auf A1, ich arbeite auf B1 hin. Meine Masterarbeit läuft von Dezember 2026 bis Juni 2027. Sie handelt von Mensch-KI-Interaktion. Danach möchte ich als UX Designer in Deutschland arbeiten.',
    },
  },
];

/** The two moves, in the order they happened. `from` is the chapter index at
 *  which the line starts to draw; it is finished one chapter later. */
export const ROUTES: { a: PlaceId; b: PlaceId; from: number; lift: number }[] = [
  { a: 'pune', b: 'siegen', from: 1, lift: 0.11 },
  { a: 'siegen', b: 'munich', from: 2, lift: 0.003 },
];
