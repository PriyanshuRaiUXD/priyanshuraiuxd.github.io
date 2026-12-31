import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type FormEvent, type Ref } from 'react';
import { Klartext } from '../../brand/logos';
import { calm, calmMotion, Seg } from '../../ui/kit';
import { checkIban, type Lang } from './check';
import { Alarm, Field, Tick } from './Kit';

/* THE FORM THAT ANSWERS. Send is never locked. After a try that fails, three
   things happen: the title of the tab says it, a list names it and gets the
   focus, and every line of the list leads into its field. */
const T = {
  en: { title: 'Ask for your money back', rule: 'Answer both questions.', hint: 'A German IBAN has 22 characters. Spaces are fine.', ask: 'How should we answer you?', by: ['By email', 'By phone', 'By letter'], pick: 'Select how we should answer you', send: 'Send request', list: 'There is a problem', err: 'Error:', ok: 'Corrected', done: 'Both answers fit.', real: 'A real form would send them now. This one sends nothing.', again: 'Start again', both: 'Both are corrected. Send it again.' },
  de: { title: 'Geld zurück bekommen', rule: 'Beantworten Sie beide Fragen.', hint: 'Eine deutsche IBAN hat 22 Zeichen. Leerzeichen sind in Ordnung.', ask: 'Wie sollen wir Ihnen antworten?', by: ['Per E-Mail', 'Per Telefon', 'Per Brief'], pick: 'Wählen Sie aus, wie wir Ihnen antworten sollen.', send: 'Antrag senden', list: 'Es gibt ein Problem', err: 'Fehler:', ok: 'Korrigiert', done: 'Beide Antworten passen.', real: 'Ein echtes Formular würde sie jetzt senden. Dieses sendet nichts.', again: 'Noch einmal', both: 'Beides ist korrigiert. Senden Sie noch einmal.' },
} as const;
const SHORT = 'DE89 3704 0044 0532 0130';
export interface FormHandle { /** press Send: the focus moves to the answer */ send: () => void }
/** it has been sent too early once: that is how the visitor finds it. `wait` = the answer is there, but not shown yet, so that nothing jumps when it comes */
export function Form({ ref, wait, onAnswer }: { ref: Ref<FormHandle>; wait: boolean; onAnswer?: () => void }) {
  const [l, setL] = useState<Lang>('en'), [iban, setIban] = useState(SHORT), [how, setHow] = useState<number | null>(null), [tried, setTried] = useState(1), [now, setNow] = useState({ iban: true, how: true }), [listed, setListed] = useState({ iban: SHORT, how: true }), [fixed, setFixed] = useState({ iban: false, how: false }), [done, setDone] = useState(false);
  const win = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), end = useRef<HTMLHeadingElement>(null), box = useRef<HTMLInputElement>(null), first = useRef<HTMLInputElement>(null), goal = useRef(false), t = T[l], failed = tried > 0 && (!!listed.iban || listed.how) && !done, right = failed && (!listed.iban || fixed.iban) && (!listed.how || fixed.how), wrong = (v = iban) => checkIban(v, l);
  const send = () => { const e = { iban: !!checkIban(iban), how: how === null }; goal.current = true; setNow(e); setListed({ iban: e.iban ? iban || ' ' : '', how: e.how }); setFixed({ iban: false, how: false }); setTried((k) => k + 1); setDone(!e.iban && !e.how); onAnswer?.(); };
  useImperativeHandle(ref, () => ({ send }));
  /* its kinds of shape are painted once while the visitor reads the cover, too faint to be seen: otherwise they cost frames in the middle of a scroll */
  useEffect(() => { let copy: HTMLElement | null = null; const id = window.setTimeout(() => void calm().then(() => { const from = win.current, to = document.querySelector<HTMLElement>('.kt-cover'); if (!from || !to || scrollY > innerHeight) return; copy = document.createElement('div'); copy.className = 'kt-warm'; copy.inert = true; copy.setAttribute('aria-hidden', 'true'); const c = from.cloneNode(true) as HTMLElement; c.removeAttribute('data-wait'); c.querySelectorAll('[id],[name],[data-thread]').forEach((e) => { for (const a of ['id', 'name', 'data-thread']) e.removeAttribute(a); }); copy.append(c); to.append(copy); window.setTimeout(() => copy?.remove(), 400); }), 700); return () => { window.clearTimeout(id); copy?.remove(); }; }, []);
  /* the focus goes where the work goes on. The drawing scrolls there first */
  useEffect(() => { if (!tried || !goal.current) return; const el = done ? end.current : list.current; el?.scrollIntoView({ block: 'center', behavior: calmMotion() ? 'instant' : 'smooth' }); el?.focus({ preventScroll: true }); }, [tried, done]);
  /* the real tab of the visitor says it, too, for as long as something is wrong and only after a try of their own */
  useEffect(() => { if (!failed || right || !goal.current) return; const was = document.title; document.title = `${t.err} ${t.title}`; return () => { document.title = was; }; }, [failed, right, tried, t]);
  const jump = (el: HTMLInputElement | null) => { el?.scrollIntoView({ block: 'center', behavior: calmMotion() ? 'instant' : 'smooth' }); el?.focus({ preventScroll: true }); };
  const again = () => { setIban(SHORT); setHow(null); setTried(0); setDone(false); setNow({ iban: false, how: false }); setListed({ iban: '', how: false }); setFixed({ iban: false, how: false }); requestAnimationFrame(() => box.current?.focus({ preventScroll: true })); };
  return (
    <div ref={win} className="kt-win" data-wait={wait ? '' : undefined}>
      <div className="kt-tabs"><span className="kt-tab" data-thread="tab"><Klartext /><span lang={l}><i>{failed && !right ? `${t.err} ` : ''}</i>{t.title}</span></span><Seg label="Language of the form" value={l} onChange={setL} options={[['en', 'English'], ['de', <span lang="de" key="de">Deutsch</span>]] as const} /></div>
      <form className="kt-page" noValidate lang={l} onSubmit={(e: FormEvent) => { e.preventDefault(); send(); }}>
        {failed && <div ref={list} tabIndex={-1} className="kt-list" data-ok={right ? '' : undefined} data-thread="list" role="group" aria-labelledby="kt-list-h"><h3 id="kt-list-h">{right ? <Tick /> : <Alarm />}{right ? t.both : t.list}</h3><ul>{!!listed.iban && <li data-ok={fixed.iban ? '' : undefined}><a href="#kt-pay" onClick={(e) => { e.preventDefault(); jump(box.current); }}>{fixed.iban ? <><Tick /><span>IBAN: <b>{t.ok}</b></span></> : wrong(listed.iban)}</a></li>}{listed.how && <li data-ok={fixed.how ? '' : undefined}><a href="#kt-how-0" onClick={(e) => { e.preventDefault(); jump(first.current); }}>{fixed.how ? <><Tick /><span>{t.ask} <b>{t.ok}</b></span></> : t.pick}</a></li>}</ul></div>}
        {done ? <><h3 ref={end} tabIndex={-1}><Tick /> {t.done}</h3><p>{t.real}</p><button type="button" className="kt-go" onClick={again}>{t.again}</button></> : <>
          <h3>{t.title}</h3><p>{t.rule}</p>
          <Field id="kt-pay" label="IBAN" hint={t.hint} word={t.err} box={box} value={iban} spellCheck={false} autoCapitalize="characters" autoComplete="off" data-thread="field" onChange={(v) => { setIban(v); setFixed((f) => ({ ...f, iban: false })); }} onBlur={() => { if (!tried) return; const bad = !!checkIban(iban); if (now.iban && !bad) setFixed((f) => ({ ...f, iban: true })); setNow((n) => ({ ...n, iban: bad })); }} error={now.iban ? wrong() ?? undefined : undefined} good={fixed.iban ? t.ok : undefined} />
          <fieldset className="kt-choice" role="radiogroup" aria-required="true" aria-invalid={now.how ? true : undefined} aria-describedby={now.how ? 'kt-how-e' : undefined} data-error={now.how ? '' : undefined}><legend>{t.ask}</legend>{now.how && <p id="kt-how-e" className="kt-f-e"><Alarm /><span><span className="k-hide">{t.err} </span>{t.pick}</span></p>}<div>{t.by.map((x, i) => <label key={i} htmlFor={`kt-how-${i}`}><input ref={i ? undefined : first} type="radio" id={`kt-how-${i}`} name="kt-how" checked={how === i} onChange={() => { setHow(i); if (now.how) { setNow((n) => ({ ...n, how: false })); setFixed((f) => ({ ...f, how: true })); } }} />{x}</label>)}</div><p role="status" className="k-hide">{fixed.how ? t.ok : ''}</p></fieldset>
          <button type="submit" className="kt-go">{t.send}</button></>}
      </form>
    </div>
  );
}
/** the golden line goes to the tab, to the list and to the field, one after the other */
export function Thread({ go, seen }: { go: number; seen: boolean }) {
  const [d, setD] = useState(''), path = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const el = path.current!.closest<HTMLElement>('.kt-form')!; const f = () => { const b = el.getBoundingClientRect(), at = (k: string) => { const e = el.querySelector(`[data-thread='${k}']`)?.getBoundingClientRect(); return e ? { x: e.left - b.left, y: e.top - b.top, w: e.width, h: e.height } : null; }, tab = at('tab'), list = at('list'), field = el.querySelector('#kt-pay')?.getBoundingClientRect(); if (!tab) return; const L = railOf(el), R = 14, right = tab.x + tab.w;
      let p = `M${L} -4V${tab.y + tab.h / 2 - R}Q${L} ${tab.y + tab.h / 2} ${L + R} ${tab.y + tab.h / 2}H${tab.x - 2}M${tab.x + 10} ${tab.y + tab.h - 5}H${right - 10}`; if (list) { const y = list.y + 27; p += `M${L} ${tab.y + tab.h / 2 - R}V${y - R}Q${L} ${y} ${L + R} ${y}H${list.x - 2}`; } if (field && list) { const y = field.top - b.top + field.height / 2; p += `M${L} ${list.y + 27 - R}V${y - R}Q${L} ${y} ${L + R} ${y}H${field.left - b.left - 4}`; } setD(p); };
    f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect();
  }, [go]);
  useLayoutEffect(() => { const p = path.current; if (!p || !d) return; const n = p.getTotalLength(); p.style.strokeDasharray = `${n}`; p.style.transition = 'none'; p.style.strokeDashoffset = seen && go > 1 ? '0' : seen ? '0' : `${n}`; if (seen && !calmMotion() && !p.dataset.ran) { p.dataset.ran = '1'; p.style.strokeDashoffset = `${n}`; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1300ms cubic-bezier(.45,0,.3,1)'; p.style.strokeDashoffset = '0'; } }, [d, seen, go]);
  return <svg className="kt-thread" aria-hidden="true"><path ref={path} d={d} /></svg>;
}
/** the line runs down beside the window of the form, px from the left */
export const railOf = (el: HTMLElement) => Math.max(8, parseFloat(getComputedStyle(el).paddingLeft) - 30);
