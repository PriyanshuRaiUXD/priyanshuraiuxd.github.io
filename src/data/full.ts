import type { L, ProjectId } from './projects';

/* ═══ THE FULL RECONSTRUCTION ═══════════════════════════════════════════════
   Everything a project produced, in the order it was made: every prototype,
   every research artefact, every test. One `Group` is one phase of the work;
   one `Item` is one thing that exists.

   Sources (read 2026-12-06, listed in STATE.md): the original case pages in
   hci-topics/portfolio/_scrapped-2026-08-18/, v3-react/src/data and
   v11-sweep/data. Nothing here was invented. Where the files hold only a
   count, the item is a count.                                              */

/** A cell of a comparison table: yes, no, or a word. */
export type Cell = 'y' | 'n' | L;

/** What a plate shows when it is opened: the artefact itself, readable.
    The small plate is drawn from the same data.                           */
export type Fig =
  | { k: 'bars'; n: number; rows: { v: number; label: L }[] }
  | { k: 'table'; cols: string[]; rows: { name: L; cells: Cell[] }[] }
  | { k: 'tree'; root?: string; branches: { name: string; leaves: string[] }[] }
  | { k: 'flow'; steps: L[] }
  /** several short flows on one plate */
  | { k: 'flows'; flows: { name: L; text?: L; steps: L[] }[] }
  | { k: 'journey'; stages: { name: L; level: number; feel: L; does: L; thinks: L; chance: L }[] }
  | { k: 'persona'; name: string; who: L; about?: L; goals?: L[]; pains?: L[]; quote: L }
  | { k: 'notes'; notes: L[]; hot?: number }
  | { k: 'say'; a: L; short?: L }
  | { k: 'list'; rows: { name: L; text?: L }[] }
  | { k: 'swatches'; face: string; colors: { hex: string; role?: L }[] }
  | { k: 'wire'; id: 'wizard' | 'jargon' | 'status' }
  /** an iframe that is only requested after a click */
  | { k: 'embed'; src: string; frame: 'phone' | 'window'; host: string };

export interface Item {
  /** short label on the plate: V1, Survey, Persona … */
  tag: L;
  title: L;
  /** what it is, or why it was made */
  note: L;
  /** what was wrong with it, or what it showed */
  cost?: L;
  /** the small plate: key of a drawing in components/case/Art.tsx, a real
      image (`img:/path`) or a figure (`n:25`). Left out when `fig` draws it. */
  art?: string;
  /** the artefact as data; drawn small on the plate and in full when opened */
  fig?: Fig;
  /** a build that runs, opened in its own tab */
  href?: string;
  /** set when the plate is a real picture, with the credit it needs */
  credit?: L;
}

export interface Group {
  id: string;
  label: L;
  /** the phase as one claim */
  heading: L;
  body?: L;
  items: Item[];
}

export interface Full {
  /** the page in one line */
  title: L;
  lede: L;
  groups: Group[];
}

const ENT: Full = {
  title: { en: 'Six prototypes. Five of them still run.', de: 'Sechs Prototypen. Fünf davon laufen noch.' },
  lede: {
    en: 'Everything from six months at ZEISS, in the order it was made. The builds on this page are my own reconstructions in code. They are not the ZEISS product and hold no patient data.',
    de: 'Alles aus sechs Monaten bei ZEISS, in der Reihenfolge, in der es entstand. Die Builds auf dieser Seite sind meine eigenen Rekonstruktionen im Code. Sie sind kein ZEISS-Produkt und enthalten keine Patientendaten.',
  },
  groups: [
    {
      id: 'record',
      label: { en: 'The record', de: 'Der Datensatz' },
      heading: { en: 'One exam is 320 images per ear and a chart.', de: 'Eine Untersuchung sind 320 Bilder pro Ohr und eine Kurve.' },
      body: {
        en: 'Each image is taken at a slightly different frequency. The mobility chart is the same sweep, drawn as a curve. The person reading the record was often not in the room when it was captured.',
        de: 'Jedes Bild entsteht bei leicht anderer Frequenz. Die Mobilitätskurve ist derselbe Durchlauf, als Kurve gezeichnet. Wer den Datensatz liest, war bei der Aufnahme oft nicht im Raum.',
      },
      items: [
        {
          tag: { en: 'Image', de: 'Bild' }, art: 'img:/images/real-oct-healthy-left.png',
          title: { en: 'A cross-section through the eardrum', de: 'Ein Querschnitt durch das Trommelfell' },
          note: { en: 'OCT shows the layers behind the surface: the eardrum as a bright band, and what lies behind it.', de: 'OCT zeigt die Schichten hinter der Oberfläche: das Trommelfell als helles Band und was dahinter liegt.' },
          credit: { en: 'DIOME middle-ear OCT dataset, CC BY 4.0. Not a ZEISS image.', de: 'DIOME-Datensatz Mittelohr-OCT, CC BY 4.0. Kein ZEISS-Bild.' },
        },
        {
          tag: { en: 'Image', de: 'Bild' }, art: 'img:/images/real-oto-healthy-left.png',
          title: { en: 'The same ear from the outside', de: 'Dasselbe Ohr von außen' },
          note: { en: 'Otoscopy shows the surface. Left and right ear look alike here, so the side has to be written on the screen.', de: 'Die Otoskopie zeigt die Oberfläche. Linkes und rechtes Ohr sehen hier gleich aus, also muss die Seite auf dem Bildschirm stehen.' },
          credit: { en: 'DIOME middle-ear OCT dataset, CC BY 4.0. Not a ZEISS image.', de: 'DIOME-Datensatz Mittelohr-OCT, CC BY 4.0. Kein ZEISS-Bild.' },
        },
        {
          tag: { en: 'Data', de: 'Daten' }, art: 'stack',
          title: { en: '320 images, sorted by frequency', de: '320 Bilder, nach Frequenz sortiert' },
          note: { en: 'The stack has no depth to scroll through. Its only axis is the frequency.', de: 'Der Stapel hat keine Tiefe zum Durchblättern. Seine einzige Achse ist die Frequenz.' },
        },
        {
          tag: { en: 'Data', de: 'Daten' }, art: 'curve',
          title: { en: 'The mobility chart', de: 'Die Mobilitätskurve' },
          note: { en: 'How far the eardrum moves at each frequency. Before the link, the chart had no mark for the image on screen.', de: 'Wie weit sich das Trommelfell bei jeder Frequenz bewegt. Vor der Verknüpfung hatte die Kurve keine Marke für das Bild auf dem Schirm.' },
        },
      ],
    },
    {
      id: 'versions',
      label: { en: 'Six prototypes', de: 'Sechs Prototypen' },
      heading: { en: 'Six layouts for the same measurements.', de: 'Sechs Layouts für dieselben Messwerte.' },
      body: {
        en: 'The link between frequency, image and chart stayed. What changed six times is where the four views sit and which one gets the room.',
        de: 'Die Verknüpfung von Frequenz, Bild und Kurve blieb. Sechsmal geändert hat sich, wo die vier Ansichten sitzen und welche den Platz bekommt.',
      },
      items: [
        {
          tag: { en: 'V1', de: 'V1' }, art: 'w1', href: '/proto-early.html?v=1',
          title: { en: 'Boxes on paper, in about twenty minutes.', de: 'Kästen auf Papier, in etwa zwanzig Minuten.' },
          note: { en: 'I start rough on purpose. If the first version looks finished, people review the styling and not the thinking.', de: 'Ich fange absichtlich grob an. Sieht die erste Version fertig aus, wird das Styling beurteilt und nicht der Gedanke.' },
          cost: { en: 'Nobody could say which box mattered most.', de: 'Niemand konnte sagen, welcher Kasten am wichtigsten war.' },
        },
        {
          tag: { en: 'V2', de: 'V2' }, art: 'w2', href: '/proto-early.html?v=2',
          title: { en: 'The charts got the space. The image got a thumbnail.', de: 'Die Kurven bekamen den Platz. Das Bild bekam ein Vorschaubild.' },
          note: { en: 'The first build followed the brief: the charts are the answer, the picture is supporting evidence beside them.', de: 'Der erste Build folgte dem Auftrag: Die Kurven sind die Antwort, das Bild ist ein Beleg daneben.' },
        },
        {
          tag: { en: 'V3', de: 'V3' }, art: 'w3',
          title: { en: 'The image enlarged. Three charts still compete beside it.', de: 'Das Bild vergrößert. Drei Kurven konkurrieren daneben weiter.' },
          note: { en: 'The image became the thing you land on.', de: 'Das Bild wurde das, worauf man zuerst schaut.' },
          cost: { en: 'With three charts beside it, people scanned around and read none of them.', de: 'Mit drei Kurven daneben wanderte der Blick, und keine wurde gelesen.' },
        },
        {
          tag: { en: 'V4', de: 'V4' }, art: 'w4', href: '/ent-prototype-tabbed.html',
          title: { en: 'One panel, switched by tabs.', de: 'Ein Panel, per Tabs umgeschaltet.' },
          note: { en: 'If only one chart matters at a time, tabs should be enough, and they give the image a lot of room.', de: 'Wenn immer nur eine Kurve zählt, sollten Tabs reichen, und sie geben dem Bild viel Platz.' },
          cost: { en: 'A tab turns a glance into a decision. Rejected.', de: 'Ein Tab macht aus einem Blick eine Entscheidung. Verworfen.' },
        },
        {
          tag: { en: 'V5', de: 'V5' }, art: 'w5', href: '/proto-early.html?v=3',
          title: { en: 'Everything stacked in one scrolling column.', de: 'Alles in einer scrollenden Spalte gestapelt.' },
          note: { en: 'Nothing is hidden and there are no modes to learn.', de: 'Nichts ist versteckt, und es gibt keine Modi zu lernen.' },
          cost: { en: 'The fourth view is always below the edge of the screen. Rejected.', de: 'Die vierte Ansicht liegt immer unter dem Bildschirmrand. Verworfen.' },
        },
        {
          tag: { en: 'V6', de: 'V6' }, art: 'w6', href: '/ent-prototype.html',
          title: { en: 'Four panes. One takes the room. Nothing hides, nothing scrolls.', de: 'Vier Felder. Eines bekommt den Platz. Nichts ist versteckt, nichts scrollt.' },
          note: { en: 'Click a pane and it takes the room; the other three stay on screen. The strip under the image shows all 320 and where you are.', de: 'Ein Klick auf ein Feld gibt ihm den Platz; die anderen drei bleiben sichtbar. Der Streifen unter dem Bild zeigt alle 320 und die aktuelle Position.' },
        },
      ],
    },
    {
      id: 'tests',
      label: { en: 'Tested', de: 'Getestet' },
      heading: { en: 'Each prototype went to doctors and into an alpha round.', de: 'Jeder Prototyp ging zu Ärzten und in eine Alpha-Runde.' },
      body: {
        en: 'Doctors were interviewed about each version, and colleagues from the optometry department tested it in an internal alpha round. What they said decided the next layout.',
        de: 'Ärztinnen und Ärzte wurden zu jeder Version befragt, und Kolleginnen und Kollegen aus der Optometrie testeten sie in einer internen Alpha-Runde. Was sie sagten, entschied über das nächste Layout.',
      },
      items: [
        {
          tag: { en: 'Rounds', de: 'Runden' }, art: 'n:6',
          title: { en: 'Internal alpha rounds', de: 'Interne Alpha-Runden' },
          note: { en: 'With colleagues from the optometry department, one round per prototype.', de: 'Mit Kolleginnen und Kollegen aus der Optometrie, eine Runde pro Prototyp.' },
        },
        {
          tag: { en: 'Second product', de: 'Zweites Produkt' }, art: 'n:25',
          title: { en: 'Usability sessions for a microscope live stream', de: 'Usability-Sitzungen für einen Mikroskop-Live-Stream' },
          note: { en: 'A platform for joining a live stream from a microscope, for teaching and consulting. 25 sessions with real users.', de: 'Eine Plattform, um einem Live-Stream vom Mikroskop beizutreten, für Lehre und Beratung. 25 Sitzungen mit echten Nutzern.' },
        },
      ],
    },
  ],
};

const l = (en: string, de: string): L => ({ en, de });

/* ── StudiGo ─────────────────────────────────────────────────────────────────
   Source: studigo-research.html. Every count and every quote is on that page.
   The quotes were given in English; the German ones are translations.
   Not on file, so not here: the Miro board, the survey file, photos.        */
const STUDIGO: Full = {
  title: l('Fifty survey answers, five interviews, three concepts, one test.', 'Fünfzig Umfrageantworten, fünf Interviews, drei Konzepte, ein Test.'),
  lede: l(
    'Four weeks at Universität Siegen, with international students. Everything the sprint produced, in the order it was made. The diagrams are redrawn for this page from my original write-up.',
    'Vier Wochen an der Universität Siegen, mit internationalen Studierenden. Alles, was der Sprint hervorgebracht hat, in der Reihenfolge, in der es entstand. Die Diagramme sind für diese Seite nach meiner ursprünglichen Dokumentation neu gezeichnet.',
  ),
  groups: [
    {
      id: 'plan', label: l('The plan', 'Der Plan'),
      heading: l('A survey for how many, interviews for why.', 'Eine Umfrage für die Zahlen, Interviews für das Warum.'),
      body: l('Two methods, so the numbers and the stories could check each other.', 'Zwei Methoden, damit Zahlen und Geschichten einander prüfen konnten.'),
      items: [
        {
          tag: l('Plan', 'Plan'), title: l('Three research objectives', 'Drei Forschungsziele'),
          note: l('What the sprint had to find out.', 'Was der Sprint herausfinden sollte.'),
          fig: { k: 'list', rows: [
            { name: l('Find the problems', 'Die Probleme finden'), text: l('Identify and sort the main usability and accessibility problems in digital paperwork for students who do not speak German.', 'Die wichtigsten Usability- und Zugänglichkeitsprobleme digitaler Behördenwege für Studierende ohne Deutschkenntnisse erfassen und ordnen.') },
            { name: l('Follow the feeling', 'Dem Gefühl folgen'), text: l('Understand the emotional journey: the pain points, and how students cope with them.', 'Die emotionale Reise verstehen: die Schmerzpunkte und wie Studierende damit umgehen.') },
            { name: l('Turn it into rules', 'Regeln daraus machen'), text: l('Translate the data into design principles for more inclusive public-service applications.', 'Die Daten in Gestaltungsprinzipien für inklusivere Verwaltungsanwendungen übersetzen.') },
          ] },
        },
        {
          tag: l('Survey', 'Umfrage'), title: l('Survey, n = 50', 'Umfrage, n = 50'),
          note: l('Anxiety was asked on a 7-point scale: 78% chose 5 or higher for submitting official forms online.', 'Die Angst wurde auf einer 7-Punkte-Skala abgefragt: 78 % wählten 5 oder höher für das Online-Einreichen amtlicher Formulare.'),
          fig: { k: 'bars', n: 50, rows: [
            { v: 85, label: l('named unclear German terms as their biggest obstacle, even on translated pages', 'nannten unklare deutsche Begriffe als größtes Hindernis, auch auf übersetzten Seiten') },
            { v: 78, label: l('felt anxious when submitting official forms', 'hatten Angst beim Einreichen amtlicher Formulare') },
            { v: 70, label: l('relied mainly on friends or older students for help', 'verließen sich vor allem auf Freunde oder höhere Semester') },
          ] },
        },
        {
          tag: l('Expert review', 'Expertenprüfung'), title: l('One city registration portal against Nielsen’s heuristics', 'Ein Portal zur Wohnsitzanmeldung, geprüft an Nielsens Heuristiken'),
          note: l('Two heuristics were violated most often.', 'Zwei Heuristiken wurden am häufigsten verletzt.'),
          fig: { k: 'list', rows: [
            { name: l('Visibility of system status', 'Sichtbarkeit des Systemstatus') },
            { name: l('Error prevention', 'Fehlervermeidung') },
          ] },
        },
      ],
    },
    {
      id: 'interviews', label: l('Interviews', 'Interviews'),
      heading: l('Five students told the story behind the numbers.', 'Fünf Studierende erzählten die Geschichte hinter den Zahlen.'),
      body: l('Semi-structured interviews. Three questions from the guide, each with one answer as it was said.', 'Halbstrukturierte Interviews. Drei Fragen aus dem Leitfaden, jede mit einer Antwort, wie sie gesagt wurde.'),
      items: [
        {
          tag: l('Question 1', 'Frage 1'), title: l('“Can you walk me through the last time you completed an official task online?”', '„Kannst du mir erzählen, wie du zuletzt etwas Amtliches online erledigt hast?“'),
          note: l('The city’s site was in German, so the first step went to a WhatsApp group.', 'Die Seite der Stadt war auf Deutsch, also führte der erste Schritt in eine WhatsApp-Gruppe.'),
          fig: { k: 'say',
            short: l('“I spent maybe two hours just trying to find the right PDF to download.”', '„Ich habe vielleicht zwei Stunden nur damit verbracht, das richtige PDF zu finden.“'),
            a: l('“Oh, the Anmeldung. I started on the city’s website, but the links were all in German… I had to ask a friend in a WhatsApp group which one was correct. I spent maybe two hours just trying to find the right PDF to download.”', '„Oh, die Anmeldung. Ich habe auf der Website der Stadt angefangen, aber die Links waren alle auf Deutsch … Ich musste einen Freund in einer WhatsApp-Gruppe fragen, welcher der richtige ist. Ich habe vielleicht zwei Stunden nur damit verbracht, das richtige PDF zu finden.“') },
        },
        {
          tag: l('Question 2', 'Frage 2'), title: l('“What was the most frustrating moment in that process?”', '„Was war der frustrierendste Moment dabei?“'),
          note: l('A translation gives the word. It does not say whether the answer is legally right.', 'Eine Übersetzung liefert das Wort. Sie sagt nicht, ob die Antwort rechtlich stimmt.'),
          fig: { k: 'say',
            short: l('“What does ‘Familienstand’ really mean in a legal sense?”', '„Was bedeutet ‚Familienstand‘ rechtlich wirklich?“'),
            a: l('“Translating the PDF form. Every single field. You use Google Translate but you have no idea if it’s legally correct. What does ‘Familienstand’ really mean in a legal sense? You’re terrified of making a mistake that could cause problems later.”', '„Das PDF-Formular zu übersetzen. Jedes einzelne Feld. Man nimmt Google Translate, hat aber keine Ahnung, ob es rechtlich stimmt. Was bedeutet ‚Familienstand‘ rechtlich wirklich? Man hat panische Angst vor einem Fehler, der später Probleme macht.“') },
        },
        {
          tag: l('Question 3', 'Frage 3'), title: l('“What was the waiting period for your visa extension like?”', '„Wie war die Wartezeit auf deine Visumsverlängerung?“'),
          note: l('After sending, nothing came back for weeks.', 'Nach dem Absenden kam wochenlang nichts zurück.'),
          fig: { k: 'say',
            short: l('“It’s a complete black box.”', '„Es ist eine komplette Blackbox.“'),
            a: l('“Horrible. It’s a complete black box. You send your life’s documents into an email and hear nothing for weeks, maybe months. You don’t know if they received it, if it’s being processed, or if you made a mistake. You just have to wait and hope your visa doesn’t expire.”', '„Furchtbar. Es ist eine komplette Blackbox. Man schickt die Dokumente seines Lebens per E-Mail und hört wochenlang nichts, vielleicht monatelang. Man weiß nicht, ob sie angekommen sind, ob es bearbeitet wird oder ob man einen Fehler gemacht hat. Man kann nur warten und hoffen, dass das Visum nicht abläuft.“') },
        },
      ],
    },
    {
      id: 'synthesis', label: l('Synthesis', 'Synthese'),
      heading: l('Four themes, named after the notes were sorted.', 'Vier Themen, benannt nach dem Sortieren der Notizen.'),
      body: l('I coded the transcripts, moved the codes onto notes in Miro and sorted them in several rounds. The themes got their names last.', 'Ich habe die Transkripte codiert, die Codes auf Notizen in Miro übertragen und in mehreren Runden sortiert. Die Themen bekamen ihre Namen zuletzt.'),
      items: [
        {
          tag: l('Affinity map', 'Affinity Map'), title: l('Nine notes from the board', 'Neun Notizen vom Board'),
          note: l('Quotes, pain points, observations and one idea. Sorting them in rounds is how the themes appeared.', 'Zitate, Schmerzpunkte, Beobachtungen und eine Idee. Durch das Sortieren in Runden wurden die Themen sichtbar.'),
          fig: { k: 'notes', hot: 5, notes: [
            l('“I was so lost”', '„Ich war so verloren“'), l('Pain point: no feedback', 'Schmerzpunkt: keine Rückmeldung'), l('Observation: used WhatsApp', 'Beobachtung: nutzte WhatsApp'),
            l('Frustration: confusing terms', 'Frust: verwirrende Begriffe'), l('“So anxious about my visa”', '„So viel Angst um mein Visum“'), l('Idea: status tracker', 'Idee: Statusanzeige'),
            l('Downloaded 3 PDFs', '3 PDFs heruntergeladen'), l('“Hope it’s right”', '„Hoffentlich stimmt es“'), l('Unclear UI', 'Unklare Oberfläche'),
          ] },
        },
        {
          tag: l('Themes', 'Themen'), title: l('Four themes', 'Vier Themen'),
          note: l('Each one comes from a cluster of notes.', 'Jedes stammt aus einer Gruppe von Notizen.'),
          fig: { k: 'list', rows: [
            { name: l('Ambiguity goes beyond language', 'Unklarheit reicht über die Sprache hinaus'), text: l('A direct translation does not explain what a term means legally or culturally. Even with English text, students do not trust it for a legal form and ask friends.', 'Eine direkte Übersetzung erklärt nicht, was ein Begriff rechtlich oder kulturell bedeutet. Selbst englischem Text trauen Studierende bei einem amtlichen Formular nicht und fragen Freunde.') },
            { name: l('The black box makes the anxiety worse', 'Die Blackbox verstärkt die Angst'), text: l('Nothing comes back after submitting. Visas run 3, 6 or 12 months, and nobody can say when the extension letter arrives, even for the same visa type.', 'Nach dem Absenden kommt nichts zurück. Visa laufen 3, 6 oder 12 Monate, und niemand kann sagen, wann der Verlängerungsbescheid kommt, selbst beim gleichen Visumstyp.') },
            { name: l('There is no mental model', 'Es gibt kein mentales Modell'), text: l('Without a roadmap, students cannot picture the whole process. They do steps in the wrong order or miss deadlines.', 'Ohne Fahrplan können sich Studierende den ganzen Ablauf nicht vorstellen. Sie erledigen Schritte in falscher Reihenfolge oder verpassen Fristen.') },
            { name: l('Unofficial channels fill the gap', 'Inoffizielle Kanäle füllen die Lücke'), text: l('Blogs and WhatsApp groups replace the official help, and they are often outdated or wrong.', 'Blogs und WhatsApp-Gruppen ersetzen die offizielle Hilfe und sind oft veraltet oder falsch.') },
          ] },
        },
        {
          tag: l('Persona', 'Persona'), title: l('Ananya, the overwhelmed planner', 'Ananya, die überforderte Planerin'),
          note: l('One person who stands for the pattern in the interviews.', 'Eine Person, die für das Muster aus den Interviews steht.'),
          fig: { k: 'persona', name: 'Ananya',
            who: l('22, master’s student from India, in Germany for the first time', '22, Masterstudentin aus Indien, zum ersten Mal in Deutschland'),
            about: l('Proactive and organised. Her technical skill is high, her experience with German paperwork is low.', 'Vorausschauend und organisiert. Technisch ist sie stark, mit deutscher Bürokratie hat sie wenig Erfahrung.'),
            quote: l('I spent a week just trying to figure out which form was the right one. I was so scared of getting it wrong and having to go back.', 'Ich habe eine Woche nur damit verbracht herauszufinden, welches Formular das richtige ist. Ich hatte solche Angst, es falsch zu machen und noch einmal hinzumüssen.') },
        },
        {
          tag: l('Journey map', 'Journey Map'), title: l('The city registration in five stages', 'Die Wohnsitzanmeldung in fünf Phasen'),
          note: l('What she does, thinks and feels at each stage, and what a service could do there. The low point is the wait.', 'Was sie in jeder Phase tut, denkt und fühlt und was ein Dienst dort leisten könnte. Der Tiefpunkt ist das Warten.'),
          fig: { k: 'journey', stages: [
            { name: l('Discovery', 'Suche'), level: 0.44, feel: l('Overwhelmed', 'Überfordert'),
              does: l('Searches “Anmeldung in Siegen”, finds several official-looking websites and asks friends in a WhatsApp group which link is right.', 'Sucht „Anmeldung in Siegen“, findet mehrere offiziell wirkende Websites und fragt Freunde in einer WhatsApp-Gruppe nach dem richtigen Link.'),
              thinks: l('“Is this the right website? It looks so old. What if it’s a scam?”', '„Ist das die richtige Website? Sie sieht so alt aus. Was, wenn es Betrug ist?“'),
              chance: l('A central dashboard with a clear checklist.', 'Ein zentrales Dashboard mit klarer Checkliste.') },
            { name: l('Form filling', 'Ausfüllen'), level: 0.3, feel: l('Anxious', 'Ängstlich'),
              does: l('Downloads a PDF, runs every field through Google Translate and checks a three-year-old blog post for the confusing terms.', 'Lädt ein PDF herunter, übersetzt jedes Feld mit Google Translate und schlägt verwirrende Begriffe in einem drei Jahre alten Blogbeitrag nach.'),
              thinks: l('“Does ‘ledig’ mean single? I hope this translation is legally correct.”', '„Heißt ‚ledig‘ single? Hoffentlich stimmt die Übersetzung rechtlich.“'),
              chance: l('Explanations for jargon inside the form, and a document checklist.', 'Erklärungen für Fachbegriffe im Formular und eine Dokumenten-Checkliste.') },
            { name: l('Submission', 'Absenden'), level: 0.36, feel: l('Doubtful', 'Zweifelnd'),
              does: l('Finds a portal to upload the form and worries about the scan quality. Clicks submit and the page reloads.', 'Findet ein Portal zum Hochladen und sorgt sich um die Scanqualität. Klickt auf Absenden, und die Seite lädt neu.'),
              thinks: l('“Did it go through? I didn’t get a success message. Do I need to send it by post too?”', '„Ist es angekommen? Ich habe keine Erfolgsmeldung bekommen. Muss ich es auch per Post schicken?“'),
              chance: l('An instant, clear confirmation with a reference number.', 'Eine sofortige, klare Bestätigung mit Vorgangsnummer.') },
            { name: l('Waiting', 'Warten'), level: 0.1, feel: l('Uncertain', 'Unsicher'),
              does: l('Checks her email and her letterbox every day and reads forums for other people’s visa timelines.', 'Prüft täglich E-Mail und Briefkasten und liest in Foren, wie lange es bei anderen gedauert hat.'),
              thinks: l('“My friend got his letter in 3 weeks, but my visa is only for 3 months. There is no one to email for an update.”', '„Mein Freund hatte seinen Brief nach 3 Wochen, aber mein Visum gilt nur 3 Monate. Es gibt niemanden, den man nach dem Stand fragen kann.“'),
              chance: l('A status tracker for every submitted application.', 'Eine Statusanzeige für jeden eingereichten Antrag.') },
            { name: l('Confirmation', 'Bestätigung'), level: 0.72, feel: l('Relieved, but unsure', 'Erleichtert, aber unsicher'),
              does: l('Receives an automated email in German and translates it. It is a confirmation, with no next step.', 'Erhält eine automatische E-Mail auf Deutsch und übersetzt sie. Es ist eine Bestätigung, ohne nächsten Schritt.'),
              thinks: l('“Okay, it’s approved. But what do I do with this document?”', '„Okay, es ist genehmigt. Aber was mache ich jetzt mit diesem Dokument?“'),
              chance: l('Clear instructions for the next step.', 'Klare Hinweise zum nächsten Schritt.') },
          ] },
        },
      ],
    },
    {
      id: 'concepts', label: l('Principles and concepts', 'Prinzipien und Konzepte'),
      heading: l('Four principles, then three wireframes.', 'Vier Prinzipien, dann drei Wireframes.'),
      body: l('The principles are rules for any solution. The three concepts are low-fidelity wireframes that apply them.', 'Die Prinzipien sind Regeln für jede Lösung. Die drei Konzepte sind Low-Fidelity-Wireframes, die sie anwenden.'),
      items: [
        {
          tag: l('Principles', 'Prinzipien'), title: l('Four design principles', 'Vier Gestaltungsprinzipien'),
          note: l('One for each theme.', 'Eines für jedes Thema.'),
          fig: { k: 'list', rows: [
            { name: l('Contextual scaffolding', 'Hilfe im Kontext'), text: l('Explain jargon on demand, in plain words, and say why a piece of information is needed.', 'Fachbegriffe auf Wunsch in einfachen Worten erklären und sagen, wozu eine Angabe gebraucht wird.') },
            { name: l('Guided progression', 'Geführter Ablauf'), text: l('Break the process into visible steps, with a “you are here” mark and the next step.', 'Den Vorgang in sichtbare Schritte teilen, mit „Sie sind hier“ und dem nächsten Schritt.') },
            { name: l('Unified information', 'Alles an einem Ort'), text: l('One secure dashboard with every process, its documents and its status.', 'Ein sicheres Dashboard mit jedem Vorgang, seinen Dokumenten und seinem Status.') },
            { name: l('Transparent feedback', 'Sichtbare Rückmeldung'), text: l('Confirm at once after a submission and show the status of anything that takes long.', 'Nach dem Absenden sofort bestätigen und den Status von allem zeigen, was länger dauert.') },
          ] },
        },
        {
          tag: l('Concept 1', 'Konzept 1'), title: l('The Anmeldung wizard', 'Der Anmeldungs-Assistent'),
          note: l('The multi-page PDF becomes a sequence of steps with a progress bar. It applies guided progression.', 'Aus dem mehrseitigen PDF wird eine Folge von Schritten mit Fortschrittsbalken. Angewendet wird der geführte Ablauf.'),
          fig: { k: 'wire', id: 'wizard' },
        },
        {
          tag: l('Concept 2', 'Konzept 2'), title: l('The jargon-buster', 'Der Begriffserklärer'),
          note: l('Tap a field name such as “Familienstand” and read what it means and why it is asked. It applies contextual scaffolding.', 'Ein Feld wie „Familienstand“ antippen und lesen, was es bedeutet und warum danach gefragt wird. Angewendet wird die Hilfe im Kontext.'),
          fig: { k: 'wire', id: 'jargon' },
        },
        {
          tag: l('Concept 3', 'Konzept 3'), title: l('The status dashboard', 'Das Status-Dashboard'),
          note: l('One place that shows every application and where it stands. It applies transparent feedback.', 'Ein Ort, der jeden Antrag und seinen Stand zeigt. Angewendet wird die sichtbare Rückmeldung.'),
          fig: { k: 'wire', id: 'status' },
        },
      ],
    },
    {
      id: 'test', label: l('Tested', 'Getestet'),
      heading: l('Five new students tested the three concepts.', 'Fünf neue Studierende testeten die drei Konzepte.'),
      body: l(
        'The wireframes became a simple clickable prototype, tested remotely in moderated sessions. It was a short sprint with a small sample; the next step would be a measured test of a high-fidelity prototype. The journey map and the principles later went into a project of my own, DetuchPay.',
        'Aus den Wireframes wurde ein einfacher klickbarer Prototyp, getestet remote in moderierten Sitzungen. Es war ein kurzer Sprint mit kleiner Stichprobe; der nächste Schritt wäre ein gemessener Test eines High-Fidelity-Prototyps. Journey Map und Prinzipien flossen später in ein eigenes Projekt ein, DetuchPay.',
      ),
      items: [
        {
          tag: l('Wizard', 'Assistent'), art: 'n:5/5', title: l('All five found the wizard easier to understand than the PDF form.', 'Alle fünf fanden den Assistenten verständlicher als das PDF-Formular.'),
          note: l('Several of them called the progress bar “calming”.', 'Mehrere nannten den Fortschrittsbalken „beruhigend“.'),
          fig: { k: 'say', a: l('“This is amazing. I would know exactly where I am and what to do next. My anxiety would be so much lower.”', '„Das ist großartig. Ich wüsste genau, wo ich bin und was als Nächstes kommt. Meine Angst wäre so viel geringer.“') },
        },
        {
          tag: l('Jargon-buster', 'Begriffserklärer'), art: 'n:3/5', title: l('Three of five expected the explanation without a click.', 'Drei von fünf erwarteten die Erklärung ohne Klick.'),
          note: l('For the hardest terms they wanted the meaning shown straight away. That is the change for the next version.', 'Bei den schwierigsten Begriffen wollten sie die Bedeutung sofort sehen. Das ist die Änderung für die nächste Version.'),
          fig: { k: 'say', a: l('“The help is great, but for words like ‘Steueridentifikationsnummer’, you should just show me what it means right away.”', '„Die Hilfe ist super, aber bei Wörtern wie ‚Steueridentifikationsnummer‘ sollte man mir einfach sofort zeigen, was es bedeutet.“') },
        },
        {
          tag: l('Status dashboard', 'Status-Dashboard'), art: 'n:5/5', title: l('All five named the status dashboard the most valuable part.', 'Alle fünf nannten das Status-Dashboard den wertvollsten Teil.'),
          note: l('Each said it would take much of the stress out of waiting for a confirmation.', 'Alle sagten, es würde dem Warten auf eine Bestätigung viel Stress nehmen.'),
          fig: { k: 'say', a: l('“Wow, if I had this, I would stop checking my email 10 times a day. This would be a game-changer.”', '„Wow, wenn ich das hätte, würde ich aufhören, zehnmal am Tag meine E-Mails zu prüfen. Das würde alles verändern.“') },
        },
      ],
    },
  ],
};

/* ── AI trust study ──────────────────────────────────────────────────────────
   Source: invisble_ux_in_AI_assistants.html. A proposal: no prototype, no map,
   no data was ever made, so every plate is a part of the plan in words.
   Left out: the outcome promises of chapter 8 and any percentage.          */
const AITRUST: Full = {
  title: l('The study on paper. Nothing has been run.', 'Die Studie auf dem Papier. Durchgeführt wurde nichts.'),
  lede: l(
    'A research proposal on how people come to trust an AI assistant that has no screen. There is no prototype, no participant and no data. This page lays out the plan, part by part.',
    'Ein Forschungsentwurf dazu, wie Menschen einem KI-Assistenten ohne Bildschirm vertrauen lernen. Es gibt keinen Prototyp, keine Teilnehmenden und keine Daten. Diese Seite legt den Plan dar, Teil für Teil.',
  ),
  groups: [
    {
      id: 'ground', label: l('Foundations', 'Grundlagen'),
      heading: l('An interface nobody sees still has to earn trust.', 'Auch ein Interface, das niemand sieht, muss Vertrauen verdienen.'),
      body: l('Assistants are moving from tools that answer to systems that act before they are asked. The proposal starts by naming what such an interface is made of and what trust in it rests on.', 'Assistenten werden von Werkzeugen, die antworten, zu Systemen, die handeln, bevor man fragt. Der Entwurf benennt zuerst, woraus ein solches Interface besteht und worauf Vertrauen darin beruht.'),
      items: [
        {
          tag: l('Definition', 'Definition'), title: l('Four components of invisible UX', 'Vier Bestandteile von Invisible UX'),
          note: l('The working definition the study uses.', 'Die Arbeitsdefinition der Studie.'),
          fig: { k: 'list', rows: [
            { name: l('No UI', 'No UI'), text: l('Design for intent and outcome, with no screens or buttons.', 'Gestaltung für Absicht und Ergebnis, ohne Bildschirme oder Schaltflächen.') },
            { name: l('Context awareness', 'Kontextbewusstsein'), text: l('The assistant anticipates needs from location, activity and behaviour.', 'Der Assistent erkennt Bedürfnisse aus Ort, Tätigkeit und Verhalten.') },
            { name: l('Hyper-personalisation', 'Hyperpersonalisierung'), text: l('It uses history and emotional cues to tailor its support.', 'Er nutzt Verlauf und emotionale Signale, um seine Hilfe anzupassen.') },
            { name: l('Multimodal interaction', 'Multimodale Interaktion'), text: l('Voice, gesture and gaze replace menus.', 'Stimme, Geste und Blick ersetzen Menüs.') },
          ] },
        },
        {
          tag: l('Trust', 'Vertrauen'), title: l('Three pillars of trust', 'Drei Säulen des Vertrauens'),
          note: l('What the study assumes trust rests on.', 'Worauf Vertrauen nach Annahme der Studie beruht.'),
          fig: { k: 'list', rows: [
            { name: l('Conditional trust', 'Bedingtes Vertrauen'), text: l('People trust an AI with routines and ask for transparency when the stakes are high.', 'Menschen vertrauen einer KI bei Routinen und verlangen Transparenz, wenn viel auf dem Spiel steht.') },
            { name: l('Explainability', 'Erklärbarkeit'), text: l('With no visible interface, the system has to be able to show its reasoning.', 'Ohne sichtbares Interface muss das System seine Gründe zeigen können.') },
            { name: l('Human oversight', 'Menschliche Aufsicht'), text: l('For critical tasks, people want a human as a safety net.', 'Bei kritischen Aufgaben wollen Menschen einen Menschen als Sicherheitsnetz.') },
          ] },
        },
      ],
    },
    {
      id: 'method', label: l('Method', 'Methode'),
      heading: l('Four qualitative and four quantitative methods.', 'Vier qualitative und vier quantitative Methoden.'),
      body: l('The plan pairs observation with measurement. The measured part compares three versions of the same assistant and logs what people do with its answers.', 'Der Plan verbindet Beobachtung mit Messung. Der gemessene Teil vergleicht drei Versionen desselben Assistenten und protokolliert, was Menschen mit seinen Antworten tun.'),
      items: [
        {
          tag: l('Qualitative', 'Qualitativ'), title: l('Four qualitative methods', 'Vier qualitative Methoden'),
          note: l('For the why.', 'Für das Warum.'),
          fig: { k: 'list', rows: [
            { name: l('Interviews', 'Interviews'), text: l('Mental models and emotional mapping, with attention to neurodiverse, older and non-Western users.', 'Mentale Modelle und emotionale Kartierung, mit Blick auf neurodiverse, ältere und nicht-westliche Nutzer.') },
            { name: l('Field studies', 'Feldstudien'), text: l('Watching how people use ambient systems at home or in a car.', 'Beobachten, wie Menschen Umgebungssysteme zu Hause oder im Auto nutzen.') },
            { name: l('Diary studies', 'Tagebuchstudien'), text: l('Participants log moments of comfort and trust over time.', 'Teilnehmende halten Momente von Wohlgefühl und Vertrauen über die Zeit fest.') },
            { name: l('Co-design workshops', 'Co-Design-Workshops'), text: l('Inventing trust signals for interfaces without a screen.', 'Vertrauenssignale für Interfaces ohne Bildschirm entwickeln.') },
          ] },
        },
        {
          tag: l('Quantitative', 'Quantitativ'), title: l('Four quantitative methods', 'Vier quantitative Methoden'),
          note: l('For the how much.', 'Für das Wieviel.'),
          fig: { k: 'list', rows: [
            { name: l('Trust surveys', 'Vertrauensumfragen'), text: l('Validated scales such as S-TIAS, adapted for ambient use.', 'Validierte Skalen wie S-TIAS, angepasst an Umgebungssysteme.') },
            { name: l('A/B/C test', 'A/B/C-Test'), text: l('An opaque, a semi-transparent and a fully transparent prototype.', 'Ein undurchsichtiger, ein halbtransparenter und ein volltransparenter Prototyp.') },
            { name: l('Behaviour log', 'Verhaltenslog'), text: l('Override rates and hand-offs to a human, collected privacy-first.', 'Übersteuerungen und Übergaben an Menschen, datensparsam erhoben.') },
            { name: l('AI-assisted analysis', 'KI-gestützte Auswertung'), text: l('Transcription, sentiment analysis and pattern detection in the research data.', 'Transkription, Stimmungsanalyse und Mustererkennung in den Forschungsdaten.') },
          ] },
        },
        {
          tag: l('Comparison', 'Vergleich'), title: l('One assistant in three versions', 'Ein Assistent in drei Versionen'),
          note: l('The same tasks with three levels of explanation, to see which one changes what people do.', 'Dieselben Aufgaben mit drei Erklärstufen, um zu sehen, welche das Verhalten ändert.'),
          fig: { k: 'list', rows: [
            { name: l('A · Opaque', 'A · Undurchsichtig') },
            { name: l('B · Semi-transparent', 'B · Halbtransparent') },
            { name: l('C · Fully transparent', 'C · Volltransparent') },
          ] },
        },
        {
          tag: l('Sample', 'Stichprobe'), art: 'n:30–50', title: l('People planned, across ages, cultures, neurotypes and levels of tech literacy', 'Geplante Personen, über Alter, Kulturen, Neurotypen und Technikerfahrung hinweg'),
          note: l('Nobody has been recruited.', 'Niemand wurde rekrutiert.'),
        },
      ],
    },
    {
      id: 'build', label: l('Prototyping plan', 'Prototyping-Plan'),
      heading: l('What would be built: voice prototypes and two maps.', 'Was gebaut würde: Sprachprototypen und zwei Karten.'),
      body: l('None of this exists yet. It is the build list of the proposal.', 'Nichts davon existiert bisher. Es ist die Bauliste des Entwurfs.'),
      items: [
        {
          tag: l('Prototypes', 'Prototypen'), title: l('Ambient and voice prototypes', 'Umgebungs- und Sprachprototypen'),
          note: l('Built with Voiceflow, Figma and Wizard-of-Oz sessions, to test three small feedback signals, the “trust pings”.', 'Gebaut mit Voiceflow, Figma und Wizard-of-Oz-Sitzungen, um drei kleine Rückmeldesignale zu testen, die „Trust Pings“.'),
          fig: { k: 'list', rows: [
            { name: l('Audio tones', 'Töne') }, { name: l('Coloured lights', 'Farbige Lichter') }, { name: l('Subtle vibrations', 'Leichte Vibrationen') },
          ] },
        },
        {
          tag: l('Maps', 'Karten'), title: l('Two maps', 'Zwei Karten'),
          note: l('Planned as deliverables of the study.', 'Als Ergebnisse der Studie geplant.'),
          fig: { k: 'list', rows: [
            { name: l('Journey map', 'Journey Map'), text: l('The trust touchpoints from intent to the finished task.', 'Die Vertrauensmomente von der Absicht bis zur erledigten Aufgabe.') },
            { name: l('Control map', 'Control Map'), text: l('The points where a person can take control back from the AI.', 'Die Punkte, an denen ein Mensch der KI die Kontrolle wieder abnehmen kann.') },
          ] },
        },
        {
          tag: l('Ethics', 'Ethik'), title: l('Three commitments', 'Drei Verpflichtungen'),
          note: l('Checked against GDPR, the NIST framework and Microsoft HAX.', 'Geprüft an DSGVO, dem NIST-Rahmenwerk und Microsoft HAX.'),
          fig: { k: 'list', rows: [
            { name: l('Inclusive recruitment', 'Inklusive Rekrutierung'), text: l('People of different ages, cultures, neurotypes and tech literacy.', 'Menschen verschiedener Altersgruppen, Kulturen, Neurotypen und Technikerfahrung.') },
            { name: l('Bias and fairness audits', 'Bias- und Fairness-Audits'), text: l('Testing voice and intent recognition across accents, languages and neurodivergent speech.', 'Sprach- und Absichtserkennung über Akzente, Sprachen und neurodivergente Sprechweisen hinweg testen.') },
            { name: l('Data ethics and privacy', 'Datenethik und Privatsphäre'), text: l('Transparency audits, prototyped “consent moments” and an opt-out switch that works in real time.', 'Transparenz-Audits, prototypische „Einwilligungsmomente“ und ein Opt-out-Schalter, der sofort wirkt.') },
          ] },
        },
      ],
    },
    {
      id: 'principles', label: l('Principles', 'Prinzipien'),
      heading: l('Three principles the study would put to the test.', 'Drei Prinzipien, die die Studie prüfen würde.'),
      body: l('Each one is a sentence a person can say or hear.', 'Jedes ist ein Satz, den ein Mensch sagen oder hören kann.'),
      items: [
        {
          tag: l('Optional visibility', 'Sichtbarkeit auf Wunsch'), title: l('An explanation on demand', 'Eine Erklärung auf Wunsch'),
          note: l('The assistant explains itself when asked, and stays quiet otherwise.', 'Der Assistent erklärt sich, wenn man fragt, und schweigt sonst.'),
          fig: { k: 'say', a: l('“Show me why you did that.”', '„Zeig mir, warum du das getan hast.“') },
        },
        {
          tag: l('Context-aware reassurance', 'Rückversicherung im Kontext'), title: l('A status cue at the right moment', 'Ein Statushinweis im richtigen Moment'),
          note: l('A short notice that builds confidence at the point where a person might doubt.', 'Ein kurzer Hinweis, der dort Sicherheit gibt, wo jemand zweifeln könnte.'),
          fig: { k: 'say', a: l('“Your data stays on-device.”', '„Deine Daten bleiben auf dem Gerät.“') },
        },
        {
          tag: l('Dynamic human fallback', 'Übergabe an Menschen'), title: l('A way out to a person', 'Ein Ausweg zu einem Menschen'),
          note: l('A trigger that hands over to a human at once.', 'Ein Auslöser, der sofort an einen Menschen übergibt.'),
          fig: { k: 'say', a: l('“Connect me with a live agent.”', '„Verbinde mich mit einem Menschen.“') },
        },
      ],
    },
    {
      id: 'reading', label: l('Systems read', 'Gelesene Systeme'),
      heading: l('Four existing systems, read for how they handle trust.', 'Vier bestehende Systeme, gelesen auf ihren Umgang mit Vertrauen.'),
      items: [
        {
          tag: l('Desk research', 'Desk Research'), title: l('Four systems', 'Vier Systeme'),
          note: l('What each one shows about trust without a visible interface.', 'Was jedes über Vertrauen ohne sichtbares Interface zeigt.'),
          fig: { k: 'list', rows: [
            { name: l('IBM Watson / Amelia', 'IBM Watson / Amelia'), text: l('Agents answer common questions and hand over to a human when emotion or ambiguity is detected.', 'Agenten beantworten häufige Fragen und übergeben an Menschen, wenn Emotion oder Mehrdeutigkeit erkannt wird.') },
            { name: l('ChatGPT / voice AI', 'ChatGPT / Sprach-KI'), text: l('The ease of use invites over-delegation: people hand over judgement along with the task.', 'Die Leichtigkeit lädt zum Über-Delegieren ein: Mit der Aufgabe wird auch das Urteil abgegeben.') },
            { name: l('Netflix / Spotify', 'Netflix / Spotify'), text: l('Trust through results: recommendations that keep being right, with almost no explanation.', 'Vertrauen durch Ergebnisse: Empfehlungen, die immer wieder passen, fast ohne Erklärung.') },
            { name: l('Retail and healthcare', 'Handel und Gesundheit'), text: l('Hands-free check-ins, health reminders and ambient prompts in smart homes.', 'Freihändige Check-ins, Gesundheitserinnerungen und Umgebungshinweise im Smart Home.') },
          ] },
        },
        {
          tag: l('Outlook', 'Ausblick'), title: l('Six features for 2025 to 2030', 'Sechs Funktionen für 2025 bis 2030'),
          note: l('Where the proposal expects trust-building features to go.', 'Wohin sich vertrauensbildende Funktionen laut Entwurf entwickeln.'),
          fig: { k: 'list', rows: [
            { name: l('Real-time explainability', 'Erklärung in Echtzeit'), text: l('Ask by voice: “AI, why did you do that?”', 'Per Stimme fragen: „KI, warum hast du das getan?“') },
            { name: l('Human hand-off triggers', 'Auslöser für die Übergabe'), text: l('Detect anxiety or an emergency and offer a person.', 'Angst oder einen Notfall erkennen und einen Menschen anbieten.') },
            { name: l('Personalised transparency', 'Persönliche Transparenz'), text: l('Each person sets how much explanation they get.', 'Jede Person legt fest, wie viel Erklärung sie bekommt.') },
            { name: l('Edge AI for privacy', 'Edge-KI für Privatsphäre'), text: l('Sensitive data is processed on the device.', 'Sensible Daten werden auf dem Gerät verarbeitet.') },
            { name: l('Embedded empathy', 'Eingebaute Empathie'), text: l('Emotion sensing and context shape the reply.', 'Emotionserkennung und Kontext formen die Antwort.') },
            { name: l('Distributed agents', 'Verteilte Agenten'), text: l('Several agents coordinate securely across a home or a company.', 'Mehrere Agenten stimmen sich sicher in einem Haushalt oder Unternehmen ab.') },
          ] },
        },
      ],
    },
  ],
};

/* ── Nexus PM ────────────────────────────────────────────────────────────────
   Source: nexuspm.html. The three sketches are his original images; the
   prototype is his coded build under his own domain. The table's ticks come
   from the icons of the original page. Not on file, so not here: how many
   people were interviewed or saw the sketches, a high-fidelity Figma file.   */
const NEXUS_URL = 'https://www.priyanshuux.com/Nexus_PM/';
const NEXUSPM: Full = {
  title: l('Three sketches, one tree, four flows and a prototype that runs.', 'Drei Skizzen, ein Baum, vier Abläufe und ein Prototyp, der läuft.'),
  lede: l(
    'A four-week concept of my own. The sketches are the originals. The prototype is coded and runs in the browser.',
    'Ein eigenes Konzept aus vier Wochen. Die Skizzen sind die Originale. Der Prototyp ist programmiert und läuft im Browser.',
  ),
  groups: [
    {
      id: 'market', label: l('Market and people', 'Markt und Menschen'),
      heading: l('Three tools log what happened. None forecasts.', 'Drei Tools protokollieren, was war. Keines sagt voraus.'),
      body: l('I compared Jira, Asana and Monday.com feature by feature and wrote two personas with opposite needs.', 'Ich habe Jira, Asana und Monday.com Funktion für Funktion verglichen und zwei Personas mit gegensätzlichem Bedarf beschrieben.'),
      items: [
        {
          tag: l('Market', 'Markt'), title: l('Three competitors, five features', 'Drei Wettbewerber, fünf Funktionen'),
          note: l('All three are good at tracking tasks. None of them predicts a risk or simulates a change.', 'Alle drei sind gut im Verfolgen von Aufgaben. Keines sagt ein Risiko voraus oder simuliert eine Änderung.'),
          fig: { k: 'table', cols: ['Jira', 'Asana', 'Monday.com', 'Nexus PM'], rows: [
            { name: l('Predictive risk analysis', 'Risikovorhersage'), cells: ['n', 'n', 'n', 'y'] },
            { name: l('AI-driven insights', 'KI-gestützte Einblicke'), cells: [l('Limited', 'Begrenzt'), l('Limited', 'Begrenzt'), l('Limited', 'Begrenzt'), l('Core feature', 'Kernfunktion')] },
            { name: l('Team capacity planning', 'Kapazitätsplanung'), cells: [l('Add-on', 'Add-on'), 'y', 'y', 'y'] },
            { name: l('Impact simulation', 'Auswirkungssimulation'), cells: ['n', 'n', 'n', 'y'] },
            { name: l('Automated reporting', 'Automatische Berichte'), cells: ['y', 'y', 'y', 'y'] },
          ] },
        },
        {
          tag: l('Persona', 'Persona'), title: l('Sarah, the strategic PM', 'Sarah, die strategische Projektleiterin'),
          note: l('She wants one number per project and a warning before the problem.', 'Sie will eine Zahl pro Projekt und eine Warnung vor dem Problem.'),
          fig: { k: 'persona', name: 'Sarah', who: l('Runs a portfolio of five to seven high-stakes projects', 'Führt ein Portfolio von fünf bis sieben kritischen Projekten'),
            quote: l('I need to see the forest, not just the trees. Give me the one number that tells me if a project is okay, and tell me where the next fire will be before it starts.', 'Ich muss den Wald sehen, nicht nur die Bäume. Gib mir die eine Zahl, die sagt, ob ein Projekt in Ordnung ist, und sag mir, wo es als Nächstes brennt, bevor es anfängt.') },
        },
        {
          tag: l('Persona', 'Persona'), title: l('David, the team lead', 'David, der Teamleiter'),
          note: l('He wants to see who is overloaded without tracking every task.', 'Er will sehen, wer überlastet ist, ohne jede Aufgabe nachzuhalten.'),
          fig: { k: 'persona', name: 'David', who: l('Leads a team of eight developers and designers', 'Leitet ein Team aus acht Entwicklern und Designern'),
            quote: l('My team’s well-being is my top priority. I need a way to protect them from overload and ensure workloads are fair, but I can’t track every single task manually.', 'Das Wohl meines Teams hat für mich oberste Priorität. Ich brauche einen Weg, es vor Überlastung zu schützen und die Arbeit fair zu verteilen, aber ich kann nicht jede Aufgabe von Hand nachhalten.') },
        },
        {
          tag: l('Constraints', 'Rahmen'), title: l('Three hard parts', 'Drei schwere Stellen'),
          note: l('The questions every screen had to answer.', 'Die Fragen, die jeder Screen beantworten musste.'),
          fig: { k: 'list', rows: [
            { name: l('Data complexity', 'Datenkomplexität'), text: l('How do Jira, Slack and GitHub become one account of a project without burying the user in noise?', 'Wie wird aus Jira, Slack und GitHub ein Bild eines Projekts, ohne den Nutzer im Rauschen zu begraben?') },
            { name: l('Trust in the AI', 'Vertrauen in die KI'), text: l('A recommendation has to show why, next to what.', 'Eine Empfehlung muss das Warum neben dem Was zeigen.') },
            { name: l('Simplicity', 'Einfachheit'), text: l('Risk forecasts and simulations have to be readable at once for a busy project manager.', 'Risikoprognosen und Simulationen müssen für eine beschäftigte Projektleitung sofort lesbar sein.') },
          ] },
        },
      ],
    },
    {
      id: 'structure', label: l('Structure', 'Struktur'),
      heading: l('Six sections and four flows.', 'Sechs Bereiche und vier Abläufe.'),
      body: l('The tree fixes where everything lives. Each flow follows one persona through one job.', 'Der Baum legt fest, wo alles liegt. Jeder Ablauf folgt einer Persona durch eine Aufgabe.'),
      items: [
        {
          tag: l('Information architecture', 'Informationsarchitektur'), title: l('Six sections', 'Sechs Bereiche'),
          note: l('Intelligence holds the forecast, the risk matrix and the resource simulator.', 'Intelligence enthält die Prognose, die Risikomatrix und den Ressourcen-Simulator.'),
          fig: { k: 'tree', root: 'Nexus PM', branches: [
            { name: 'Home', leaves: ['AI Daily Briefing', 'Personal Hub', 'Live Feed', 'Recommendations', 'Upcoming Milestones', 'Priority Email'] },
            { name: 'Projects', leaves: ['All Projects View', 'Project Detail', 'AI Summary', 'Task Board', 'Burn-down Chart', 'Budget Analysis', 'Team Health', 'Communication Hub', 'Blockers & Resolutions', 'Activity Log'] },
            { name: 'Goals', leaves: ['Strategic Metrics', 'AI Strategy Summary', 'Objectives & Key Results'] },
            { name: 'Intelligence', leaves: ['Health & Forecast', 'Portfolio Risk Matrix', 'Budget Tracker', 'Anomaly Detection', 'Resource Simulator'] },
            { name: 'Activity', leaves: ['AI Weekly Digest', 'Activity Timeline', 'Filters'] },
            { name: 'Settings', leaves: ['My Profile', 'AI Controls', 'Notifications', 'Connected Apps', 'Workspace', 'Security'] },
          ] },
        },
        {
          tag: l('User flows', 'User Flows'), title: l('Four flows', 'Vier Abläufe'),
          note: l('Two for Sarah, two for David. In each one the AI does a step the user would otherwise do by hand.', 'Zwei für Sarah, zwei für David. In jedem übernimmt die KI einen Schritt, den man sonst von Hand machen würde.'),
          fig: { k: 'flows', flows: [
            { name: l('Simulating a change', 'Eine Änderung simulieren'),
              text: l('Sarah sees the knock-on effects of a decision without calculating them by hand.', 'Sarah sieht die Folgen einer Entscheidung, ohne sie von Hand zu berechnen.'),
              steps: [l('Open Intelligence', 'Intelligence öffnen'), l('Select a scenario', 'Szenario wählen'), l('Adjust the variables', 'Variablen anpassen'), l('Run the simulation', 'Simulation starten'), l('Review the impact', 'Auswirkung prüfen')] },
            { name: l('Starting a project from a prompt', 'Ein Projekt aus einem Prompt anlegen'),
              text: l('A rough project idea becomes a structured plan the user can edit.', 'Aus einer groben Projektidee wird ein strukturierter Plan, den man bearbeiten kann.'),
              steps: [l('New project', 'Neues Projekt'), l('Describe the goal in a prompt', 'Ziel im Prompt beschreiben'), l('The AI generates plan and tasks', 'Die KI erzeugt Plan und Aufgaben'), l('Review and edit', 'Prüfen und bearbeiten'), l('Project created', 'Projekt angelegt')] },
            { name: l('Resolving a risk', 'Ein Risiko auflösen'),
              text: l('David deals with a detected problem before it derails the project.', 'David kümmert sich um ein erkanntes Problem, bevor es das Projekt aus der Bahn wirft.'),
              steps: [l('The AI raises a risk alert', 'Die KI meldet ein Risiko'), l('View the details', 'Details ansehen'), l('Review the AI’s suggestions', 'Vorschläge der KI prüfen'), l('Select and apply an action', 'Maßnahme wählen und anwenden'), l('Risk mitigated', 'Risiko gemindert')] },
            { name: l('Rebalancing the workload', 'Die Arbeitslast neu verteilen'),
              text: l('David keeps the team’s load fair without micromanaging.', 'David hält die Last im Team fair, ohne Mikromanagement.'),
              steps: [l('Review the team’s workload', 'Arbeitslast des Teams ansehen'), l('Identify the overloaded member', 'Überlastete Person erkennen'), l('Ask the AI for a rebalance plan', 'Die KI um einen Ausgleichsplan bitten'), l('Apply the suggestion', 'Vorschlag anwenden')] },
          ] },
        },
      ],
    },
    {
      id: 'sketches', label: l('Sketches', 'Skizzen'),
      heading: l('Three sketches before any screen.', 'Drei Skizzen vor dem ersten Screen.'),
      body: l(
        'Low fidelity, to settle the hierarchy of dense data first. The people who saw them preferred the modular dashboard, because they could arrange it. They found the first simulation input too complex, so it became a choice of scenarios.',
        'Low Fidelity, um zuerst die Hierarchie dichter Daten zu klären. Wer sie sah, bevorzugte das modulare Dashboard, weil man es selbst anordnen konnte. Die erste Simulationseingabe war ihnen zu komplex, also wurde daraus eine Auswahl von Szenarien.',
      ),
      items: [
        {
          tag: l('Sketch', 'Skizze'), art: 'img:/work/nexus/dashboard.jpg', title: l('Dashboard', 'Dashboard'),
          note: l('A modular layout of cards, so the most critical information comes first.', 'Ein modulares Layout aus Karten, damit das Wichtigste zuerst kommt.'),
        },
        {
          tag: l('Sketch', 'Skizze'), art: 'img:/work/nexus/project.jpg', title: l('Project health', 'Projektzustand'),
          note: l('How to show a health score together with the factors behind it.', 'Wie sich ein Zustandswert zusammen mit seinen Ursachen zeigen lässt.'),
        },
        {
          tag: l('Sketch', 'Skizze'), art: 'img:/work/nexus/resource.jpg', title: l('Team resource allocator', 'Ressourcenverteilung im Team'),
          note: l('Ways to show workload so it is obvious who is over or under capacity.', 'Wege, die Arbeitslast so zu zeigen, dass sofort klar ist, wer über oder unter Kapazität liegt.'),
        },
      ],
    },
    {
      id: 'build', label: l('Build', 'Umsetzung'),
      heading: l('The prototype is coded and runs.', 'Der Prototyp ist programmiert und läuft.'),
      body: l('The interface is calm on purpose: slate greys, one purple for actions, and green, yellow and red only for status.', 'Die Oberfläche ist mit Absicht ruhig: Schiefergrau, ein Violett für Aktionen und Grün, Gelb und Rot nur für Status.'),
      items: [
        {
          tag: l('Style guide', 'Styleguide'), title: l('Inter and six colours', 'Inter und sechs Farben'),
          note: l('Inter for legibility on a data-heavy screen. Purple marks actions; green, yellow and red mark status.', 'Inter für Lesbarkeit auf datenreichen Screens. Violett markiert Aktionen; Grün, Gelb und Rot markieren Status.'),
          fig: { k: 'swatches', face: 'Inter', colors: [
            { hex: '#8A3FFC', role: l('Primary', 'Primär') }, { hex: '#1E293B', role: l('Headings', 'Überschriften') }, { hex: '#F8FAFC', role: l('Background', 'Hintergrund') },
            { hex: '#16A34A', role: l('Success', 'Erfolg') }, { hex: '#F59E0B', role: l('Warning', 'Warnung') }, { hex: '#EF4444', role: l('Danger', 'Gefahr') },
          ] },
        },
        {
          tag: l('Prototype', 'Prototyp'), title: l('The coded prototype', 'Der programmierte Prototyp'), href: NEXUS_URL,
          note: l('The whole concept as a working front end. Load it here or open it in its own tab.', 'Das ganze Konzept als funktionierendes Frontend. Hier laden oder in einem eigenen Tab öffnen.'),
          fig: { k: 'embed', src: NEXUS_URL, frame: 'window', host: 'priyanshuux.com' },
        },
      ],
    },
  ],
};

/* ── Shoppio ─────────────────────────────────────────────────────────────────
   Source: shoppio.html. The prototype and the screens are his Figma file,
   requested only after a click. Not on file, so not here: wireframes (the
   original page has no chapter 4), survey or test counts, screens as images. */
const SHOPPIO: Full = {
  title: l('One Figma file, from sign-up to the order.', 'Eine Figma-Datei, von der Anmeldung bis zur Bestellung.'),
  lede: l(
    'A four-week project of my own for a mobile furniture shop. The research artefacts are redrawn from my original write-up. The prototype is the original Figma file.',
    'Ein eigenes Projekt aus vier Wochen für einen mobilen Möbelshop. Die Research-Artefakte sind nach meiner ursprünglichen Dokumentation neu gezeichnet. Der Prototyp ist die originale Figma-Datei.',
  ),
  groups: [
    {
      id: 'problem', label: l('Problem and answer', 'Problem und Antwort'),
      heading: l('Three problems, four answers.', 'Drei Probleme, vier Antworten.'),
      items: [
        {
          tag: l('Problem', 'Problem'), title: l('Three problems', 'Drei Probleme'),
          note: l('What makes buying furniture online hard.', 'Was den Möbelkauf im Netz schwer macht.'),
          fig: { k: 'list', rows: [
            { name: l('Overwhelming choice', 'Zu viel Auswahl'), text: l('Scrolling through thousands of items ends in decision fatigue and abandoned carts.', 'Das Scrollen durch Tausende Artikel endet in Entscheidungsmüdigkeit und abgebrochenen Warenkörben.') },
            { name: l('Unclear value', 'Unklarer Wert'), text: l('Quality and long-term value are hard to judge from photos.', 'Qualität und Haltbarkeit lassen sich an Fotos schwer beurteilen.') },
            { name: l('No curation', 'Keine Kuratierung'), text: l('Most shops offer no collections for a particular taste.', 'Die meisten Shops bieten keine Kollektionen für einen bestimmten Geschmack.') },
          ] },
        },
        {
          tag: l('Answer', 'Antwort'), title: l('Four answers', 'Vier Antworten'),
          note: l('The four promises every screen was checked against.', 'Die vier Zusagen, an denen jeder Screen geprüft wurde.'),
          fig: { k: 'list', rows: [
            { name: l('Curated collections', 'Kuratierte Kollektionen'), text: l('Themed collections replace the endless catalogue.', 'Thematische Kollektionen ersetzen den endlosen Katalog.') },
            { name: l('Simplified browsing', 'Einfaches Stöbern'), text: l('Filters and search in plain words.', 'Filter und Suche in einfachen Worten.') },
            { name: l('Transparent details', 'Klare Angaben'), text: l('Material, dimensions and reviews on every item.', 'Material, Maße und Bewertungen bei jedem Artikel.') },
            { name: l('Affordable options', 'Bezahlbare Auswahl'), text: l('Good-looking furniture at prices people can pay.', 'Schöne Möbel zu Preisen, die man bezahlen kann.') },
          ] },
        },
      ],
    },
    {
      id: 'market', label: l('Market and people', 'Markt und Menschen'),
      heading: l('Three shops compared, two shoppers described.', 'Drei Shops verglichen, zwei Kunden beschrieben.'),
      items: [
        {
          tag: l('Market', 'Markt'), title: l('Three competitors, six criteria', 'Drei Wettbewerber, sechs Kriterien'),
          note: l('IKEA is strongest on inspiration and weakest on reviews. Urban Ladder has no fast login. The ratings are my own reading; the Shoppio column is the target I set.', 'IKEA ist bei Inspiration am stärksten und bei Bewertungen am schwächsten. Urban Ladder hat keinen schnellen Login. Die Einstufungen sind meine eigene Lesart; die Shoppio-Spalte ist mein Ziel.'),
          fig: { k: 'table', cols: ['Pepperfry', 'Urban Ladder', 'IKEA', 'Shoppio'], rows: [
            { name: l('User experience', 'Nutzererlebnis'), cells: [l('Good', 'Gut'), l('Good', 'Gut'), l('Good', 'Gut'), l('Excellent', 'Sehr gut')] },
            { name: l('AR “view in room”', 'AR „Im Raum ansehen“'), cells: ['y', 'y', 'y', 'y'] },
            { name: l('Curation and inspiration', 'Kuratierung und Inspiration'), cells: [l('Good', 'Gut'), l('Good', 'Gut'), l('Excellent', 'Sehr gut'), l('Excellent', 'Sehr gut')] },
            { name: l('Fast login', 'Schneller Login'), cells: ['y', 'n', 'y', 'y'] },
            { name: l('Customer reviews', 'Kundenbewertungen'), cells: [l('Good', 'Gut'), l('Good', 'Gut'), l('Average', 'Mittel'), l('Excellent', 'Sehr gut')] },
            { name: l('Sustainable products', 'Nachhaltige Produkte'), cells: ['y', 'y', 'y', 'y'] },
          ] },
        },
        {
          tag: l('Persona', 'Persona'), title: l('Maya, the renter', 'Maya, die Mieterin'),
          note: l('The shopper with taste and a tight budget.', 'Die Kundin mit Geschmack und knappem Budget.'),
          fig: { k: 'persona', name: 'Maya', who: l('26, graphic designer', '26, Grafikdesignerin'),
            about: l('Wants her flat to look like the blogs she reads, on a tight budget and without permanent changes.', 'Möchte, dass ihre Wohnung aussieht wie in den Blogs, die sie liest, mit knappem Budget und ohne dauerhafte Umbauten.'),
            goals: [l('Find affordable, trendy pieces', 'Bezahlbare, aktuelle Stücke finden'), l('See them in her own space', 'Sie im eigenen Raum sehen')],
            pains: [l('Too many options', 'Zu viele Optionen'), l('Doubts about items she can only see online', 'Zweifel an Artikeln, die sie nur online sieht')],
            quote: l('I want my place to look good, but I don’t have thousands to spend.', 'Ich will, dass meine Wohnung gut aussieht, aber ich habe keine Tausende übrig.') },
        },
        {
          tag: l('Persona', 'Persona'), title: l('David, the upgrader', 'David, der Aufsteiger'),
          note: l('The shopper with a house to fill and no time.', 'Der Kunde mit einem Haus zum Einrichten und ohne Zeit.'),
          fig: { k: 'persona', name: 'David', who: l('35, project manager', '35, Projektmanager'),
            about: l('Has just bought his first house with his partner and wants durable, good-looking pieces.', 'Hat mit seiner Partnerin gerade das erste Haus gekauft und sucht langlebige, schöne Stücke.'),
            goals: [l('Find furniture sets that fit together', 'Möbelsets finden, die zusammenpassen'), l('Read detailed reviews he can trust', 'Ausführliche, verlässliche Bewertungen lesen')],
            pains: [l('No time to shop in stores', 'Keine Zeit für Möbelhäuser'), l('Dislikes complicated assembly', 'Mag keinen komplizierten Aufbau')],
            quote: l('We need good quality furniture but have no idea where to start.', 'Wir brauchen gute Möbel, haben aber keine Ahnung, wo wir anfangen sollen.') },
        },
      ],
    },
    {
      id: 'structure', label: l('Structure', 'Struktur'),
      heading: l('Three trees and one path to the order.', 'Drei Bäume und ein Weg zur Bestellung.'),
      items: [
        {
          tag: l('Information architecture', 'Informationsarchitektur'), title: l('Home, cart and profile', 'Start, Warenkorb und Profil'),
          note: l('Drawn before any screen.', 'Gezeichnet vor dem ersten Screen.'),
          fig: { k: 'tree', branches: [
            { name: 'Home', leaves: ['Search bar', 'Cart', 'Notification', 'Profile', 'Category'] },
            { name: 'Cart', leaves: ['Add product', 'Delete product', 'Payment', 'Promo code'] },
            { name: 'Profile', leaves: ['My order', 'Shipping address', 'Payment method', 'My reviews', 'Setting'] },
          ] },
        },
        {
          tag: l('App flow', 'App-Ablauf'), title: l('The app flow in thirteen steps', 'Der App-Ablauf in dreizehn Schritten'),
          note: l('From sign-up to the order. Search splits into a free search and a search with filter and sort. After the order the path ends in tracking it or in writing a review.', 'Von der Anmeldung bis zur Bestellung. Die Suche teilt sich in freie Suche und Suche mit Filter und Sortierung. Nach der Bestellung endet der Weg im Verfolgen der Lieferung oder im Schreiben einer Bewertung.'),
          fig: { k: 'flow', steps: [
            l('Sign up / log in', 'Registrieren / Anmelden'), l('Home', 'Start'), l('Product discovery', 'Produkte entdecken'), l('Free search', 'Freie Suche'), l('Search with filter and sort', 'Suche mit Filter und Sortierung'),
            l('Select the product', 'Produkt auswählen'), l('Enter the shipping address', 'Lieferadresse eingeben'), l('Order placed', 'Bestellung aufgegeben'), l('Thank-you screen', 'Dankesseite'),
            l('Track the order', 'Bestellung verfolgen'), l('Exit', 'Ende'), l('Write a review', 'Bewertung schreiben'), l('Exit', 'Ende'),
          ] },
        },
      ],
    },
    {
      id: 'prototype', label: l('Prototype', 'Prototyp'),
      heading: l('Every screen is in the Figma file.', 'Jeder Screen liegt in der Figma-Datei.'),
      items: [
        {
          tag: l('Prototype', 'Prototyp'), title: l('The interactive prototype', 'Der interaktive Prototyp'),
          href: 'https://www.figma.com/proto/UEgDrohOuqm186EKypHyiH/Shoppio?node-id=2-3492&starting-point-node-id=27%3A80',
          note: l('Click through from browsing to the order.', 'Vom Stöbern bis zur Bestellung durchklicken.'),
          fig: { k: 'embed', frame: 'phone', host: 'figma.com', src: 'https://embed.figma.com/proto/UEgDrohOuqm186EKypHyiH/Shoppio?page-id=0%3A1&node-id=2-3492&p=f&viewport=82%2C42%2C0.21&scaling=scale-down&content-scaling=fixed&starting-point-node-id=27%3A80&embed-host=share' },
        },
        {
          tag: l('All screens', 'Alle Screens'), title: l('Every screen on one canvas', 'Alle Screens auf einer Fläche'),
          href: 'https://www.figma.com/design/UEgDrohOuqm186EKypHyiH/Shoppio?node-id=0-1',
          note: l('The Figma design file with all screens side by side.', 'Die Figma-Designdatei mit allen Screens nebeneinander.'),
          fig: { k: 'embed', frame: 'window', host: 'figma.com', src: 'https://embed.figma.com/design/UEgDrohOuqm186EKypHyiH/Shoppio?node-id=0-1&embed-host=share' },
        },
      ],
    },
  ],
};

/* ── WellNexus ───────────────────────────────────────────────────────────────
   Source: wellnexus.html. The original page and the current case page differ
   on whether interviews were run (see STATE.md); this page shows the
   artefacts and says nothing about where the personas came from.           */
const WELLNEXUS: Full = {
  title: l('Three people, three flows, one Figma file.', 'Drei Personen, drei Abläufe, eine Figma-Datei.'),
  lede: l(
    'A two-week sprint of my own for a health app. The research artefacts are redrawn from my original write-up. The prototype is the original Figma file.',
    'Ein eigener Sprint aus zwei Wochen für eine Gesundheits-App. Die Research-Artefakte sind nach meiner ursprünglichen Dokumentation neu gezeichnet. Der Prototyp ist die originale Figma-Datei.',
  ),
  groups: [
    {
      id: 'problem', label: l('Problem and answer', 'Problem und Antwort'),
      heading: l('Health care lives in too many apps.', 'Gesundheit verteilt sich auf zu viele Apps.'),
      items: [
        {
          tag: l('Problem', 'Problem'), title: l('Three problems', 'Drei Probleme'),
          note: l('What patients and caregivers run into.', 'Worauf Patienten und Angehörige stoßen.'),
          fig: { k: 'list', rows: [
            { name: l('A fragmented system', 'Ein zersplittertes System'), text: l('Several apps, paper records and clinic portals, and no single source of truth.', 'Mehrere Apps, Papierakten und Klinikportale und keine einzige verlässliche Quelle.') },
            { name: l('Chronic inefficiency', 'Dauernde Reibung'), text: l('Phone calls, long waits and administrative hurdles.', 'Anrufe, lange Wartezeiten und Verwaltungshürden.') },
            { name: l('Risk of errors', 'Fehlerrisiko'), text: l('Poorly tracked information leads to missed appointments and gaps in care.', 'Schlecht nachgehaltene Informationen führen zu verpassten Terminen und Lücken in der Versorgung.') },
          ] },
        },
        {
          tag: l('Answer', 'Antwort'), title: l('Four answers', 'Vier Antworten'),
          note: l('One app for the whole of a person’s care.', 'Eine App für die gesamte Versorgung einer Person.'),
          fig: { k: 'list', rows: [
            { name: l('Unified dashboard', 'Ein Dashboard'), text: l('Appointments, messages and records in one place.', 'Termine, Nachrichten und Unterlagen an einem Ort.') },
            { name: l('Effortless booking', 'Einfache Buchung'), text: l('Find, book and manage appointments.', 'Termine finden, buchen und verwalten.') },
            { name: l('Simplified pharmacy', 'Einfache Apotheke'), text: l('Order refills and manage prescriptions.', 'Nachbestellen und Rezepte verwalten.') },
            { name: l('Secure access', 'Sicherer Zugang'), text: l('Health data in one secured place.', 'Gesundheitsdaten an einem gesicherten Ort.') },
          ] },
        },
        {
          tag: l('Market', 'Markt'), title: l('Three competitors, five features', 'Drei Wettbewerber, fünf Funktionen'),
          note: l('The existing apps are specialised, so people switch between them for booking, records and prescriptions.', 'Die bestehenden Apps sind spezialisiert, also wechselt man für Buchung, Unterlagen und Rezepte zwischen ihnen.'),
          fig: { k: 'table', cols: ['Zocdoc', 'MyChart', 'GoodRx', 'WellNexus'], rows: [
            { name: l('Appointment booking', 'Terminbuchung'), cells: ['y', 'y', 'n', 'y'] },
            { name: l('Medical records access', 'Zugriff auf Unterlagen'), cells: ['n', 'y', 'n', 'y'] },
            { name: l('Prescription management', 'Rezeptverwaltung'), cells: ['n', 'y', 'y', 'y'] },
            { name: l('Integrated telehealth', 'Integrierte Telemedizin'), cells: ['y', 'y', 'n', 'y'] },
            { name: l('Symptom tracker', 'Symptomtagebuch'), cells: ['n', 'y', 'n', 'y'] },
          ] },
        },
      ],
    },
    {
      id: 'people', label: l('People', 'Menschen'),
      heading: l('A caregiver, a patient and a parent.', 'Eine Angehörige, ein Patient und ein Vater.'),
      items: [
        {
          tag: l('Persona', 'Persona'), title: l('Priya, the caregiver', 'Priya, die Angehörige'),
          note: l('She manages someone else’s care next to a full job.', 'Sie organisiert die Versorgung eines anderen Menschen neben einem vollen Job.'),
          fig: { k: 'persona', name: 'Priya', who: l('34, software developer', '34, Softwareentwicklerin'),
            about: l('Balances a demanding job with her ageing mother’s complex health needs.', 'Verbindet einen fordernden Beruf mit der aufwendigen Versorgung ihrer alternden Mutter.'),
            goals: [l('Track all of her mother’s appointments', 'Alle Termine ihrer Mutter im Blick haben'), l('Manage prescription schedules', 'Medikamentenpläne verwalten')],
            pains: [l('Hours lost on phone calls', 'Stunden am Telefon'), l('Fear of forgetting a critical detail', 'Angst, ein wichtiges Detail zu vergessen')],
            quote: l('I’m terrified I’ll mix up a detail in my mom’s care.', 'Ich habe panische Angst, bei der Versorgung meiner Mutter etwas zu verwechseln.') },
        },
        {
          tag: l('Persona', 'Persona'), title: l('Alex, the patient', 'Alex, der Patient'),
          note: l('He wants to stay on top of a new diagnosis.', 'Er will bei einer neuen Diagnose den Überblick behalten.'),
          fig: { k: 'persona', name: 'Alex', who: l('28, freelancer', '28, Freiberufler'),
            about: l('Recently diagnosed with a chronic condition and overwhelmed by a disjointed health system.', 'Hat vor Kurzem eine chronische Diagnose bekommen und ist vom zersplitterten Gesundheitssystem überfordert.'),
            goals: [l('Track symptoms and vitals', 'Symptome und Werte festhalten'), l('Reach lab results easily', 'Laborwerte leicht erreichen')],
            pains: [l('His medical data is scattered', 'Seine Daten sind verstreut'), l('Feels out of control of his health', 'Fühlt sich seiner Gesundheit ausgeliefert')],
            quote: l('I want to be proactive, but my health data is everywhere.', 'Ich will selbst aktiv sein, aber meine Gesundheitsdaten liegen überall.') },
        },
        {
          tag: l('Persona', 'Persona'), title: l('Robert, the parent', 'Robert, der Vater'),
          note: l('He wants to manage on his own and needs it simple.', 'Er will allein zurechtkommen und braucht es einfach.'),
          fig: { k: 'persona', name: 'Robert', who: l('68, retired', '68, im Ruhestand'),
            about: l('Values his independence, is intimidated by complex technology and relies on his daughter.', 'Schätzt seine Unabhängigkeit, scheut komplizierte Technik und verlässt sich auf seine Tochter.'),
            goals: [l('Know his appointment dates', 'Seine Termine kennen'), l('Get simple medication reminders', 'Einfache Erinnerungen an Medikamente')],
            pains: [l('Confused by complex apps', 'Komplexe Apps verwirren ihn'), l('Hates feeling like a burden', 'Will niemandem zur Last fallen')],
            quote: l('I just want a simple way to see my next check-up.', 'Ich will einfach nur sehen, wann meine nächste Untersuchung ist.') },
        },
        {
          tag: l('User stories', 'User Stories'), title: l('Three user stories', 'Drei User Stories'),
          note: l('The scenarios the core features were designed for.', 'Die Szenarien, für die die Kernfunktionen entworfen wurden.'),
          fig: { k: 'list', rows: [
            { name: l('Booking a specialist', 'Einen Facharzt buchen'), text: l('Priya books a follow-up for her father in her lunch break: she filters specialists, sees the free times, books one and gets a confirmation at once.', 'Priya bucht in der Mittagspause einen Folgetermin für ihren Vater: Sie filtert Fachärzte, sieht freie Zeiten, bucht und bekommt sofort eine Bestätigung.') },
            { name: l('Refilling a prescription', 'Ein Rezept nachbestellen'), text: l('Alex gets a reminder that his medication is running low and requests a refill for delivery from the app.', 'Alex bekommt eine Erinnerung, dass sein Medikament zur Neige geht, und bestellt in der App eine Lieferung nach.') },
            { name: l('Reading test results', 'Befunde lesen'), text: l('Two days after a blood test Alex is notified, opens the numbers and reads an explanation without jargon.', 'Zwei Tage nach einer Blutuntersuchung wird Alex benachrichtigt, öffnet die Werte und liest eine Erklärung ohne Fachsprache.') },
          ] },
        },
      ],
    },
    {
      id: 'structure', label: l('Structure', 'Struktur'),
      heading: l('Six sections, and three flows of five or six steps.', 'Sechs Bereiche und drei Abläufe mit fünf oder sechs Schritten.'),
      items: [
        {
          tag: l('Information architecture', 'Informationsarchitektur'), title: l('Sign-in and six sections', 'Anmeldung und sechs Bereiche'),
          note: l('The structure behind the navigation.', 'Die Struktur hinter der Navigation.'),
          fig: { k: 'tree', root: 'WellNexus', branches: [
            { name: 'Start', leaves: ['Splash screen', 'Login', 'Sign up', 'Forgot password'] },
            { name: 'Home', leaves: ['Search', 'Specialist', 'Doctor category', 'Available doctor'] },
            { name: 'Doctors', leaves: ['All doctors', 'Profile', 'Book appointment', 'Select time & date', 'Payment'] },
            { name: 'Messages', leaves: ['In-app messages'] },
            { name: 'Pharmacy', leaves: ['Buy now', 'Add to cart', 'Checkout', 'Payment', 'Track order'] },
            { name: 'Calendar', leaves: ['Appointment dates', 'Cancel', 'Reschedule'] },
            { name: 'Profile', leaves: ['My saved', 'Appointment', 'Payment methods', 'FAQ', 'Log out'] },
          ] },
        },
        {
          tag: l('User flows', 'User Flows'), title: l('Three flows', 'Drei Abläufe'),
          note: l('One for each core feature. The aim was five to six steps for a critical task.', 'Einer für jede Kernfunktion. Ziel waren fünf bis sechs Schritte für eine wichtige Aufgabe.'),
          fig: { k: 'flows', flows: [
            { name: l('Booking an appointment', 'Einen Termin buchen'),
              steps: [l('Dashboard', 'Dashboard'), l('Search for a doctor', 'Arzt suchen'), l('Select the doctor', 'Arzt auswählen'), l('Choose a time slot', 'Termin wählen'), l('Confirm and pay', 'Bestätigen und bezahlen'), l('Success', 'Erfolg')] },
            { name: l('Ordering medication', 'Medikamente bestellen'),
              steps: [l('Dashboard', 'Dashboard'), l('Pharmacy', 'Apotheke'), l('Search for the medication', 'Medikament suchen'), l('Add to cart', 'In den Warenkorb'), l('Checkout', 'Kasse'), l('Track the order', 'Bestellung verfolgen')] },
            { name: l('Managing appointments', 'Termine verwalten'),
              steps: [l('Dashboard', 'Dashboard'), l('My appointments', 'Meine Termine'), l('Select the appointment', 'Termin auswählen'), l('Cancel or reschedule', 'Absagen oder verschieben'), l('Confirmation', 'Bestätigung')] },
          ] },
        },
      ],
    },
    {
      id: 'prototype', label: l('Look and prototype', 'Gestaltung und Prototyp'),
      heading: l('Inter, one deep navy, and every screen in Figma.', 'Inter, ein tiefes Marineblau und jeder Screen in Figma.'),
      items: [
        {
          tag: l('Style guide', 'Styleguide'), title: l('Inter and five colours', 'Inter und fünf Farben'),
          note: l('White and cool greys, with one deep navy for buttons. Line icons throughout.', 'Weiß und kühle Grautöne, dazu ein tiefes Marineblau für Schaltflächen. Durchgehend Linien-Icons.'),
          fig: { k: 'swatches', face: 'Inter', colors: [{ hex: '#221479' }, { hex: '#FFFFFF' }, { hex: '#101623' }, { hex: '#717784' }, { hex: '#A1A8B0' }] },
        },
        {
          tag: l('Prototype', 'Prototyp'), title: l('The interactive prototype', 'Der interaktive Prototyp'),
          href: 'https://www.figma.com/proto/uiGEz3DPUlyoIYhZjYWH0x/WellNexus?node-id=1-4431&starting-point-node-id=1%3A4470',
          note: l('Click through booking, pharmacy and calendar.', 'Durch Buchung, Apotheke und Kalender klicken.'),
          fig: { k: 'embed', frame: 'phone', host: 'figma.com', src: 'https://embed.figma.com/proto/uiGEz3DPUlyoIYhZjYWH0x/WellNexus?page-id=0%3A1&node-id=1-4431&viewport=234%2C410%2C0.05&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1%3A4470&embed-host=share' },
        },
        {
          tag: l('All screens', 'Alle Screens'), title: l('Every screen on one canvas', 'Alle Screens auf einer Fläche'),
          href: 'https://www.figma.com/design/uiGEz3DPUlyoIYhZjYWH0x/WellNexus?node-id=0-1',
          note: l('The Figma design file with all screens side by side.', 'Die Figma-Designdatei mit allen Screens nebeneinander.'),
          fig: { k: 'embed', frame: 'window', host: 'figma.com', src: 'https://www.figma.com/embed?embed_host=share&url=https%3A%2F%2Fwww.figma.com%2Fdesign%2FuiGEz3DPUlyoIYhZjYWH0x%2FWellNexus%3Fnode-id%3D0-1' },
        },
      ],
    },
  ],
};

export const FULL: Record<ProjectId, Full> = {
  ent: ENT, studigo: STUDIGO, aitrust: AITRUST, nexuspm: NEXUSPM, shoppio: SHOPPIO, wellnexus: WELLNEXUS,
};
