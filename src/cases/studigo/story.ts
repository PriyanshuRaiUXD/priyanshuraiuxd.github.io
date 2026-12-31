/* THE WORDS OF THE PAGE, all of them, in order (draw/studigo/story/story.mjs carries the same words): h = headline, t = the line below it,
   s = words the page itself puts on a button or into a drawing, n = the try. The three answers (bank, office, hall) come in the order of
   the door that was pressed first: first = the words of a door that answers before the paper was named, later = the words once it was named. */
export interface Moment { id: string; own?: string; n?: number; h: string; t?: string; s?: string[]; first?: string; later?: string }
export const STORY: Moment[] = [
  { id: 'ask', own: 'StudiGo · My own project, 2025–2026', h: 'New in Germany. What do I do first?', t: 'I researched and designed an app for international students.' },
  { id: 'bank', h: 'The bank asks for a paper that says where you live.', later: 'The bank asks for the same paper first.' },
  { id: 'office', h: 'The immigration office asks for the same paper first.', first: 'The immigration office asks for a paper that says where you live.' },
  { id: 'hall', h: 'City hall gives you that paper. First it needs one from your landlord.', first: 'City hall needs a paper from your landlord first.' },
  { id: 'knot', h: 'Three doors, and each one sends you somewhere else.' },
  { id: 'fifty', h: '“I was so lost.”', t: 'Five interviews in Siegen: steps in the wrong order, missed deadlines. In my survey, 35 of 50 relied mainly on friends.' },
  { id: 'a-do', n: 1, h: 'My first try, in 2025: three simple screens, tested with five more students.', t: 'Five interviews plus five moderated tests: ten participants, besides the survey.' },
  { id: 'a-held', n: 1, h: 'All five wanted the list most: what is done, what is still open.', t: 'Three wanted hard words explained without a tap. Now they stand open.' },
  { id: 'a-miss', n: 1, h: 'But I had missed one thing from the interviews: none of my screens says which office comes first.' },
  { id: 'b-do', n: 2, h: 'So in 2026 I made one list: three offices in order, with their papers.', t: 'Nothing from here on has been tested with students yet.' },
  { id: 'b-wrong', n: 2, h: 'At the office desk somebody hands you a paper, and no button in my list fits.', t: 'The button said “A letter came”. Now it says “I got a paper”.' },
  { id: 'b-order', n: 2, h: 'The order was wrong, too. The bank can wait, the visa can’t.', t: 'The university’s advice showed it: one email, three months before it ends. The proof of money comes later.', s: ['Write tomorrow.', 'Visa ends.'] },
  { id: 'today', n: 2, h: 'So the app now says: write to the immigration office the day you have your address.' },
  { id: 'c-do', n: 3, h: 'The next version of the list ticked “Done” after the visit, even if the bank said no.' },
  { id: 'd-do', n: 4, h: 'An app can’t see what happens at a counter. So now it asks.', t: 'By law a bank can hardly refuse you a basic account.' },
  { id: 'line', n: 4, h: 'Now it is one line: city hall, immigration office, bank.', t: 'The paper from city hall opens the other two.' },
  { id: 'end', h: 'What I learned: ask what comes first before you design a screen.' },
  { id: 'result', h: 'Ten students got me here: five interviews, five tests.', t: 'List, open words and order came from them. This version is not tested yet.', s: ['Use the prototype'] },
];
export const of = (id: string) => STORY.find((m) => m.id === id)!;
/** the three doors in the order they stand on the square, their names for the one who cannot see them, and the moment each of them answers with */
export const DOORS = [['hall', 'City hall'], ['office', 'Immigration office'], ['bank', 'Bank']] as const;
export type Door = 0 | 1 | 2;
/** the order of the answers if door d is pressed first: this door, then the other two in the order bank, office, city hall */
export const orderOf = (d: Door): Door[] => [d, ...([2, 1, 0] as Door[]).filter((k) => k !== d)];
/** the words of the three answers in that order */
export function answers(order: Door[]): Moment[] {
  let named = false; return order.map((d) => { const m = of(DOORS[d][0]); let h = m.h; if (d === 0) h = named ? m.h : m.first!; else { h = d === 2 ? (named ? m.later! : m.h) : named ? m.h : m.first!; named = true; } return { id: m.id, h }; });
}
/** the door somebody pressed outside the page, on the board or on the strip: the page begins with it */
export const ORDER = 'studigo.door';
