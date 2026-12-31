import { useState } from 'react';
import { Seg } from '../../../ui/kit';
import { Here } from '../../figma/Here';
import { Pair, type Lang, type PairState } from '../app/parts';
import { PAIRS, WHEN } from '../app/Sheet';
import './deep.css';

/* "When does the big button change?" The real pair of the app. Every state is
   there before anybody presses, and a press puts it into the large one. */
const DE: Record<string, string> = { wait: 'Neuer Name, auffällig', pay: 'Bekannter Name', call: 'Während eines Anrufs', morning: 'Am nächsten Morgen', offline: 'Keine Verbindung', print: 'Fingerabdruck', string: 'Gesendet, an der Schnur', hold: 'Das andere Ende' };
type Key = PairState | 'print';
const One = ({ k, lang, still, pull, onPull }: { k: Key; lang: Lang; still?: boolean; pull?: number; onPull?: (p: number, done?: boolean) => void }) => <Pair state={k === 'print' ? 'pay' : k} print={k === 'print'} lang={lang} still={still} when={WHEN[lang][k]} pull={pull} onPull={onPull} onPress={() => {}} />;

export default function Two() {
  const [k, setK] = useState<Key>('wait'), [lang, setLang] = useState<Lang>('en'), [tug, setTug] = useState(0), same = k === 'morning' || k === 'print';
  return (
    <section id="pair" data-part="The button" className="nnd nnd-pair">
      <div className="nnd-t"><p>When a new name looks strange, during a call, after a night, and at the other end. There are always two buttons, and what changes is which one is big.</p></div>
      <div className="nnd-two">
        <Here slug="notnow" at="pair" className="nnd-big"><div className="nnd-card"><One k={k} lang={lang} pull={tug} onPull={(p, done) => setTug(done ? 0 : p)} /></div><p className="nnd-m" aria-hidden="true" data-one={same ? '' : undefined}><span>156</span><span>48</span></p></Here>
        <div className="nnd-six"><div>{PAIRS.map(([id, name]) => <div key={id} data-on={k === id ? '' : undefined}><div className="nnd-card" aria-hidden="true" data-screen="pair"><One k={id} lang={lang} still /></div><button type="button" lang={lang} aria-pressed={k === id} onClick={() => setK(id)}>{lang === 'de' ? DE[id] : name}</button></div>)}</div>
          <Seg label="Language" value={lang} onChange={setLang} options={[['en', 'English'], ['de', 'Deutsch']] as const} /></div>
      </div>
      <ul className="nnd-notes"><li>The AI gives a number, the bank sets the line, and you decide.</li><li>If the AI finds a payment strange, the big one is the one you can take back.</li><li>After a night, yes and no have the same size.</li><li>Small doesn’t mean hidden. It has the same ink, and 48 pixels for the finger.</li><li>Blue is for pressing, red for crooks, gold for the line and the string.</li><li>Hang up is an idea. The study didn’t test it.</li></ul>
    </section>
  );
}
