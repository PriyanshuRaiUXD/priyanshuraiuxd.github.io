import type { L } from './projects';

/* Identity and CV facts. Source: the current CV (2026-11). Kept short on
   purpose: the work samples do the talking. */

export const PROFILE = {
  name: 'Priyanshu Rai',
  statement: {
    en: 'I design software for expert users and test it with them.',
    de: 'Ich gestalte Software für Fachanwender und teste sie mit ihnen.',
  } as L,
  facts: {
    en: 'M.Sc. Human-Computer Interaction at Universität Siegen. Before that, clinical imaging software at ZEISS Medical Technology in Munich.',
    de: 'M.Sc. Human-Computer Interaction an der Universität Siegen. Davor klinische Bildgebungssoftware bei ZEISS Medical Technology in München.',
  } as L,
  about: {
    en: 'I moved from Pune to Siegen in 2023. Since then: a master’s in Human-Computer Interaction, six months inside clinical software at ZEISS, and a study of the bureaucracy I was going through myself.',
    de: '2023 bin ich von Pune nach Siegen gezogen. Seitdem: ein Master in Human-Computer Interaction, sechs Monate in klinischer Software bei ZEISS und eine Studie über die Bürokratie, die ich selbst gerade durchlief.',
  } as L,
  availability: {
    en: 'Open to UX roles in Germany',
    de: 'Offen für UX-Stellen in Deutschland',
  } as L,
  email: 'anshurai5432@gmail.com',
  /* slug as on every CV and on the live site (was written with a hyphen here until 2026-12-06) */
  linkedin: 'https://www.linkedin.com/in/priyanshurai-4531001a0/',
  /* Siegen, city centre */
  coords: { lat: 50.8748, lon: 8.0243 },
};

export interface Station { period: string; role: L; org: string }

export const STATIONS: Station[] = [
  { period: 'Since 2023', role: { en: 'M.Sc. Human-Computer Interaction', de: 'M.Sc. Human-Computer Interaction' }, org: 'Universität Siegen' },
  { period: '2024', role: { en: 'UX Designer Intern', de: 'UX Designer (Praktikum)' }, org: 'ZEISS Medical Technology, München' },
  { period: '2023', role: { en: 'Support Engineer, CRM and automation', de: 'Support Engineer, CRM und Automatisierung' }, org: 'Screen Magic Media' },
  { period: '2022–23', role: { en: 'UX Designer & Team Lead', de: 'UX Designer & Teamleitung' }, org: 'Ozibook' },
  { period: '2021–22', role: { en: 'Freelance UX Designer', de: 'Freiberuflicher UX Designer' }, org: 'India' },
];

export const CAPABILITIES: L[] = [
  { en: 'User-centred design', de: 'Nutzerzentrierte Gestaltung' },
  { en: 'Information architecture', de: 'Informationsarchitektur' },
  { en: 'Complex workflows', de: 'Komplexe Arbeitsabläufe' },
  { en: 'Design systems', de: 'Designsysteme' },
  { en: 'Usability testing', de: 'Usability-Tests' },
  { en: 'Accessibility', de: 'Barrierefreiheit' },
  { en: 'Prototyping in code', de: 'Prototyping im Code' },
  { en: 'React, TypeScript, WebGL', de: 'React, TypeScript, WebGL' },
];

export const LANGUAGES: L[] = [
  { en: 'English C2', de: 'Englisch C2' },
  { en: 'German A1, working towards B1', de: 'Deutsch A1, auf dem Weg zu B1' },
  { en: 'Hindi native', de: 'Hindi Muttersprache' },
];
