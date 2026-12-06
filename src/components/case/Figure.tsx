import { useState } from 'react';
import type { Fig, Item } from '../../data/full';
import { useApp } from '../../state/app';
import { Art, artKind, through } from './Art';

/* An opened plate: the artefact itself, large enough to read. The table has
   its words, the tree its screen names, the journey map its five columns.
   An embed asks its host for nothing until the button is pressed. */

type Of<K extends Fig['k']> = Extract<Fig, { k: K }>;

/** Figures that need the full width of the sheet. */
export const isWide = (fig?: Fig): boolean => Boolean(fig && ['journey', 'table', 'tree', 'flow', 'flows', 'embed'].includes(fig.k));

function JourneyMap({ fig }: { fig: Of<'journey'> }) {
  const { t } = useApp();
  const s = fig.stages, n = s.length;
  const pts = s.map((st, i) => [(100 / n) * (i + 0.5), 88 - st.level * 76] as [number, number]);
  const low = s.reduce((m, st, i) => (st.level < s[m]!.level ? i : m), 0);
  const rows = [
    { key: 'does' as const, label: t({ en: 'Does', de: 'Tut' }) },
    { key: 'thinks' as const, label: t({ en: 'Thinks', de: 'Denkt' }) },
    { key: 'chance' as const, label: t({ en: 'Opportunity', de: 'Chance' }) },
  ];
  return (
    <div className="fg-journey" style={{ ['--n' as string]: n }}>
      <div className="fg-jline" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d={through(pts)} vectorEffect="non-scaling-stroke" /></svg>
        {pts.map(([x, y], i) => <i key={i} data-low={i === low} style={{ left: `${x}%`, top: `${y}%` }} />)}
      </div>
      <div className="fg-jgrid">
        {s.map((st, i) => (
          <section key={st.name.en} data-low={i === low}>
            <h4><span>{i + 1}</span>{t(st.name)}</h4>
            <p className="fg-feel">{t(st.feel)}</p>
            {rows.map((r) => <p key={r.key}><b>{r.label}</b>{t(st[r.key])}</p>)}
          </section>
        ))}
      </div>
    </div>
  );
}

function Embed({ fig, title }: { fig: Of<'embed'>; title: string }) {
  const { t } = useApp();
  const [on, setOn] = useState(false);
  return (
    <div className="fg-embed" data-frame={fig.frame} data-on={on}>
      {on
        ? <iframe src={fig.src} title={title} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        : (
          <button type="button" className="fg-load" onClick={() => setOn(true)}>
            <span className="fg-play" aria-hidden="true" />
            <b>{t({ en: 'Load the prototype here', de: 'Prototyp hier laden' })}</b>
            <small>{t({ en: `Nothing is requested from ${fig.host} before this click.`, de: `Vor diesem Klick wird nichts von ${fig.host} geladen.` })}</small>
          </button>
        )}
    </div>
  );
}

function Wire({ id }: { id: Of<'wire'>['id'] }) {
  const { t } = useApp();
  if (id === 'wizard') return (
    <div className="fg-wire">
      <p className="fg-wt">{t({ en: 'City Registration', de: 'Wohnsitzanmeldung' })}</p>
      <span className="fg-prog"><i /></span>
      <p className="fg-ws">{t({ en: 'Step 1: Personal details', de: 'Schritt 1: Persönliche Angaben' })}</p>
      <span className="fg-in" /><span className="fg-in" /><span className="fg-in" />
      <p className="fg-btns"><span>{t({ en: 'Back', de: 'Zurück' })}</span><span data-on>{t({ en: 'Next', de: 'Weiter' })}</span></p>
    </div>
  );
  if (id === 'jargon') return (
    <div className="fg-wire">
      <p className="fg-ws">{t({ en: 'Field:', de: 'Feld:' })}</p>
      <span className="fg-in" data-focus>Familienstand</span>
      <p className="fg-tip"><b>{t({ en: 'What this means', de: 'Was das bedeutet' })}</b>{t({ en: 'This is your marital status (e.g., single, married). It is required for tax purposes.', de: 'Das ist Ihr Familienstand (z. B. ledig, verheiratet). Er wird für steuerliche Zwecke benötigt.' })}</p>
      <span className="fg-in" /><span className="fg-in" />
    </div>
  );
  return (
    <div className="fg-wire">
      <p className="fg-wt">{t({ en: 'My Applications', de: 'Meine Anträge' })}</p>
      <p className="fg-app"><span>{t({ en: 'Visa extension', de: 'Visumsverlängerung' })}</span><i data-on>{t({ en: 'In review', de: 'In Prüfung' })}</i></p>
      <p className="fg-app"><span>{t({ en: 'City registration', de: 'Wohnsitzanmeldung' })}</span><i>{t({ en: 'Completed', de: 'Abgeschlossen' })}</i></p>
    </div>
  );
}

/** The picture side of an opened plate. */
export function Figure({ it }: { it: Item }) {
  const { t, lang } = useApp();
  const fig = it.fig;
  if (!fig) return <span className="fu-art" data-kind={artKind(it.art)}><Art id={it.art} alt={t(it.title)} /></span>;
  switch (fig.k) {
    case 'bars': return (
      <div className="fg fg-bars">
        <p className="fg-n">n = {fig.n}</p>
        {fig.rows.map((r) => (
          <div key={r.label.en} className="fg-bar">
            <b>{r.v}{lang === 'de' ? ' %' : '%'}</b>
            <span className="fg-track"><i style={{ width: `${r.v}%` }} /></span>
            <p>{t(r.label)}</p>
          </div>
        ))}
      </div>
    );
    case 'table': return (
      <div className="fg fg-scroll" data-lenis-prevent>
        <table className="fg-table">
          <thead><tr><td />{fig.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {fig.rows.map((r) => (
              <tr key={r.name.en}>
                <th scope="row">{t(r.name)}</th>
                {r.cells.map((c, i) => (
                  <td key={i}>
                    {c === 'y' ? <i className="fg-yes" role="img" aria-label={t({ en: 'yes', de: 'ja' })} />
                      : c === 'n' ? <i className="fg-no" role="img" aria-label={t({ en: 'no', de: 'nein' })} />
                        : t(c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    case 'tree': return (
      <div className="fg fg-tree">
        {fig.root && <p className="fg-root">{fig.root}</p>}
        <div className="fg-branches" style={{ ['--n' as string]: fig.branches.length }}>
          {fig.branches.map((b) => (
            <section key={b.name}>
              <h4>{b.name}</h4>
              <ul>{b.leaves.map((leaf) => <li key={leaf}>{leaf}</li>)}</ul>
            </section>
          ))}
        </div>
      </div>
    );
    case 'flow': return (
      <ol className="fg fg-flow">
        {fig.steps.map((s, i) => <li key={i}><span>{i + 1}</span>{t(s)}</li>)}
      </ol>
    );
    case 'flows': return (
      <div className="fg fg-flows">
        {fig.flows.map((f, i) => (
          <section key={f.name.en}>
            <h4><span>{i + 1}</span>{t(f.name)}</h4>
            {f.text && <p>{t(f.text)}</p>}
            <ol className="fg-flow">{f.steps.map((s, k) => <li key={k}><span>{k + 1}</span>{t(s)}</li>)}</ol>
          </section>
        ))}
      </div>
    );
    case 'journey': return <JourneyMap fig={fig} />;
    case 'persona': return (
      <div className="fg fg-persona">
        <p className="fg-head"><i aria-hidden="true">{fig.name.slice(0, 1)}</i><span><b>{fig.name}</b>{t(fig.who)}</span></p>
        <blockquote>“{t(fig.quote)}”</blockquote>
        {fig.about && <p className="fg-about">{t(fig.about)}</p>}
        {(fig.goals || fig.pains) && (
          <dl>
            {fig.goals && <div><dt>{t({ en: 'Goals', de: 'Ziele' })}</dt>{fig.goals.map((g) => <dd key={g.en}>{t(g)}</dd>)}</div>}
            {fig.pains && <div><dt>{t({ en: 'Frustrations', de: 'Frust' })}</dt>{fig.pains.map((g) => <dd key={g.en}>{t(g)}</dd>)}</div>}
          </dl>
        )}
      </div>
    );
    case 'notes': return (
      <ul className="fg fg-notes">
        {fig.notes.map((n, i) => <li key={n.en} data-hot={i === fig.hot}>{t(n)}</li>)}
      </ul>
    );
    case 'say': return <blockquote className="fg fg-say">{t(fig.a)}</blockquote>;
    case 'list': return (
      <ol className="fg fg-list">
        {fig.rows.map((r) => <li key={r.name.en}><b>{t(r.name)}</b>{r.text && <span>{t(r.text)}</span>}</li>)}
      </ol>
    );
    case 'swatches': return (
      <div className="fg fg-sw">
        <ul>
          {fig.colors.map((c) => <li key={c.hex}><i style={{ background: c.hex }} /><code>{c.hex}</code>{c.role && <span>{t(c.role)}</span>}</li>)}
        </ul>
        <p className="fg-face"><b>Aa</b>{fig.face}</p>
      </div>
    );
    case 'wire': return <div className="fg fg-wires"><Wire id={fig.id} /></div>;
    case 'embed': return <Embed fig={fig} title={t(it.title)} />;
  }
}
