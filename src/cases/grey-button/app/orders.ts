/* The example firm on one morning: twelve finished repairs, their customers,
   and how the papers stand at 09:42. All names and numbers are made up. The
   screen says "Example data".

   The rules that read these facts are in data.ts. */

import { clockTime } from './clock';
import type { Customer, Item, Order, World } from './data';

/** prices are kept in cents, so that sums stay exact */
const eur = (euros: number) => Math.round(euros * 100);

export const PAYMENT = '30 days net';
/** the stock system of one warehouse went silent at this time */
export const SILENT_SINCE = clockTime(8, 10);
/** after this many tries the silent system answers again */
export const TRIES_UNTIL_ANSWER = 2;
/** the code the service desk needs for an answer that may not be shown */
export const SECRET_CODE = '7F2';

export const CUSTOMERS: Record<number, Customer> = {
  10431: { name: 'School East', site: '4 School Lane, Eastfield' },
  10440: { name: 'Hotel South', site: '12 Harbour Road, Southgate' },
  10447: { name: 'Bakery', site: '3 Mill Street, Northport' },
  10455: { name: 'Office Tower', site: '1 Tower Square, Northport' },
  10468: { name: 'Sports Hall', site: '20 Field Way, Westbrook' },
  10482: { name: 'Clinic North', site: '8 Park Road, Northport' },
  10489: { name: 'Car Park', site: '2 Station Street, Northport' },
  10493: { name: 'Library', site: '15 Market Street, Eastfield' },
  10497: { name: 'Theatre', site: '6 Stage Lane, Southgate' },
  10499: { name: 'Station', site: '1 Railway Square, Eastfield' },
  10501: { name: 'Museum', site: '9 Castle Hill, Northport' },
  10502: { name: 'Airport', site: 'Terminal B, 1 Airport Road, Northport' },
};

/** how many pieces of a part lie in a warehouse. Parts not named here: 3 */
export const IN_STOCK: Record<string, number> = { 'Door drive 450': 2, 'Door drive 600': 1, 'Speed limiter': 4 };

/** sixteen doors, each with its work and its drive, then the test and the travel: 34 items */
function airportItems(): Item[] {
  /* the purchase requests for two of the drives are still open: door and number of the request */
  const stillRequested: Record<number, number> = { 7: 3141, 12: 3142 };
  const items: Item[] = [];
  for (let door = 1; door <= 16; door++) {
    const work = (door * 2 - 1) * 10;
    const report = 5100 + door;
    const drive: Item = { no: work + 10, text: 'Door drive 600', partOf: work, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(2190), report };
    if (stillRequested[door]) drive.request = stillRequested[door];
    items.push({ no: work, text: `Replace door drive, gate B${door}`, type: 'Service', quantity: 4, unit: 'h', net: eur(380), report });
    items.push(drive);
  }
  items.push({ no: 330, text: 'Acceptance test, terminal B', type: 'Service', quantity: 1, unit: 'pc', net: eur(250), report: 5117 });
  items.push({ no: 340, text: 'Travel', type: 'Expense', quantity: 6, unit: 'pc', net: eur(330), report: 5117 });
  return items;
}

export const ORDERS: Order[] = [
  {
    id: '40009', customer: 10431, region: 'East', kind: 'Fixed price',
    title: 'Yearly inspection, fire door',
    equipment: 'Fire door, serial EX-18220',
    ordered: '30 Nov 2026', workDone: '3 Dec 2026', customersOrder: 'EX-7702', quotation: 20101,
    items: [
      { no: 10, text: 'Yearly door inspection', type: 'Service', quantity: 1, unit: 'pc', net: eur(185), report: 4981 },
      { no: 20, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 4981 },
    ],
  },
  {
    id: '40011', customer: 10440, region: 'South', kind: 'Fixed price',
    title: 'Replace floor spring, lobby door',
    equipment: 'Glass swing door, serial EX-19004',
    ordered: '1 Dec 2026', workDone: '4 Dec 2026', customersOrder: 'EX-7709', quotation: 20104,
    items: [
      { no: 10, text: 'Replace floor spring', type: 'Service', quantity: 4, unit: 'h', net: eur(380), report: 4985 },
      { no: 20, text: 'Floor spring 80', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(875), report: 4985 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 4985 },
    ],
  },
  {
    id: '40012', customer: 10447, region: 'North', kind: 'Goodwill',
    title: 'Adjust door closer, shop door',
    equipment: 'Shop door, serial EX-17650',
    ordered: '2 Dec 2026', workDone: '4 Dec 2026', customersOrder: 'EX-7711', quotation: 20106,
    items: [
      { no: 10, text: 'Adjust the door closer', type: 'Goodwill', quantity: 1, unit: 'h', net: 0, report: 4990 },
    ],
  },
  {
    id: '40014', customer: 10455, region: 'North', kind: 'Time and material',
    title: 'Repair revolving door, entrance',
    equipment: 'Revolving door, serial EX-20077',
    ordered: '3 Dec 2026', workDone: '8 Dec 2026', customersOrder: 'EX-7718', quotation: 20109,
    items: [
      { no: 10, text: 'Repair revolving door', type: 'Service', quantity: 8, unit: 'h', net: eur(760), report: 4994 },
      { no: 20, text: 'Speed limiter', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(1665), report: 4994 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 4994 },
    ],
  },
  {
    id: '40016', customer: 10468, region: 'West', kind: 'Fixed price',
    title: 'Replace panic bars, hall exit',
    equipment: 'Double exit door, serial EX-20410',
    ordered: '4 Dec 2026', workDone: '9 Dec 2026', customersOrder: 'EX-7725', quotation: 20112,
    items: [
      { no: 10, text: 'Replace panic bars', type: 'Service', quantity: 3, unit: 'h', net: eur(285), report: 4998 },
      { no: 20, text: 'Panic bar 1200', partOf: 10, type: 'Spare part', quantity: 2, unit: 'pc', net: eur(880), report: 4998 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 2, unit: 'pc', net: eur(110), report: 4998 },
    ],
  },
  {
    id: '40017', customer: 10482, region: 'North', kind: 'Fixed price',
    title: 'Replace door drive, main entrance',
    equipment: 'Automatic door, serial EX-20931',
    ordered: '7 Dec 2026', workDone: '10 Dec 2026', customersOrder: 'EX-7731', quotation: 20114,
    items: [
      { no: 10, text: 'Yearly door inspection', type: 'Service', quantity: 1, unit: 'pc', net: eur(380), report: 5001 },
      { no: 20, text: 'Replace door drive', type: 'Service', quantity: 3, unit: 'h', net: eur(285), report: 5002 },
      { no: 30, text: 'Door drive 450', partOf: 20, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(1120), report: 5003, request: 3107, fromVan: true },
      { no: 40, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 5001 },
    ],
  },
  {
    id: '40018', customer: 10489, region: 'North', kind: 'Time and material',
    title: 'Repair barrier arm, exit lane',
    equipment: 'Barrier, serial EX-19555',
    ordered: '7 Dec 2026', workDone: '9 Dec 2026', customersOrder: 'EX-7733', quotation: 20115,
    items: [
      { no: 10, text: 'Repair barrier arm', type: 'Service', quantity: 2, unit: 'h', net: eur(190), report: 5006 },
      { no: 20, text: 'Arm bracket', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(170), report: 5006 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 5006 },
    ],
  },
  {
    id: '40021', customer: 10493, region: 'East', secret: true, kind: 'Fixed price',
    title: 'Replace door sensor, reading room',
    equipment: 'Sliding door, serial EX-18873',
    ordered: '8 Dec 2026', workDone: '10 Dec 2026', customersOrder: 'EX-7740', quotation: 20118,
    items: [
      { no: 10, text: 'Replace door sensor', type: 'Service', quantity: 2, unit: 'h', net: eur(190), report: 5010 },
      { no: 20, text: 'Motion sensor', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(375), report: 5010 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 5010 },
    ],
  },
  {
    id: '40023', customer: 10497, region: 'South', kind: 'Fixed price',
    title: 'Replace door drive, stage door',
    equipment: 'Stage door, serial EX-20388',
    ordered: '8 Dec 2026', workDone: '11 Dec 2026', customersOrder: 'EX-7744', quotation: 20120,
    items: [
      { no: 10, text: 'Replace door drive', type: 'Service', quantity: 5, unit: 'h', net: eur(475), report: 5014 },
      { no: 20, text: 'Door drive 600', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(2490), report: 5014 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 2, unit: 'pc', net: eur(110), report: 5014 },
    ],
  },
  {
    id: '40024', customer: 10499, region: 'East', kind: 'Fixed price',
    title: 'Yearly inspection, platform gate',
    equipment: 'Platform gate, serial EX-17912',
    ordered: '9 Dec 2026', workDone: '10 Dec 2026', customersOrder: 'EX-7747', quotation: 20121,
    items: [
      { no: 10, text: 'Yearly gate inspection', type: 'Service', quantity: 1, unit: 'pc', net: eur(455), report: 5018 },
      { no: 20, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 5018 },
    ],
  },
  {
    id: '40026', customer: 10501, region: 'North', secret: true, kind: 'Fixed price',
    title: 'Replace door closer, glass door',
    equipment: 'Glass door, serial EX-19340',
    ordered: '9 Dec 2026', workDone: '11 Dec 2026', customersOrder: 'EX-7752', quotation: 20124,
    items: [
      { no: 10, text: 'Replace door closer', type: 'Service', quantity: 3, unit: 'h', net: eur(285), report: 5022 },
      { no: 20, text: 'Door closer 300', partOf: 10, type: 'Spare part', quantity: 1, unit: 'pc', net: eur(810), report: 5022 },
      { no: 30, text: 'Travel', type: 'Expense', quantity: 1, unit: 'pc', net: eur(55), report: 5022 },
    ],
  },
  {
    id: '40028', customer: 10502, region: 'North', kind: 'Fixed price',
    title: 'Renew 16 door drives, terminal B',
    equipment: '16 sliding doors, gates B1 to B16',
    ordered: '16 Nov 2026', workDone: '11 Dec 2026', customersOrder: 'EX-7610', quotation: 20088,
    items: airportItems(),
    papersLieWith: { technician: 'the team at the airport', purchasing: 'the buyer for the airport' },
  },
];

/** the world at 09:42, before anybody has pressed anything */
export function startWorld(): World {
  /* at the airport the report of every one of the sixteen doors is still open: 5101 to 5116 */
  const airportReports = Array.from({ length: 16 }, (_, door) => 5101 + door);
  return {
    openReports: [5002, ...airportReports],
    openRequests: [3107, 3141, 3142],
    keptRequests: [],
    billingAddress: { 10455: '', 10502: '' },
    billingOn: ['North', 'East', 'South'],
    silentWarehouse: 'South',
    stockTries: 0,
    released: {
      40009: { at: clockTime(8, 5), billingRequest: 70027, by: 'colleague' },
      40011: { at: clockTime(8, 20), billingRequest: 70028, by: 'colleague' },
      40018: { at: clockTime(8, 40), billingRequest: 70029, by: 'colleague' },
      40024: { at: clockTime(9, 10), billingRequest: 70030, by: 'colleague' },
    },
    doneAt: {},
  };
}
