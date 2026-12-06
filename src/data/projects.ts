/* ═══ PROJECT DATA ══════════════════════════════════════════════════════════
   Extracted from the live site (priyanshuraiuxd.github.io, source in
   content.js / archive.js / work.tsx) and the current CV.

   Facts: real numbers only. Where a count was never recorded, the copy
   says so. The ENT viewer on this site is a reconstruction by the author,
   not the ZEISS product.

   Writing rules, from the portfolio teardown of 2026-12-06:
     · every heading is a claim; the four headings alone give the argument
     · the answer comes first (`answer`), before any process
     · `question` is the user's question in the user's voice
     · `share` says in one precise line what Priyanshu did himself
     · about 40 to 50 words a screen, in sentences he would say aloud

   Every reader-facing string is a pair { en, de }.                        */

export type Lang = 'en' | 'de';
export type L = Readonly<Record<Lang, string>>;

export type ProjectId = 'ent' | 'studigo' | 'aitrust' | 'nexuspm' | 'shoppio' | 'wellnexus';

/** What stands behind the work. Decides the badge on every card. */
export type Standing = 'product' | 'research' | 'concept' | 'proposal';

export interface Metric {
  /** the figure exactly as it is on record */
  value: string;
  label: L;
  /** count: something that was done · measured: a result · open: not measured */
  kind: 'count' | 'measured' | 'open';
}

export interface Layer {
  tag: 'INPUT' | 'STATE' | 'LOGIC' | 'VIEW' | 'DATA' | 'OUTPUT';
  label: L;
}

export interface Pair { k: L; v: L }

export interface Project {
  id: ProjectId;
  /** URL segment. Unchanged from the live site so shared links keep working. */
  slug: string;
  code: string;
  year: string;
  standing: Standing;
  client: L;
  domain: L;
  name: string;
  /** the short name people say aloud; the first thing read on a card */
  short: string;
  /** the case in one claim */
  title: L;
  /** the user's question, in the user's words */
  question: L;
  /** answer first: what was designed and what stands behind it */
  answer: L;
  /** what Priyanshu did himself */
  share: L;
  role: L;
  period: L;
  methods: L;
  /** the evidence in a few words, shown beside the badge */
  evidence: L;
  /** grid span on the 12-column index (desktop) */
  span: 4 | 6 | 8;
  /** thumbnail architecture overlay: the system under the surface */
  layers: Layer[];
  /** X-Ray callout: the HCI decision behind the card */
  rationale: L;
  problem: { heading: L; body: L; frictions: L[] };
  system: { heading: L; body: L; constraints: Pair[] };
  sandbox: { heading: L; brief: L; note: L };
  impact: { heading: L; metrics: Metric[]; open: L };
  /** builds and prototypes that open directly; shown on the full reconstruction */
  links: { label: L; href: string }[];
}

export const STANDING_LABEL: Record<Standing, L> = {
  product: { en: 'Tested with users', de: 'Mit Nutzern getestet' },
  research: { en: 'Field research', de: 'Feldforschung' },
  concept: { en: 'Concept', de: 'Konzept' },
  proposal: { en: 'Proposal, not run', de: 'Entwurf, nicht durchgeführt' },
};

export const PROJECTS: Project[] = [
  /* ── P-01 · ZEISS ENT viewer ──────────────────────────────────────────── */
  {
    id: 'ent', slug: 'zeiss', code: 'P-01', year: '2024', standing: 'product', span: 8,
    client: { en: 'ZEISS Medical Technology', de: 'ZEISS Medical Technology' },
    domain: { en: 'Clinical imaging', de: 'Klinische Bildgebung' },
    name: 'ENT diagnostic viewer',
    short: 'ENT Viewer',
    title: { en: 'One drag moves the image, the frequency and the chart.', de: 'Ein Zug bewegt Bild, Frequenz und Kurve.' },
    question: { en: 'Which of these 320 images am I looking at?', de: 'Welches der 320 Bilder sehe ich gerade?' },
    answer: {
      en: 'I linked the device’s frequency control to its image stack and its mobility chart. Six prototypes, each tested with doctors and in an internal alpha round.',
      de: 'Ich habe die Frequenzsteuerung des Geräts mit dem Bildstapel und der Mobilitätskurve verknüpft. Sechs Prototypen, jeder mit Ärztinnen und Ärzten und in einer internen Alpha-Runde getestet.',
    },
    share: {
      en: 'Six-month internship. I built all six prototypes; doctors and colleagues from optometry tested them.',
      de: 'Sechs Monate Praktikum. Alle sechs Prototypen habe ich gebaut; getestet haben Ärzte und Kollegen aus der Optometrie.',
    },
    role: { en: 'UX Designer Intern', de: 'UX Designer (Praktikum)' },
    period: { en: '02/2024 to 08/2024, Munich', de: '02/2024 bis 08/2024, München' },
    methods: { en: 'Interviews with doctors, internal alpha rounds, prototyping', de: 'Interviews mit Ärzten, interne Alpha-Runden, Prototyping' },
    evidence: { en: '6 prototypes, 6 alpha rounds', de: '6 Prototypen, 6 Alpha-Runden' },
    layers: [
      { tag: 'INPUT', label: { en: 'one drag sets the frequency, 1 to 320', de: 'ein Zug setzt die Frequenz, 1 bis 320' } },
      { tag: 'STATE', label: { en: 'frequency index and ear side', de: 'Frequenzindex und Ohrseite' } },
      { tag: 'VIEW', label: { en: 'image, readout and chart marker', de: 'Bild, Anzeige und Kurvenmarke' } },
    ],
    rationale: {
      en: 'Three views of one sweep were keeping three positions. I gave them one state, so nobody has to match them by eye.',
      de: 'Drei Ansichten eines Durchlaufs hatten drei Positionen. Ich habe ihnen einen Zustand gegeben, damit niemand sie mit dem Auge abgleichen muss.',
    },
    problem: {
      heading: { en: 'The frequency control moved. The images stayed still.', de: 'Die Frequenzsteuerung bewegte sich. Die Bilder blieben stehen.' },
      body: {
        en: 'An exam is 320 images per ear, each taken at a slightly different frequency, plus a mobility chart. The control changed the frequency, and the images did not follow.',
        de: 'Eine Untersuchung besteht aus 320 Bildern pro Ohr, jedes bei leicht anderer Frequenz, dazu eine Mobilitätskurve. Die Steuerung änderte die Frequenz, die Bilder folgten nicht.',
      },
      frictions: [
        { en: 'Image and frequency had to be matched by eye', de: 'Bild und Frequenz mussten mit dem Auge abgeglichen werden' },
        { en: 'The chart had no mark for the current image', de: 'Die Kurve hatte keine Marke für das aktuelle Bild' },
        { en: 'Left and right ear look the same', de: 'Linkes und rechtes Ohr sehen gleich aus' },
      ],
    },
    system: {
      heading: { en: 'Four view modes read one frequency index.', de: 'Vier Ansichtsmodi lesen einen Frequenzindex.' },
      body: {
        en: 'Mobility, OCT, otoscopy and the motion composite share one state. Change the frequency in one and it changes in all four.',
        de: 'Mobilität, OCT, Otoskopie und die Bewegungs-Komposition teilen sich einen Zustand. Wer die Frequenz in einem Modus ändert, ändert sie in allen vier.',
      },
      constraints: [
        { k: { en: 'Data', de: 'Daten' }, v: { en: 'A stack indexed by frequency. There is no depth to scroll through.', de: 'Ein nach Frequenz indizierter Stapel. Es gibt keine Tiefe zum Durchblättern.' } },
        { k: { en: 'Always visible', de: 'Immer sichtbar' }, v: { en: 'The current frequency', de: 'Die aktuelle Frequenz' } },
        { k: { en: 'Never ambiguous', de: 'Nie mehrdeutig' }, v: { en: 'Which ear', de: 'Welches Ohr' } },
        { k: { en: 'Loop', de: 'Schleife' }, v: { en: 'Prototype, doctors, alpha round, next prototype', de: 'Prototyp, Ärzte, Alpha-Runde, nächster Prototyp' } },
      ],
    },
    sandbox: {
      heading: { en: 'Drag once. Three things move.', de: 'Einmal ziehen. Drei Dinge bewegen sich.' },
      brief: { en: 'Drag across the image. Then switch the link off and drag again.', de: 'Über das Bild ziehen. Dann die Verknüpfung ausschalten und noch einmal ziehen.' },
      note: { en: 'My reconstruction, drawn in a shader. It is not the ZEISS product and uses no patient data.', de: 'Meine Rekonstruktion, im Shader gezeichnet. Sie ist kein ZEISS-Produkt und nutzt keine Patientendaten.' },
    },
    impact: {
      heading: { en: 'Six prototypes in six months, each one tested.', de: 'Sechs Prototypen in sechs Monaten, jeder getestet.' },
      metrics: [
        { value: '6', label: { en: 'prototypes', de: 'Prototypen' }, kind: 'count' },
        { value: '6', label: { en: 'internal alpha rounds', de: 'interne Alpha-Runden' }, kind: 'count' },
        { value: '320', label: { en: 'images per ear on one control', de: 'Bilder pro Ohr an einem Regler' }, kind: 'count' },
        { value: '25', label: { en: 'usability sessions for a second product, a microscope live stream', de: 'Usability-Sitzungen für ein zweites Produkt, einen Mikroskop-Live-Stream' }, kind: 'count' },
      ],
      open: { en: 'No task times or error rates were collected in 2024, so I claim none.', de: 'Bearbeitungszeiten und Fehlerraten wurden 2024 nicht erhoben, also nenne ich keine.' },
    },
    links: [{ label: { en: 'Open the final prototype', de: 'Finalen Prototyp öffnen' }, href: '/ent-prototype.html' }],
  },

  /* ── P-02 · StudiGo ───────────────────────────────────────────────────── */
  {
    id: 'studigo', slug: 'studigo', code: 'P-02', year: '2025', standing: 'research', span: 4,
    client: { en: 'Universität Siegen', de: 'Universität Siegen' },
    domain: { en: 'Public-service UX', de: 'Verwaltungs-UX' },
    name: 'StudiGo',
    short: 'StudiGo',
    title: { en: 'Students leave official channels when nothing comes back.', de: 'Studierende verlassen offizielle Kanäle, wenn nichts zurückkommt.' },
    question: { en: 'I sent the form. Now what?', de: 'Ich habe das Formular abgeschickt. Und jetzt?' },
    answer: {
      en: 'I surveyed fifty international students and interviewed five. Their lowest point is the wait after submitting, and the concept all five testers chose was a status view.',
      de: 'Ich habe fünfzig internationale Studierende befragt und fünf interviewt. Ihr Tiefpunkt ist das Warten nach dem Absenden, und alle fünf Testpersonen wählten die Statusanzeige.',
    },
    share: {
      en: 'Four weeks. I planned the study, ran the interviews and did the analysis.',
      de: 'Vier Wochen. Ich habe die Studie geplant, die Interviews geführt und ausgewertet.',
    },
    role: { en: 'Research lead', de: 'Forschungsleitung' },
    period: { en: 'Four weeks, 2025', de: 'Vier Wochen, 2025' },
    methods: { en: 'Survey, interviews, concept test', de: 'Umfrage, Interviews, Konzepttest' },
    evidence: { en: 'n=50, 5 interviews', de: 'n=50, 5 Interviews' },
    layers: [
      { tag: 'DATA', label: { en: 'survey of 50, five interviews', de: 'Umfrage mit 50, fünf Interviews' } },
      { tag: 'LOGIC', label: { en: 'confidence at each stage', de: 'Zuversicht in jeder Phase' } },
      { tag: 'OUTPUT', label: { en: 'a status view for the wait', de: 'eine Statusanzeige für das Warten' } },
    ],
    rationale: {
      en: 'Confidence is lowest during the wait, so the design answers "where is my application" before it explains any word.',
      de: 'Die Zuversicht ist beim Warten am niedrigsten. Deshalb beantwortet der Entwurf zuerst „Wo ist mein Antrag“ und erklärt erst danach Begriffe.',
    },
    problem: {
      heading: { en: 'The hardest moment is the wait after submitting.', de: 'Der schwerste Moment ist das Warten nach dem Absenden.' },
      body: {
        en: 'The form is hard, and people still get through it. After they submit, nothing comes back, and that is when they ask a friend.',
        de: 'Das Formular ist schwer, und die Leute schaffen es trotzdem. Nach dem Absenden kommt nichts zurück, und dann fragen sie Freunde.',
      },
      frictions: [
        { en: '85% named unclear German terms as the biggest obstacle', de: '85 % nannten unklare deutsche Begriffe als größtes Hindernis' },
        { en: '78% felt anxious when submitting official forms', de: '78 % hatten Angst beim Einreichen amtlicher Formulare' },
        { en: '70% relied on friends and older students', de: '70 % verließen sich auf Freunde und höhere Semester' },
      ],
    },
    system: {
      heading: { en: 'Four themes, named only after the quotes were sorted.', de: 'Vier Themen, benannt erst nach dem Sortieren der Zitate.' },
      body: {
        en: 'I coded the interview quotes, grouped them in Miro and named the groups last. Naming first would have given me the themes I expected.',
        de: 'Ich habe die Interviewzitate codiert, in Miro gruppiert und die Gruppen zuletzt benannt. Hätte ich zuerst benannt, hätte ich die erwarteten Themen bekommen.',
      },
      constraints: [
        { k: { en: '1', de: '1' }, v: { en: 'Terms stay unclear even when translated', de: 'Begriffe bleiben auch übersetzt unklar' } },
        { k: { en: '2', de: '2' }, v: { en: 'After submitting, the process is a black box', de: 'Nach dem Absenden ist der Vorgang eine Blackbox' } },
        { k: { en: '3', de: '3' }, v: { en: 'Nobody has a picture of the whole process', de: 'Niemand hat ein Bild vom ganzen Ablauf' } },
        { k: { en: '4', de: '4' }, v: { en: 'Friends are the help desk that works', de: 'Freunde sind die Auskunft, die funktioniert' } },
      ],
    },
    sandbox: {
      heading: { en: 'Submit the same form twice.', de: 'Dasselbe Formular zweimal absenden.' },
      brief: { en: 'Tap a marked word. Then submit once into silence and once with a status.', de: 'Ein markiertes Wort antippen. Dann einmal ins Leere absenden und einmal mit Status.' },
      note: { en: 'I rebuilt the form for this page. The waiting times are made up.', de: 'Das Formular habe ich für diese Seite nachgebaut. Die Wartezeiten sind erfunden.' },
    },
    impact: {
      heading: { en: 'All five testers chose the status view.', de: 'Alle fünf Testpersonen wählten die Statusanzeige.' },
      metrics: [
        { value: '50', label: { en: 'survey responses', de: 'Umfrageantworten' }, kind: 'measured' },
        { value: '5', label: { en: 'interviews', de: 'Interviews' }, kind: 'measured' },
        { value: '5/5', label: { en: 'rated the status view most useful', de: 'bewerteten die Statusanzeige am höchsten' }, kind: 'measured' },
        { value: '3/5', label: { en: 'expected terms to be explained automatically', de: 'erwarteten automatisch erklärte Begriffe' }, kind: 'measured' },
      ],
      open: { en: 'The sample came mostly from one university. A test with five people shows a direction.', de: 'Die Stichprobe kam überwiegend von einer Universität. Ein Test mit fünf Personen zeigt eine Richtung.' },
    },
    links: [],
  },

  /* ── P-03 · AI trust proposal ─────────────────────────────────────────── */
  {
    id: 'aitrust', slug: 'aitrust', code: 'P-03', year: '2025', standing: 'proposal', span: 4,
    client: { en: 'Universität Siegen', de: 'Universität Siegen' },
    domain: { en: 'Human-AI interaction', de: 'Mensch-KI-Interaktion' },
    name: 'Invisible UX in AI assistants',
    short: 'AI Trust Study',
    title: { en: 'A trust rating cannot see over-reliance. A log can.', de: 'Eine Vertrauensbewertung sieht übermäßigen Verlass nicht. Ein Log schon.' },
    question: { en: 'Should I have checked that answer?', de: 'Hätte ich diese Antwort prüfen müssen?' },
    answer: {
      en: 'A study design that logs what people do with an AI answer: accept it, override it or hand it to a person. It has not been run.',
      de: 'Ein Studiendesign, das loggt, was Menschen mit einer KI-Antwort tun: annehmen, übersteuern oder an einen Menschen übergeben. Es wurde noch nicht durchgeführt.',
    },
    share: {
      en: 'I wrote the study design. There are no participants and no data.',
      de: 'Ich habe das Studiendesign geschrieben. Es gibt keine Teilnehmenden und keine Daten.',
    },
    role: { en: 'Research design', de: 'Forschungsdesign' },
    period: { en: 'Proposal', de: 'Entwurf' },
    methods: { en: 'Cohorts over time, S-TIAS trust scale, three explanation formats, behaviour log', de: 'Kohorten über Zeit, Vertrauensskala S-TIAS, drei Erklärformate, Verhaltenslog' },
    evidence: { en: 'n = 0', de: 'n = 0' },
    layers: [
      { tag: 'INPUT', label: { en: 'explanation format A, B or C', de: 'Erklärformat A, B oder C' } },
      { tag: 'DATA', label: { en: 'accept, override, hand off', de: 'annehmen, übersteuern, übergeben' } },
      { tag: 'OUTPUT', label: { en: 'reliance against correctness', de: 'Verlass gegen Richtigkeit' } },
    ],
    rationale: {
      en: 'A rating records how someone feels that day. A log records whether they accepted a wrong answer. The study uses the log.',
      de: 'Eine Bewertung hält fest, wie sich jemand an dem Tag fühlt. Ein Log hält fest, ob eine falsche Antwort angenommen wurde. Die Studie nutzt das Log.',
    },
    problem: {
      heading: { en: 'Asking people if they trust an AI measures their mood.', de: 'Wer fragt, ob Menschen einer KI vertrauen, misst ihre Stimmung.' },
      body: {
        en: 'The answer changes with the day and with the wording. The harm comes later, when someone accepts an answer they should have checked.',
        de: 'Die Antwort ändert sich mit dem Tag und der Formulierung. Der Schaden kommt später, wenn jemand eine Antwort annimmt, die er hätte prüfen müssen.',
      },
      frictions: [
        { en: 'A rating scale cannot record a missed check', de: 'Eine Skala kann eine ausgelassene Prüfung nicht festhalten' },
        { en: 'A voice assistant has no screen to show its state', de: 'Ein Sprachassistent hat keinen Bildschirm für seinen Zustand' },
      ],
    },
    system: {
      heading: { en: 'The study compares three ways of explaining an answer.', de: 'Die Studie vergleicht drei Arten, eine Antwort zu erklären.' },
      body: {
        en: 'The bar for human oversight is Article 14 of the EU AI Act. That is law, so the study measures against it.',
        de: 'Der Maßstab für menschliche Aufsicht ist Artikel 14 der EU-KI-Verordnung. Das ist Recht, also misst die Studie daran.',
      },
      constraints: [
        { k: { en: 'A', de: 'A' }, v: { en: 'The answer only', de: 'Nur die Antwort' } },
        { k: { en: 'B', de: 'B' }, v: { en: 'The answer and its confidence', de: 'Die Antwort und ihre Konfidenz' } },
        { k: { en: 'C', de: 'C' }, v: { en: 'The answer, its confidence and what was not checked', de: 'Die Antwort, ihre Konfidenz und was nicht geprüft wurde' } },
        { k: { en: 'Sample', de: 'Stichprobe' }, v: { en: '30 to 50 people planned, across accents and neurotypes. None recruited.', de: '30 bis 50 Personen geplant, über Akzente und Neurotypen hinweg. Niemand rekrutiert.' } },
      ],
    },
    sandbox: {
      heading: { en: 'Six answers. Some are wrong. What do you do?', de: 'Sechs Antworten. Einige sind falsch. Was tun Sie?' },
      brief: { en: 'Pick a format, then accept, override or hand off. The log records what you do.', de: 'Ein Format wählen, dann annehmen, übersteuern oder übergeben. Das Log hält fest, was Sie tun.' },
      note: { en: 'The only data here is yours. It stays in this tab.', de: 'Die einzigen Daten hier sind Ihre. Sie bleiben in diesem Tab.' },
    },
    impact: {
      heading: { en: 'Nothing has been measured yet.', de: 'Noch ist nichts gemessen.' },
      metrics: [
        { value: '0', label: { en: 'participants', de: 'Teilnehmende' }, kind: 'open' },
        { value: '3', label: { en: 'explanation formats specified', de: 'Erklärformate spezifiziert' }, kind: 'count' },
        { value: '30–50', label: { en: 'planned sample', de: 'geplante Stichprobe' }, kind: 'open' },
      ],
      open: { en: 'There is no result. Any percentage on this page would be invented.', de: 'Es gibt kein Ergebnis. Jede Prozentzahl auf dieser Seite wäre erfunden.' },
    },
    links: [],
  },

  /* ── P-04 · Nexus PM ──────────────────────────────────────────────────── */
  {
    id: 'nexuspm', slug: 'nexuspm', code: 'P-04', year: '2025', standing: 'concept', span: 8,
    client: { en: 'Self-directed', de: 'Eigeninitiative' },
    domain: { en: 'Enterprise project management', de: 'Enterprise-Projektmanagement' },
    name: 'Nexus PM',
    short: 'Nexus PM',
    title: { en: 'Every tool logs the past. The job is about the future.', de: 'Jedes Tool protokolliert die Vergangenheit. Die Arbeit betrifft die Zukunft.' },
    question: { en: 'Which project is about to go wrong?', de: 'Welches Projekt läuft als Nächstes schief?' },
    answer: {
      en: 'A concept for a project tool that forecasts risk and shows its reasons. Four weeks, built on interviews. Nothing shipped.',
      de: 'Ein Konzept für ein Projekt-Tool, das Risiken vorhersagt und seine Gründe zeigt. Vier Wochen, auf Interviews aufgebaut. Nichts wurde ausgeliefert.',
    },
    share: {
      en: 'Self-directed. The research, the interaction design and the Figma file are mine.',
      de: 'Eigeninitiative. Research, Interaktionsdesign und die Figma-Datei stammen von mir.',
    },
    role: { en: 'Research and interaction design', de: 'Research und Interaktionsdesign' },
    period: { en: 'Four weeks, 2025', de: 'Vier Wochen, 2025' },
    methods: { en: 'Interviews, competitive analysis, low-fidelity tests', de: 'Interviews, Wettbewerbsanalyse, Low-Fidelity-Tests' },
    evidence: { en: 'Qualitative only', de: 'Nur qualitativ' },
    layers: [
      { tag: 'DATA', label: { en: 'Jira, Slack and GitHub', de: 'Jira, Slack und GitHub' } },
      { tag: 'LOGIC', label: { en: 'risk forecast with its reasons', de: 'Risikoprognose mit Gründen' } },
      { tag: 'VIEW', label: { en: 'modular dashboard, simulator', de: 'modulares Dashboard, Simulator' } },
    ],
    rationale: {
      en: 'People ignore a risk score they cannot explain. So every forecast lists its reasons next to the number.',
      de: 'Einen Risikowert, den man nicht erklären kann, ignoriert man. Deshalb nennt jede Prognose ihre Gründe neben der Zahl.',
    },
    problem: {
      heading: { en: 'Jira, Asana and Monday.com all report what already happened.', de: 'Jira, Asana und Monday.com berichten alle, was schon geschehen ist.' },
      body: {
        en: 'A project manager is paid for what happens next. The two personas I designed for both want less on screen and disagree about what to remove.',
        de: 'Projektleitung wird für das bezahlt, was als Nächstes passiert. Die zwei Personas, für die ich entworfen habe, wollen beide weniger auf dem Bildschirm und sind uneins, was weg soll.',
      },
      frictions: [
        { en: 'Sarah runs five to seven projects and wants one number', de: 'Sarah führt fünf bis sieben Projekte und will eine Zahl' },
        { en: 'David leads eight people and wants to see who is overloaded', de: 'David leitet acht Personen und will sehen, wer überlastet ist' },
        { en: 'One fixed dashboard cannot serve both', de: 'Ein festes Dashboard kann nicht beiden dienen' },
      ],
    },
    system: {
      heading: { en: 'A forecast nobody believes is worse than none.', de: 'Eine Prognose, der niemand glaubt, ist schlechter als keine.' },
      body: {
        en: 'So every risk score shows its reasons. I wrote three rules before drawing a screen and checked each screen against them.',
        de: 'Deshalb zeigt jeder Risikowert seine Gründe. Ich habe drei Regeln aufgeschrieben, bevor ich einen Screen gezeichnet habe, und jeden Screen daran geprüft.',
      },
      constraints: [
        { k: { en: 'Data', de: 'Daten' }, v: { en: 'Jira, Slack and GitHub merged, noise left out', de: 'Jira, Slack und GitHub zusammengeführt, Rauschen weggelassen' } },
        { k: { en: 'Trust', de: 'Vertrauen' }, v: { en: 'Show why, next to what', de: 'Das Warum neben dem Was zeigen' } },
        { k: { en: 'Load', de: 'Last' }, v: { en: 'Readable in four minutes between meetings', de: 'Lesbar in vier Minuten zwischen zwei Terminen' } },
      ],
    },
    sandbox: {
      heading: { en: 'Move one person and read why the risk changes.', de: 'Eine Person verschieben und lesen, warum sich das Risiko ändert.' },
      brief: { en: 'Reorder the modules. Then take a person off a project.', de: 'Die Module umordnen. Dann eine Person von einem Projekt abziehen.' },
      note: { en: 'Sample data. The forecast is plain arithmetic, shown in full.', de: 'Beispieldaten. Die Prognose ist einfache Arithmetik, vollständig gezeigt.' },
    },
    impact: {
      heading: { en: 'Testing made the dashboard modular and the simulator smaller.', de: 'Die Tests machten das Dashboard modular und den Simulator kleiner.' },
      metrics: [
        { value: '2', label: { en: 'personas with opposite needs', de: 'Personas mit gegensätzlichem Bedarf' }, kind: 'count' },
        { value: '2', label: { en: 'changes after low-fidelity tests', de: 'Änderungen nach Low-Fidelity-Tests' }, kind: 'count' },
        { value: '4', label: { en: 'weeks', de: 'Wochen' }, kind: 'count' },
      ],
      open: { en: 'It is a concept. Nothing shipped, and I did not record how many people tested it.', de: 'Es ist ein Konzept. Nichts wurde ausgeliefert, und ich habe nicht festgehalten, wie viele Personen getestet haben.' },
    },
    links: [{ label: { en: 'Open the live prototype', de: 'Live-Prototyp öffnen' }, href: 'https://www.priyanshuux.com/Nexus_PM/' }],
  },

  /* ── P-05 · Shoppio ───────────────────────────────────────────────────── */
  {
    id: 'shoppio', slug: 'shoppio', code: 'P-05', year: '2025', standing: 'concept', span: 6,
    client: { en: 'Self-directed', de: 'Eigeninitiative' },
    domain: { en: 'Mobile commerce', de: 'Mobile Commerce' },
    name: 'Shoppio',
    short: 'Shoppio',
    title: { en: 'A furniture shop with fewer choices, on purpose.', de: 'Ein Möbelshop mit weniger Auswahl, mit Absicht.' },
    question: { en: 'How do I stop scrolling and pick one?', de: 'Wie höre ich auf zu scrollen und entscheide mich?' },
    answer: {
      en: 'A mobile furniture app that opens on collections and states material and size on every item. The Figma prototype runs from browsing to order.',
      de: 'Eine mobile Möbel-App, die mit Kollektionen beginnt und bei jedem Artikel Material und Maße nennt. Der Figma-Prototyp läuft vom Stöbern bis zur Bestellung.',
    },
    share: {
      en: 'Self-directed. Research, flows and interface are mine.',
      de: 'Eigeninitiative. Research, Abläufe und Interface stammen von mir.',
    },
    role: { en: 'End-to-end design', de: 'Design, durchgängig' },
    period: { en: '2025', de: '2025' },
    methods: { en: 'Surveys, competitive analysis, moderated tests', de: 'Umfragen, Wettbewerbsanalyse, moderierte Tests' },
    evidence: { en: 'Figma prototype', de: 'Figma-Prototyp' },
    layers: [
      { tag: 'DATA', label: { en: 'thousands of items', de: 'Tausende Artikel' } },
      { tag: 'LOGIC', label: { en: 'collections and plain filters', de: 'Kollektionen und klare Filter' } },
      { tag: 'VIEW', label: { en: 'material and size on every item', de: 'Material und Maße bei jedem Artikel' } },
    ],
    rationale: {
      en: 'More search does not help someone who cannot choose. Grouping does, so the app opens on collections.',
      de: 'Mehr Suche hilft niemandem, der sich nicht entscheiden kann. Gruppieren hilft, deshalb beginnt die App mit Kollektionen.',
    },
    problem: {
      heading: { en: 'Endless scrolling ends in an abandoned cart.', de: 'Endloses Scrollen endet im abgebrochenen Warenkorb.' },
      body: {
        en: 'With thousands of items, the shopper does the sorting. A photo does not show material or size, so comparing takes even longer.',
        de: 'Bei Tausenden Artikeln sortiert die Kundin selbst. Ein Foto zeigt weder Material noch Maße, also dauert das Vergleichen noch länger.',
      },
      frictions: [
        { en: 'Nothing is grouped', de: 'Nichts ist gruppiert' },
        { en: 'A photo hides material and size', de: 'Ein Foto verbirgt Material und Maße' },
      ],
    },
    system: {
      heading: { en: 'Every screen had to keep four promises.', de: 'Jeder Screen musste vier Zusagen halten.' },
      body: {
        en: 'I wrote them down first and checked each screen against them.',
        de: 'Ich habe sie zuerst aufgeschrieben und jeden Screen daran geprüft.',
      },
      constraints: [
        { k: { en: '1', de: '1' }, v: { en: 'Collections come before the catalogue', de: 'Kollektionen kommen vor dem Katalog' } },
        { k: { en: '2', de: '2' }, v: { en: 'Filters use words a shopper would use', de: 'Filter nutzen Wörter, die Kunden nutzen würden' } },
        { k: { en: '3', de: '3' }, v: { en: 'Material, size and reviews on every item', de: 'Material, Maße und Bewertungen bei jedem Artikel' } },
        { k: { en: '4', de: '4' }, v: { en: 'Prices people can pay', de: 'Preise, die man bezahlen kann' } },
      ],
    },
    sandbox: {
      heading: { en: 'A filter that shows the count before you choose.', de: 'Ein Filter, der die Trefferzahl vor der Auswahl zeigt.' },
      brief: { en: 'Pick a collection, a material and a price. Options with no results say so.', de: 'Kollektion, Material und Preis wählen. Optionen ohne Treffer sagen das.' },
      note: { en: 'Sample items written for this page.', de: 'Beispielartikel, für diese Seite geschrieben.' },
    },
    impact: {
      heading: { en: 'The prototype runs from browsing to order.', de: 'Der Prototyp läuft vom Stöbern bis zur Bestellung.' },
      metrics: [
        { value: '4', label: { en: 'promises every screen keeps', de: 'Zusagen, die jeder Screen hält' }, kind: 'count' },
        { value: '1', label: { en: 'full flow, browse to order', de: 'ganzer Ablauf, Stöbern bis Bestellung' }, kind: 'count' },
      ],
      open: { en: 'I ran surveys and moderated tests and published no counts, so I claim no result.', de: 'Ich habe Umfragen und moderierte Tests durchgeführt und keine Zahlen veröffentlicht, also behaupte ich kein Ergebnis.' },
    },
    links: [{ label: { en: 'Open the Figma prototype', de: 'Figma-Prototyp öffnen' }, href: 'https://www.figma.com/proto/UEgDrohOuqm186EKypHyiH/Shoppio?node-id=2-3492&starting-point-node-id=27%3A80' }],
  },

  /* ── P-06 · WellNexus ─────────────────────────────────────────────────── */
  {
    id: 'wellnexus', slug: 'wellnexus', code: 'P-06', year: '2025', standing: 'concept', span: 6,
    client: { en: 'Self-directed', de: 'Eigeninitiative' },
    domain: { en: 'Healthcare', de: 'Gesundheitswesen' },
    name: 'WellNexus',
    short: 'WellNexus',
    title: { en: 'A health app that keeps talking after the booking.', de: 'Eine Gesundheits-App, die nach der Buchung weiterspricht.' },
    question: { en: 'I have booked. What happens next?', de: 'Ich habe gebucht. Was passiert jetzt?' },
    answer: {
      en: 'A health-centre app structured around the visit: before, during and after. Two of the three stages are prototyped. No users have tested it.',
      de: 'Eine App für Gesundheitszentren, gegliedert nach dem Besuch: davor, währenddessen, danach. Zwei der drei Phasen sind als Prototyp gebaut. Niemand hat sie getestet.',
    },
    share: {
      en: 'Self-directed. Structure, flows, interface and prototype are mine.',
      de: 'Eigeninitiative. Struktur, Abläufe, Interface und Prototyp stammen von mir.',
    },
    role: { en: 'Product design', de: 'Produktdesign' },
    period: { en: 'Self-directed', de: 'Eigeninitiative' },
    methods: { en: 'Structure, flows, prototype', de: 'Struktur, Abläufe, Prototyp' },
    evidence: { en: 'Figma prototype', de: 'Figma-Prototyp' },
    layers: [
      { tag: 'STATE', label: { en: 'before, during, after', de: 'davor, währenddessen, danach' } },
      { tag: 'LOGIC', label: { en: 'each stage has a message', de: 'jede Phase hat eine Nachricht' } },
      { tag: 'VIEW', label: { en: 'empty, loading and error designed', de: 'Leer, Laden und Fehler gestaltet' } },
    ],
    rationale: {
      en: 'Booking already works in most health apps. The questions come before and after it, so the structure follows the visit.',
      de: 'Die Buchung funktioniert in den meisten Gesundheits-Apps. Die Fragen kommen davor und danach, deshalb folgt die Struktur dem Besuch.',
    },
    problem: {
      heading: { en: 'Most health apps go quiet once the booking is confirmed.', de: 'Die meisten Gesundheits-Apps verstummen, sobald die Buchung bestätigt ist.' },
      body: {
        en: 'Booking already works. The open questions come before the visit and after it.',
        de: 'Die Buchung funktioniert bereits. Die offenen Fragen kommen vor dem Besuch und danach.',
      },
      frictions: [
        { en: 'Before: what do I bring?', de: 'Davor: Was bringe ich mit?' },
        { en: 'During: how long is the wait?', de: 'Währenddessen: Wie lange warte ich?' },
        { en: 'After: what happens next?', de: 'Danach: Was passiert jetzt?' },
      ],
    },
    system: {
      heading: { en: 'The app follows the visit.', de: 'Die App folgt dem Besuch.' },
      body: {
        en: 'Each stage has a screen with something to say: what to bring, where to check in, what the results mean.',
        de: 'Jede Phase hat einen Screen, der etwas sagt: was mitzubringen ist, wo man sich anmeldet, was die Ergebnisse bedeuten.',
      },
      constraints: [
        { k: { en: 'Before', de: 'Davor' }, v: { en: 'Prototyped', de: 'Gebaut' } },
        { k: { en: 'During', de: 'Währenddessen' }, v: { en: 'Prototyped', de: 'Gebaut' } },
        { k: { en: 'After', de: 'Danach' }, v: { en: 'Specified only', de: 'Nur spezifiziert' } },
        { k: { en: 'States', de: 'Zustände' }, v: { en: 'Empty, loading, error', de: 'Leer, Laden, Fehler' } },
      ],
    },
    sandbox: {
      heading: { en: 'Force the states most concepts skip.', de: 'Die Zustände erzwingen, die den meisten Konzepten fehlen.' },
      brief: { en: 'Walk the booking, or force no slots, a slow network, or a slot taken while you chose.', de: 'Die Buchung durchgehen oder erzwingen: keine Termine, langsames Netz, ein Termin, der beim Wählen vergeben wurde.' },
      note: { en: 'Rebuilt in code for this page.', de: 'Für diese Seite im Code nachgebaut.' },
    },
    impact: {
      heading: { en: 'Untested. Two of three stages are built.', de: 'Ungetestet. Zwei von drei Phasen sind gebaut.' },
      metrics: [
        { value: '3', label: { en: 'stages of a visit', de: 'Phasen eines Besuchs' }, kind: 'count' },
        { value: '2', label: { en: 'prototyped', de: 'als Prototyp gebaut' }, kind: 'count' },
        { value: '0', label: { en: 'users tested', de: 'Nutzer getestet' }, kind: 'open' },
      ],
      open: { en: 'That the visit is the hard half is my assumption. Nobody has tested it.', de: 'Dass der Besuch die schwere Hälfte ist, ist meine Annahme. Niemand hat sie geprüft.' },
    },
    links: [{ label: { en: 'Open the Figma prototype', de: 'Figma-Prototyp öffnen' }, href: 'https://www.figma.com/proto/uiGEz3DPUlyoIYhZjYWH0x/WellNexus?node-id=1-4431&starting-point-node-id=1%3A4470' }],
  },
];

export const bySlug = (slug: string): Project | undefined => PROJECTS.find((p) => p.slug === slug);
