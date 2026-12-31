import { useState, type ReactNode } from 'react';
import { BANDS, mlOf, n1, SIZES, STORY, type Size } from './data';
import { Act, Bottle, Entry, geo, Line, Marks, Pick, Ruler, Scale, Small, Step, Syringe, Tab, Waits, Weigh } from './parts';

/* EVERY PART IN EVERY STATE. The page shows this in a loop, and the file in
   Figma has the same parts with the same names. The forced states (hover,
   focus, pressed) are the real rules of app.css, set by `is`. */
const LOOK = ['rest', 'hover', 'focus', 'press'] as const, WORD = { rest: 'at rest', hover: 'mouse over it', focus: 'reached by key', press: 'pressed' };
const Part = ({ name, night, children }: { name: string; night?: boolean; children: ReactNode }) => <section className={`mi-part ${night ? 'mi-home' : 'mi-desk'}`} data-tone={night ? 'dark' : 'light'}><h3>{name}</h3><div>{children}</div></section>;
const One = ({ t, w, children }: { t: string; w?: number; children: ReactNode }) => <figure style={w ? { width: w } : undefined}>{children}<figcaption>{t}</figcaption></figure>;

/** the same thing at rest and in a hand */
const each = (f: (s: string) => ReactNode, w?: number, l: readonly (keyof typeof WORD)[] = LOOK) => l.map((s) => <One key={s} t={WORD[s]} w={w}>{f(s)}</One>);
/** what a syringe can be, with half of what it holds on the line */
const STATES = ['empty', 'line set', 'filled', 'too little', 'too much', 'wrong syringe', 'line ended'] as const;
type SyringeState = (typeof STATES)[number];
export function SyringeState({ size, state, k = 3.6 }: { size: Size; state: SyringeState; k?: number }) {
  const wrong = state === 'wrong syringe', ml = size === 10 ? 6 : size * 0.8, d = size * 0.14, fill = { filled: ml, 'too little': ml - d, 'too much': ml + d }[state as string] ?? 0, z = !wrong ? size : size === 10 ? 5 : 10, hang = wrong && size === 10 ? 5 : ml, g = geo(z), w = 150, gone = state === 'line ended';
  return <svg width={w} height={k * (g.len + 14 + Math.max(0, ml * geo(size).mm - hang * g.mm)) + 8} aria-hidden="true"><g transform={`translate(${w / 2} ${k * (g.len + 3 - hang * g.mm)})`}>{(wrong || gone) && <Syringe ghost {...{ size, k }} hang={ml} fill={0} />}{!gone && <><Syringe size={z} {...{ k, hang }} fill={wrong ? hang : fill} />{state !== 'empty' && <Line x0={-w / 2} x1={w / 2} edge />}<Marks size={z} {...{ k, hang }} /></>}</g></svg>;
}

export function Parts() {
  const [size, setSize] = useState<Size>(5), b = BANDS[2]!, five = mlOf(b[2], 11);
  return (
    <div className="mi-parts mi">
      <Part name="Syringe"><div className="mi-choose">{SIZES.map((s) => <Pick key={s} on={s === size} onClick={() => setSize(s)}>{s} ml</Pick>)}</div>{STATES.map((s) => <One key={s} t={s}><SyringeState size={size} state={s} /></One>)}</Part>
      <Part name="Small syringe">{SIZES.map((s) => <One key={s} t={`${s} ml`}><Small size={s} ml={s * 0.8} /></One>)}<One t="two children"><span style={{ display: 'flex', gap: 9 }}><Small short size={3} ml={2.5} /><Small short size={5} ml={4} /></span></One></Part>
      <Part name="Golden line"><One t="ready, not set" w={180}><Bar dash /></One><One t="set" w={180}><Bar /></One><One t="they don’t meet" w={180}><Bar step /></One><One t="ended" w={180}><Bar gone /></One></Part>
      <Part name="Amount">{each((s) => <Tab ml={five} is={s} />)}</Part>
      <Part name="Main button">{each((s) => <Act is={s}>Set the line</Act>)}<One t="this is next"><Act ask>Set the line</Act></One></Part>
      <Part name="Second button">{each((s) => <Act kind="quiet" is={s}>Ask the doctor</Act>)}<One t="asked, waiting"><Act kind="quiet" aria-disabled>Ask the doctor</Act></One></Part>
      <Part name="Bottle, one of two"><One t="chosen" w={204}><Pick on means="5 ml">11 mg in 1 ml</Pick></One>{each((s) => <Pick on={false} is={s} means="10 ml">5.5 mg in 1 ml</Pick>, 204)}</Part>
      <Part name="Weight and the range of the order">{([['inside', 14.8], ['near its end', 15.9], ['outside', STORY.grown]] as const).map(([t, kg]) => <One key={t} t={t} w={210}><Ruler from={b[0]} to={b[1]} kg={kg} /></One>)}<One t="old" w={210}><Ruler from={16} to={21} kg={17.7} loose /></One></Part>
      <Part name="Row of the list"><One t="chosen, ready" w={190}><Waits on name="Mia K., 3" sizes={[{ size: 5, ml: five }]} /></One><One t="line set" w={190}><Waits name="Mia K., 3" set sizes={[{ size: 5, ml: five }]} /></One><One t="stopped" w={190}><Waits name="Emil R., 5" why="Weight is old" /></One>{each((s) => <Waits name="Lia F., 1" is={s} why="Mix it first" />, 190)}</Part>
      <Part name="Row of the order"><One t="calm" w={300}><Entry name="Order"><strong>{b[2]} mg</strong></Entry></One><One t="somebody was asked" w={300}><Entry name="Order" busy note="The doctor has been asked"><strong>{b[2]} mg</strong></Entry></One><One t="stopped, repaired here" w={300}><Entry name="Weight" why="Older than three months" act={<Act kind="small">Ask for a new weight</Act>}><strong>17.7 kg</strong></Entry></One></Part>
      <Part name="Bottle with powder"><One t="water up to the line"><Jar full={0} /></One><One t="mixed"><Jar full={1} /></One></Part>
      <Part name="Bathroom scale" night>{[0, STORY.kg, STORY.withHer].map((kg) => <One key={kg} t={kg ? `${n1(kg)} kg` : 'empty'}><svg width="250" height="262" aria-hidden="true"><Scale cx={125} cy={94} z={0.8} kg={kg} /></svg></One>)}</Part>
      <Part name="Field for the weight" night><One t="empty"><Weigh label="Weight" value={null} onValue={() => {}} /></One><One t="this is next"><Weigh label="Weight" value={null} onValue={() => {}} ask="Weigh Mia" /></One>{each((s) => <Weigh label="Weight" value={null} onValue={() => {}} is={s} />, 0, ['hover', 'focus'])}<One t="filled"><Weigh label="Weight" value={STORY.kg} onValue={() => {}} /></One></Part>
      <Part name="Minus and plus" night>{each((s) => <Step sign="more" is={s} aria-label="More" />)}<One t="no number yet"><Step sign="less" disabled aria-label="Less" /></One></Part>
      <Part name="Two answers, equally heavy" night>{each((s) => <span className="mi-two"><Act kind="answer" is={s}>The lines meet</Act><Act kind="answer" is={s}>They don’t</Act></span>, 300)}</Part>
    </div>
  );
}
const Bar = ({ dash, step, gone }: { dash?: boolean; step?: boolean; gone?: boolean }) => <svg width="180" height="40" aria-hidden="true"><g transform="translate(0 12)"><Line x0={0} x1={gone ? 22 : step ? 84 : 180} dash={dash} edge />{(step || gone) && <Line x0={gone ? 158 : 96} x1={180} y={step ? 17 : 0} edge />}</g></svg>;
const Jar = ({ full }: { full: number }) => <svg width="170" height="250" aria-hidden="true"><g transform="translate(0 92)"><Bottle x={85} z={0.6} full={full} /><Line x0={0} x1={170} dash={!full} edge /></g></svg>;
