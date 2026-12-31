/* Every Figma prototype on this site, and nothing else. To add one:
   1. Figma: open the prototype, "Share", "Anyone with the link can view", "Copy link".
   2. Paste it here as `link`.
   3. node tools/figma-fit.mjs <slug>   opens it once, takes the picture that stands
      there before anybody presses, and says whether it stands exactly behind it.
   A project without a line here simply has no Figma part on its page. */
export interface FigmaProto {
  /** the link exactly as Figma gives it */
  link: string;
  /** the first screen, in pixels of the design */
  size: [number, number];
  kind: 'phone' | 'tablet' | 'screen';
  /** the screens that are explained in the middle of the page: name of the moment -> id of that frame in the file, like '12:345' (every one of them is a starting point there) */
  at?: Record<string, string>;
  /** every screen by its name -> its id in the file. The plugin gives them with the link, copy them as they are. With them the stage in the page (cases/figma/Stage.tsx) opens the right one */
  ids?: Record<string, string>;
  /** all versions, from the first idea to the last one: their names, and the id of the frame each of them starts with. With them the row of numbers stands above the prototype, and a press on "2" opens the second version in Figma. The last one is the finished prototype */
  tries?: readonly { name: string; frame: string }[];
  /** what Figma leaves free around the screen, left and right, top and bottom: always 48, unless the file has a device of its own */
  pad?: [number, number];
  /** the app id from figma.com/developers/apps ("Embed API"). With it page and prototype lead each other, and Figma says by itself when it is ready. Without it a screen can only be opened by loading it */
  client?: string;
  /** name of the screen the final version begins with (in `ids`). Without it: where the link leads */
  final?: string;
  /** the whole project file, with sketches and all tries. It is closed: Figma shows a visitor how to ask for access */
  whole?: string;
  /** lab only: a stand-in for Figma lives here */ home?: string; still?: string;
}

/* `link` always leads to the small file with nothing but the usable version (figma-plugin/app/use.mjs), never to the whole project file */
export const FIGMA: Record<string, FigmaProto> = {
  studigo: { link: 'https://www.figma.com/proto/66KvEkqEbnxZbbZH0oWv5Y/StudiGo-to-use?node-id=1-508&starting-point-node-id=1%3A508&page-id=1%3A122', size: [390, 844], kind: 'phone', pad: [53, 60], final: 's-1-start', whole: 'https://www.figma.com/design/FhJ2f7uzRcB7IIgvy5xSJd',
    ids: { 'a-1-first': '1:6121', 'a-2-day13': '1:6208', 'a-2-day14': '1:6325', 'a-2-may': '1:6442', 'a-2-tax': '1:6559', 'a-3-may': '1:6706', 'a-4-all': '1:7307', 'a-4-june': '1:6955', 'b-0-early': '1:5802', 'b-1-bank': '1:5855', 'b-2-map': '1:5928', 'b-2-second': '1:5992', 'b-2-third': '1:6056', 'c-1-address': '1:3090', 'c-1-asked': '1:3229', 'c-2-copied': '1:3197', 'c-2-landlord': '1:3147', 'c-2-means': '1:3172', 'c-3-both': '1:3434', 'c-4-leave': '1:3506', 'c-4-mail': '1:3539', 'c-5-when': '1:3565', 'c-6-none': '1:3603', 'c-7-take': '1:3630', 'c-8-silent': '1:3289', 'd-city': '1:7724', 'd-enrolment': '1:7764', 'd-form': '1:7916', 'd-insurance': '1:7799', 'd-landlord': '1:7690', 'd-money': '1:7867', 'd-passport': '1:7659', 'd-photo': '1:7833', 'd-results': '1:7947', 'd-tax': '1:7977', 'f-1-you': '1:4671', 'f-2-family': '1:4721', 'f-3-money': '1:4784', 'h-1-first': '1:819', 'h-2-booked': '1:917', 'h-3-there': '1:1019', 'h-4-0-lands': '1:1118', 'h-4-email': '1:1220', 'h-5-0-goes': '1:1322', 'h-5-bank': '1:1425', 'h-5-not': '1:1636', 'h-5-rest': '1:1740', 'h-5-there': '1:1528', 'h-6-one': '1:1949', 'h-6-post': '1:1844', 'h-7-all': '1:2583', 'h-7-gone': '1:2683', 'h-7-less': '1:2484', 'h-7-one': '1:2253', 'h-7-papers': '1:2052', 'h-7-there': '1:2150', 'h-8-asked': '1:2882', 'h-8-today': '1:2783', 'h-9-done': '1:2986', 'k-0-pass': '1:635', 'k-0-visa': '1:681', 'k-1-corner': '1:3327', 'k-2-whole': '1:3365', 'k-3-read': '1:3403', 'k-4-dark': '1:4361', 'k-5-city': '1:4167', 'k-6-proof': '1:5521', 'l-1-city': '1:4206', 'l-10-none': '1:4502', 'l-2-tax': '1:4250', 'l-3-office': '1:4303', 'l-4-type': '1:4336', 'l-5-card': '1:4130', 'l-9-other': '1:4395', 'p-0-early': '1:3724', 'p-1-ask': '1:3758', 'p-1-email': '1:3783', 'p-1-mail': '1:3839', 'p-1-means': '1:3811', 'p-2-sent': '1:3861', 'p-2-still': '1:3900', 'p-3-seven': '1:4530', 'p-3-two': '1:4840', 'p-4-six': '1:4996', 'p-5-ask': '1:5223', 'p-5-copied': '1:5265', 'p-5-means': '1:5244', 'p-5-waits': '1:5293', 'p-6-all': '1:5557', 'p-7-worry': '1:3939', 'p-8-mail': '1:4071', 'p-8-means': '1:4036', 'p-8-proof': '1:4001', 'p-9-asked': '1:4093', 's-0-who': '1:573', 's-1-start': '1:508', 's-2-passport': '1:608', 's-3-right': '1:719', 's-3-type': '1:748', 's-4-find': '1:785' } },
  nexuspm: { link: 'https://www.figma.com/proto/uP4CU5fVXwSK860bcPoLCD/Nexus-PM-to-use?node-id=1-500&starting-point-node-id=1%3A500&page-id=1%3A105', size: [1440, 900], kind: 'screen', pad: [53, 60], final: 'w-monday', whole: 'https://www.figma.com/design/Bds2LbEfDZJ10XjCVj9owz',
    ids: { 'w-asked-1': '1:2915', 'w-asked-2': '1:3487', 'w-asked-3': '1:4064', 'w-decided': '1:8109', 'w-desk': '1:8592', 'w-desk-typed': '1:9153', 'w-later-1': '1:5126', 'w-later-2': '1:6127', 'w-later-3': '1:7134', 'w-monday': '1:500', 'w-no': '1:7626', 'w-ordered-18': '1:10425', 'w-ordered-20': '1:10244', 'w-ordered-22': '1:10063', 'w-ordered-23': '1:9882', 'w-pull-1': '1:987', 'w-pull-2': '1:1471', 'w-pull-3': '1:1959', 'w-pull-stuck': '1:2448', 'w-ten': '1:9732', 'w-yes-1': '1:4643', 'w-yes-2': '1:5639', 'w-yes-3': '1:6645' } },
  notnow: { link: 'https://www.figma.com/proto/WYzXvZJyMRZGHTSJVktFMs/Not-now-to-use?node-id=1-178&starting-point-node-id=1%3A178&page-id=1%3A84', size: [390, 844], kind: 'phone', pad: [53, 60], final: 'p-0-evening', whole: 'https://www.figma.com/design/qfG4usDCSo6plpnoGKQbTS',
    ids: { 'c-1-outside': '1:1133', 'c-1-sent': '1:1179', 'c-2-short': '1:1221', 'c-2-taken': '1:1266', 'd-1-dentist': '1:1022', 'd-2-hold': '1:1064', 'd-3-gave': '1:1106', 'p-0-evening': '1:178', 'p-0-later': '1:217', 'p-1-later': '1:294', 'p-1-morning': '1:257', 'p-2-rise': '1:329', 'p-2-string': '1:374', 'p-3-go': '1:468', 'p-3-tight': '1:420', 'p-4-slide': '1:516', 'p-5-still': '1:559', 'p-6-back': '1:601', 'p-7-account': '1:637', 'p-7-back': '1:706', 'p-7-off': '1:848', 'p-8-due': '1:765', 'p-9-off': '1:805', 't-1-theirs': '1:912', 't-2-hold': '1:954', 't-3-gave': '1:996' } },
};
/* tests put a stand-in here (tools/always-test.mjs). Not in the finished site */
if (import.meta.env?.DEV) Object.assign(FIGMA, (globalThis as { prDemo?: Record<string, FigmaProto> }).prDemo);

/** the address for the frame: no bar, no hints, no device of Figma's own (developers.figma.com/docs/embeds) */
export function embedOf(p: FigmaProto, /** another screen of the same file than the one in the link */ frame?: string): string | null {
  if (p.home) return `${p.link}?at=${encodeURIComponent(frame ?? '')}`;
  const m = /figma\.com\/(?:proto|design|file)\/([0-9a-zA-Z]{15,})/.exec(p.link); if (!m) return null;
  const from = new URL(p.link), q = new URLSearchParams({ 'embed-host': 'priyanshuux', 'hide-ui': '1', footer: 'false', 'viewport-controls': 'false', 'hotspot-hints': 'false', 'device-frame': 'false', scaling: 'contain', 'content-scaling': 'fixed' });
  for (const k of ['node-id', 'starting-point-node-id', 'page-id']) { const v = from.searchParams.get(k); if (v) q.set(k, v); }
  if (frame) { q.set('node-id', frame.replace(':', '-')); q.set('starting-point-node-id', frame); }
  if (p.client) q.set('client-id', p.client);
  return `https://embed.figma.com/proto/${m[1]}/x?${q}`;
}
