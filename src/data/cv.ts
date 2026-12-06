import type { L } from './projects';

/* ═══ CV ════════════════════════════════════════════════════════════════════
   Base: hci-topics/portfolio/v11-sweep/cv/Priyanshu-Rai-CV.pdf (2026-11-20),
   the newest English CV on disk and the only general one whose ZEISS lines
   agree with the fixed facts (six prototypes, six alpha rounds, 25 sessions,
   no percentages). The Screen Magic Media line is from the SAP CV of
   2026-11-18 (job-hunt-germany/RUN8_2026-11-16/sap_bsux_cv).

   Changed against that file, and why:
     · thesis line: the file still names the medical-imaging topic; the site
       says what story.ts says (12/2026 to 06/2027, human-AI interaction)
     · "Looking for": no thesis project any more, the thesis is placed
     · selected work is the six projects of this site (the file also lists
       Habit Orchestrator, which has no case page here)
     · no phone number and no street address on a public page

   The German text is a translation of the English.                       */

export interface CvJob { period: string; role: L; org: L; points: L[] }

export const CV_PROFILE: L = {
  en: 'UX designer and AI product designer. I start with research, design the interaction, and build the prototype that gets tested. Six months at ZEISS Medical Technology on a diagnostic viewer and a livestream platform. Now finishing an MSc in Human-Computer Interaction, with a thesis on human-AI interaction.',
  de: 'UX Designer und AI Product Designer. Ich beginne mit Research, gestalte die Interaktion und baue den Prototyp, der getestet wird. Sechs Monate bei ZEISS Medical Technology an einem Diagnose-Viewer und einer Livestream-Plattform. Derzeit schließe ich den M.Sc. Human-Computer Interaction ab, mit einer Masterarbeit über Mensch-KI-Interaktion.',
};

export const CV_JOBS: CvJob[] = [
  {
    period: '02/2024 – 08/2024',
    role: { en: 'UX Designer Intern', de: 'UX Designer (Praktikum)' },
    org: { en: 'ZEISS Medical Technology, Munich, Germany', de: 'ZEISS Medical Technology, München' },
    points: [
      {
        en: 'Designed the viewer for an ENT diagnostic device. One exam is 320 images per ear, each at a slightly different frequency, plus a mobility chart. I linked them, so one gesture moves the image, the frequency and the chart marker together.',
        de: 'Den Viewer für ein HNO-Diagnosegerät gestaltet. Eine Untersuchung besteht aus 320 Bildern pro Ohr, jedes bei leicht anderer Frequenz, dazu eine Mobilitätskurve. Ich habe sie verknüpft: Eine Geste bewegt Bild, Frequenz und Kurvenmarke gemeinsam.',
      },
      {
        en: 'Built six prototypes in six months, tested in six internal alpha rounds and in interviews with doctors.',
        de: 'Sechs Prototypen in sechs Monaten gebaut, getestet in sechs internen Alpha-Runden und in Interviews mit Ärztinnen und Ärzten.',
      },
      {
        en: 'Designed a platform for joining a live stream from a microscope, for teaching and consulting, and took it through 25 usability sessions with real users.',
        de: 'Eine Plattform gestaltet, über die man einem Mikroskop-Livestream beitritt, für Lehre und Konsil, und sie durch 25 Usability-Sitzungen mit echten Nutzern geführt.',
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
    points: [{ en: 'Master’s thesis from 12/2026 to 06/2027, on human-AI interaction.', de: 'Masterarbeit von 12/2026 bis 06/2027, über Mensch-KI-Interaktion.' }],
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
  en: 'Open to UX and AI product design roles in Germany. Based in Siegen, and I relocate.',
  de: 'Offen für Stellen in UX und AI Product Design in Deutschland. Ich wohne in Siegen und ziehe um.',
};

export const CV_PDF = { en: '/Priyanshu-Rai-CV.pdf', de: '/Priyanshu-Rai-Lebenslauf.pdf' } as const;
