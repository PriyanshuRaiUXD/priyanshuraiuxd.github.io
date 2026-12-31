import type { L } from './lang';

/* The CV in English and German. The German text is a translation of the English. */

export interface CvJob { period: string; role: L; org: L; points: L[] }

export const CV_PROFILE: L = {
  en: 'UX designer. I start with research, design the interaction, and build the prototype that gets tested. Six months at ZEISS Medical Technology on a diagnostic viewer and a livestream platform. Now finishing an MSc in Human-Computer Interaction.',
  de: 'UX Designer. Ich beginne mit Research, gestalte die Interaktion und baue den Prototyp, der getestet wird. Sechs Monate bei ZEISS Medical Technology an einem Diagnose-Viewer und einer Livestream-Plattform. Derzeit schließe ich den M.Sc. Human-Computer Interaction ab.',
};

export const CV_JOBS: CvJob[] = [
  {
    period: '02/2024 – 08/2024',
    role: { en: 'UX Designer Intern', de: 'UX Designer (Praktikum)' },
    org: { en: 'ZEISS Medical Technology, Munich, Germany', de: 'ZEISS Medical Technology, München' },
    points: [
      {
        en: 'Designed the viewer for an ENT diagnostic device. One exam is 320 images per ear, each at a slightly different frequency, plus a mobility chart, a hearing test and a photo. I linked images and charts: one control moves the image, the frequency and the chart marker together.',
        de: 'Den Viewer für ein HNO-Diagnosegerät gestaltet. Eine Untersuchung besteht aus 320 Bildern pro Ohr, jedes bei leicht anderer Frequenz, dazu eine Mobilitätskurve, ein Hörtest und ein Foto. Ich habe Bilder und Kurven verknüpft: Ein Regler bewegt Bild, Frequenz und Kurvenmarke gemeinsam.',
      },
      {
        en: 'Built six prototypes in six months, each followed by interviews with doctors and an internal test round.',
        de: 'Sechs Prototypen in sechs Monaten gebaut, danach jeweils Interviews mit Ärztinnen und Ärzten und eine interne Testrunde.',
      },
      {
        en: 'Designed a platform for joining a live stream from a microscope, for teaching and consulting.',
        de: 'Eine Plattform gestaltet, über die man einem Mikroskop-Livestream beitritt, für Lehre und Konsil.',
      },
    ],
  },
  {
    period: '06/2023 – 10/2023',
    role: { en: 'Support Engineer', de: 'Support Engineer' },
    org: { en: 'Screen Magic Media', de: 'Screen Magic Media' },
    points: [
      {
        en: 'Supported CRM systems and automation tools (Salesforce, ZOHO) and improved user-support workflows.',
        de: 'CRM-Systeme und Automatisierungswerkzeuge (Salesforce, ZOHO) betreut und Abläufe im Nutzersupport verbessert.',
      },
    ],
  },
  {
    period: '12/2022 – 02/2023',
    role: { en: 'UX Designer and Team Lead', de: 'UX Designer und Teamleitung' },
    org: { en: 'Ozibook, remote', de: 'Ozibook, remote' },
    points: [
      { en: 'Led the design team: personas, user flows and information architecture.', de: 'Das Designteam geleitet: Personas, User Flows und Informationsarchitektur.' },
      {
        en: 'Set up the first shared design-system foundation and documentation standards the team had.',
        de: 'Die erste gemeinsame Designsystem-Grundlage und die ersten Dokumentationsstandards des Teams aufgebaut.',
      },
    ],
  },
  {
    period: '09/2021 – 11/2022',
    role: { en: 'Freelance UX Designer', de: 'Freiberuflicher UX Designer' },
    org: { en: 'Self-employed, India', de: 'Selbstständig, Indien' },
    points: [{ en: 'User research and interface design for client products.', de: 'User Research und Interface-Design für Kundenprodukte.' }],
  },
];

export const CV_EDUCATION: CvJob[] = [
  {
    period: '10/2023 –',
    role: { en: 'MSc Human-Computer Interaction', de: 'M.Sc. Human-Computer Interaction' },
    org: { en: 'Universität Siegen, Germany', de: 'Universität Siegen' },
    points: [{ en: 'Master’s thesis, 12/2026 to 06/2027, in progress, on human-AI interaction.', de: 'Masterarbeit, 12/2026 bis 06/2027, in Arbeit, über Mensch-KI-Interaktion.' }],
  },
  {
    period: '2020 – 2022',
    role: { en: 'BCA Computer Science', de: 'BCA Informatik' },
    org: { en: 'MIT Arts, Commerce and Science College, Pune, India', de: 'MIT Arts, Commerce and Science College, Pune, Indien' },
    points: [],
  },
];

export const CV_SKILLS: { k: L; v: L }[] = [
  {
    k: { en: 'Research', de: 'Research' },
    v: {
      en: 'User interviews, contextual inquiry, surveys, usability testing, journey mapping, affinity mapping, research design',
      de: 'Nutzerinterviews, Contextual Inquiry, Umfragen, Usability-Tests, Journey Mapping, Affinity Mapping, Studiendesign',
    },
  },
  {
    k: { en: 'Design', de: 'Design' },
    v: {
      en: 'Interaction design, information architecture, wireframing, prototyping, design systems, Figma',
      de: 'Interaktionsdesign, Informationsarchitektur, Wireframing, Prototyping, Designsysteme, Figma',
    },
  },
  {
    k: { en: 'AI', de: 'KI' },
    v: {
      en: 'AI product design, human-AI interaction, trust and oversight, EU AI Act Article 14',
      de: 'AI Product Design, Mensch-KI-Interaktion, Vertrauen und Aufsicht, EU-KI-Verordnung Artikel 14',
    },
  },
  {
    k: { en: 'Technical', de: 'Technik' },
    v: { en: 'HTML, CSS, JavaScript, prototypes that run in the browser', de: 'HTML, CSS, JavaScript, Prototypen, die im Browser laufen' },
  },
];

export const CV_LOOKING: L = {
  en: 'Open to UX and AI product design roles in Germany. Based in Siegen, happy to relocate.',
  de: 'Offen für Stellen in UX und AI Product Design in Deutschland. Ich wohne in Siegen und ziehe für die Stelle um.',
};

export const CV_PDF = { en: '/Priyanshu-Rai-CV.pdf', de: '/Priyanshu-Rai-Lebenslauf.pdf' } as const;
