/* THE WORDS OF THE PAGE, all of them, in order: h = headline, t = the line below it, s = words on a screen or on a button, n = which of the four tools.
   The days come from the run: said 14, 10, 15, 23 and came 19, 17, 20, 20, working days from the first Monday. */
export interface Moment { id: string; own?: string; n?: number; h: string; t?: string; s?: string[]; said?: number; came?: number }
export const STORY: Moment[] = [
  { id: 'ask', own: 'Own project, 2025–2026', h: 'When will the bridge be ready?', t: 'I designed planning software for project leads.', s: ['Order the crane', 'press a day'] },
  { id: 'here', h: 'Your crane is here, but the last piece isn’t.' },
  { id: 'desk', h: 'It lies on a colleague’s desk, under a carousel.', t: 'His other project came first. In one company studied, 58 % of 580 people worked on more than one (Colicev and others, 2022).' },
  { id: 'tool', h: 'Here is everybody’s desk as a row.', t: 'Dark is the bridge, white is other work. When the last piece is done, the crane can come.', s: ['Crane: Friday, in three weeks'] },
  { id: 'a-do', n: 1, h: 'My first tool, in 2025, moved work from a full desk to an empty one.', s: ['Crane: Thursday, in three weeks', 'Move it'] },
  { id: 'a-wrong', n: 1, h: 'The crane comes, and the piece isn’t there.', t: 'It takes another week.', s: ['Simulated,', 'invented people'], said: 14, came: 19 },
  { id: 'a-why', n: 1, h: 'The colleague who got it had never built a bridge.' },
  { id: 'b-do', n: 2, h: 'My second tool asks three of them to hurry.', t: 'All three say yes.', s: ['Crane: Friday, in two weeks', 'Ask them'] },
  { id: 'b-wrong', n: 2, h: 'The crane comes for nothing again.', t: 'A week and a half too early.', said: 10, came: 17 },
  { id: 'b-why', n: 2, h: 'But a fourth one got a call: the carousel first.' },
  { id: 'c-do', n: 3, h: 'So my third tool gives everybody a week more.', s: ['Crane: Friday, in three weeks', 'Give them a week'] },
  { id: 'c-wrong', n: 3, h: 'The crane comes for nothing a third time.', t: 'Still a week too early.', said: 15, came: 20 },
  { id: 'c-why', n: 3, h: 'This time a colleague was ill all week.' },
  { id: 'turn', h: 'Every time something else happened, and every time it cost about a week.', t: 'What would you do now?', s: ['Plan for colds and calls', 'Add that week'] },
  { id: 'd-do', n: 4, h: 'My last tool adds it, because it remembers how wrong it was.', t: 'After forty simulated forecasts that is a week and a half.', s: ['Crane: Wednesday, in five weeks'] },
  { id: 'd-holds', n: 4, h: 'The crane comes, and the piece is there.', t: 'It has been ready for three days.', said: 23, came: 20 },
  { id: 'ten', n: 4, h: 'Simulated: eight of the last ten days it named were right.', t: 'Ten of ten would be too careful: then everybody waits for nothing.' },
  { id: 'result', h: 'The bridge isn’t ready any sooner, but fewer cranes come for nothing.', t: 'Over half a year 73 of 100 days were right. Without a tool it was 47. Simulated.', s: ['without a tool', '47', 'with my last tool', '73', '85 in the last month'] },
  { id: 'tried', h: 'No project lead has used it yet.', t: 'This is the finished tool. Pull the golden line to an earlier day, and it shows which colleagues you would have to ask.' },
  { id: 'end', h: 'Nobody was too slow. The day was too early.', t: 'Try it without a tool: write down every date you are promised, and count how many were right.' },
];
export const of = (id: string) => STORY.find((m) => m.id === id)!;
/** the day somebody ordered the crane for outside the page, on the board or on the strip: the page begins with it */
export const ORDER = 'nexuspm.day';
