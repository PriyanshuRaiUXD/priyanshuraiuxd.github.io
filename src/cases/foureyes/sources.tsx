import type { ReactNode } from 'react';
/* The studies behind the numbers. */
const S = {
  hospital: ['Westbrook and others, 2021', 'https://doi.org/10.1136/bmjqs-2020-011473'],
  vial: ['Douglass and others, 2018', 'https://doi.org/10.1016/j.annemergmed.2017.03.022'],
  second: ['Cymek and Manzey, 2022', 'https://doi.org/10.1037/xap0000439'],
  dialog: ['Bravo-Lillo and others, 2014', 'https://www.usenix.org/system/files/conference/soups2014/soups14-paper-bravo-lillo.pdf'],
  sure: ['Zhang and others, 2020', 'https://doi.org/10.1145/3351095.3372852'],
  airport: ['Buser and others, 2025', 'https://doi.org/10.1016/j.tra.2025.104640'],
  law: ['EU 2024/886', 'http://publications.europa.eu/resource/celex/32024R0886'],
  bank: ['Deutsche Bank, April 2026', 'https://flow.db.com/files/documents/more/publications/flow-briefing/Deutsche-Bank-flow-briefing-Verification-of-Payee.pdf'],
  survey: ['AFP survey, 2026', 'https://www.truist.com/content/dam/truist-bank/us/en/documents/info/cci/2026-afp-payments-fraud-control-survey-report-key-highlights.pdf'],
  police: ['Police of Lower Saxony, July 2025', 'https://zac-niedersachsen.de/artikel/83'],
} as const;
export const Src = ({ of, children }: { of: keyof typeof S; children?: ReactNode }) => <a className="fe-src" href={S[of][1]} target="_blank" rel="noreferrer">{children ?? S[of][0]}</a>;
