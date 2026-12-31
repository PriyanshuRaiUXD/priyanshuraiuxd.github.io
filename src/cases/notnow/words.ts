/* Words and places that stand more than once. */
/** if readers stumble over it, it becomes "scammer", here and in the two files of the board */
export const CROOK = 'crook';
export const PAPER_URL = 'https://www.nottingham.ac.uk/cedex/documents/papers/cedex-discussion-paper-2023-08.pdf';
export const LAW = { eu: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02015L2366-20250117', brazil: 'https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=493' };
/** Has somebody tried it? As long as this is empty the page says that nobody has. */
export const TRIED: { people: number | null; stuck: number | null; when: string | null } = { people: null, stuck: null, when: null };
