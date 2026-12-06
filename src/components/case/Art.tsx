import type { ReactNode } from 'react';
import type { Fig } from '../../data/full';
import { useApp } from '../../state/app';

/* The drawings on the plates of a full reconstruction. Each one is drawn
   from what the source files describe: the six ENT layouts follow the
   wireframes in v11-sweep/data/ent.js, redrawn in this site's line and ink.
   The plates of the other five projects are drawn from the artefact's own
   data (`Fig`): the bars are the survey's numbers, the table is the table's
   ticks, the tree has as many leaves as the original.
   Classes: .a-l line · .a-f soft fill · .a-d dark pane · .a-s signal. */

const Frame = ({ children, vb = '0 0 260 170' }: { children: ReactNode; vb?: string }) => (
  <svg className="art" viewBox={vb} preserveAspectRatio="xMidYMid meet" aria-hidden="true">{children}</svg>
);
const Rail = ({ w = 34 }: { w?: number }) => <rect className="a-f" x="12" y="12" width={w - 12} height="146" rx="3" />;
const wave = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h * 0.8} C${x + w * 0.3} ${y + h * 0.8} ${x + w * 0.34} ${y + h * 0.12} ${x + w * 0.5} ${y + h * 0.12} S${x + w * 0.7} ${y + h * 0.8} ${x + w} ${y + h * 0.84}`;
const Chart = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g><rect className="a-p" x={x} y={y} width={w} height={h} rx="3" /><path className="a-c" d={wave(x + 6, y + 6, w - 12, h - 12)} /></g>
);
const Capture = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <rect className="a-d a-cap" x={x} y={y} width={w} height={h} rx="3" />
    <path className="a-m" d={`M${x + 8} ${y + h * 0.56} Q${x + w / 2} ${y + h * 0.36} ${x + w - 8} ${y + h * 0.56}`} />
  </g>
);

const W1 = (
  <Frame>
    <g className="a-pencil">
      <rect x="18" y="18" width="88" height="60" rx="2" /><path d="M26 66 l16 -20 12 13 14 -22 16 28" />
      <rect x="116" y="18" width="126" height="60" rx="2" /><path d="M124 62 q30 -40 56 -8 t56 -14" />
      <rect x="18" y="90" width="224" height="30" rx="2" />
      <path className="a-thick" d="M18 134 h224 M18 146 h170" />
    </g>
  </Frame>
);
const W2 = (
  <Frame>
    <Rail w={46} />
    <Capture x={54} y={12} w={70} h={64} />
    <Chart x={132} y={12} w={116} h={64} />
    <Chart x={54} y={84} w={194} h={32} />
    <Chart x={54} y={124} w={194} h={34} />
  </Frame>
);
const W3 = (
  <Frame>
    <Rail w={40} />
    <Capture x={48} y={12} w={118} h={146} />
    <Chart x={174} y={12} w={74} h={44} /><Chart x={174} y={63} w={74} h={44} /><Chart x={174} y={114} w={74} h={44} />
  </Frame>
);
const W4 = (
  <Frame>
    <Rail w={36} />
    <Capture x={44} y={12} w={120} h={146} />
    <rect className="a-p" x="172" y="12" width="76" height="16" rx="3" />
    <path className="a-s" d="M176 28 h16" /><path className="a-l" d="M198 20 h10 M214 20 h10 M230 20 h10" />
    <Chart x={172} y={34} w={76} h={124} />
  </Frame>
);
const W5 = (
  <Frame>
    <Rail w={36} />
    <Capture x={44} y={12} w={112} h={146} />
    <Chart x={164} y={12} w={84} h={40} /><Chart x={164} y={58} w={84} h={40} /><Chart x={164} y={104} w={84} h={40} />
    <rect className="a-f" x="164" y="150" width="84" height="20" rx="3" />
    <path className="a-s a-dash" d="M158 158 h96" />
  </Frame>
);
const W6 = (
  <Frame>
    <Rail w={34} />
    <Capture x={42} y={12} w={150} h={120} />
    <rect className="a-d a-cap" x="42" y="138" width="150" height="20" rx="3" />
    <g className="a-tick">{Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${48 + i * 4.2} 154 v${-(4 + 5 * Math.abs(Math.sin(i * 0.19)))}`} />)}</g>
    <path className="a-s" d="M118 141 v14" />
    <Chart x={200} y={12} w={48} h={46} /><Chart x={200} y={64} w={48} h={46} /><Chart x={200} y={116} w={48} h={42} />
  </Frame>
);

/* 320 images along one axis: twenty sheets stand for the stack */
const Stack = (
  <Frame>
    {Array.from({ length: 20 }, (_, i) => (
      <rect key={i} className={i === 12 ? 'a-sheet a-on' : 'a-sheet'} x={34 + i * 7.4} y={46 - i * 0.9} width="52" height="74" rx="2" />
    ))}
    <path className="a-l" d="M34 140 h192" /><path className="a-s" d="M122.800 134 v12" />
    <text className="a-t" x="34" y="156">1</text><text className="a-t" x="226" y="156" textAnchor="end">320</text>
  </Frame>
);
const Curve = (
  <Frame>
    <path className="a-l" d="M30 138 h204 M30 138 v-108" />
    <path className="a-c a-big" d="M30 132 C90 132 98 40 132 40 S180 128 234 134" />
    <path className="a-s a-dash" d="M150 30 v108" /><circle className="a-dot" cx="150" cy="52" r="4" />
  </Frame>
);

export const ART: Record<string, ReactNode> = { w1: W1, w2: W2, w3: W3, w4: W4, w5: W5, w6: W6, stack: Stack, curve: Curve };

/* ── drawn from a figure's data ─────────────────────────────────────────── */
type Of<K extends Fig['k']> = Extract<Fig, { k: K }>;

const Bars = ({ fig, de }: { fig: Of<'bars'>; de: boolean }) => (
  <Frame>
    {fig.rows.slice(0, 4).map((r, i) => {
      const y = 85 - (fig.rows.length * 38 - 20) / 2 + i * 38;
      return (
        <g key={i}>
          <rect className="a-f" x="28" y={y} width="150" height="18" rx="3" />
          <rect className="a-d" x="28" y={y} width={(150 * r.v) / 100} height="18" rx="3" />
          <text className="a-num" x="190" y={y + 14.5}>{r.v}{de ? ' %' : '%'}</text>
        </g>
      );
    })}
  </Frame>
);

const Table = ({ fig }: { fig: Of<'table'> }) => {
  const n = fig.rows.length, step = 112 / Math.max(1, n - 1), cx = (c: number) => 122 + c * 36;
  return (
    <Frame>
      <rect className="a-p" x={cx(3) - 17} y="14" width="34" height="142" rx="4" />
      {fig.cols.map((_, c) => <path key={c} className="a-l" d={`M${cx(c) - 8} 26 h16`} />)}
      {fig.rows.map((r, i) => {
        const y = 44 + i * step;
        return (
          <g key={i}>
            <path className="a-l a-thin" d={`M22 ${y} h${44 + ((i * 17) % 28)}`} />
            {r.cells.map((cell, c) => (
              cell === 'y' ? <circle key={c} className="a-yes" cx={cx(c)} cy={y} r="4.6" />
                : cell === 'n' ? <circle key={c} className="a-no" cx={cx(c)} cy={y} r="4.1" />
                  : <rect key={c} className={c === 3 ? 'a-d' : 'a-word'} x={cx(c) - 9} y={y - 3} width="18" height="6" rx="3" />
            ))}
          </g>
        );
      })}
    </Frame>
  );
};

const Tree = ({ fig }: { fig: Of<'tree'> }) => {
  const b = fig.branches, w = Math.min(46, 216 / b.length - 6), x = (i: number) => 130 + (i - (b.length - 1) / 2) * (w + 6);
  const top = fig.root ? 50 : 26;
  return (
    <Frame>
      {fig.root && <><rect className="a-d" x="106" y="12" width="48" height="14" rx="3" /><path className="a-l a-thin" d={`M130 26 v12 M${x(0)} 38 H${x(b.length - 1)}`} /></>}
      {b.map((br, i) => (
        <g key={br.name}>
          {fig.root && <path className="a-l a-thin" d={`M${x(i)} 38 v12`} />}
          <rect className="a-p" x={x(i) - w / 2} y={top} width={w} height="13" rx="3" />
          {br.leaves.map((_, j) => <path key={j} className="a-l" d={`M${x(i) - w / 2 + 3} ${top + 24 + j * 9.4} h${w * (0.5 + ((j * 7 + i * 3) % 5) / 10)}`} />)}
        </g>
      ))}
    </Frame>
  );
};

const Flow = ({ fig }: { fig: Of<'flow'> }) => {
  const n = fig.steps.length, per = n <= 6 ? n : 5, rows = Math.ceil(n / per);
  const w = (224 - (per - 1) * 12) / per, y0 = 85 - (rows * 24 + (rows - 1) * 20) / 2;
  return (
    <Frame>
      {fig.steps.map((_, i) => {
        const c = i % per, r = Math.floor(i / per), x = 18 + c * (w + 12), y = y0 + r * 44, last = i === n - 1;
        return (
          <g key={i}>
            <rect className={last ? 'a-sig' : 'a-p'} x={x} y={y} width={w} height="24" rx="5" />
            {!last && c < per - 1 && <path className="a-l a-thin" d={`M${x + w + 2} ${y + 12} h8 m-3 -3 l3 3 l-3 3`} />}
            {!last && c === per - 1 && <path className="a-l a-thin" d={`M${x + w / 2} ${y + 26} v8 H${18 + w / 2} v8 m-3 -3 l3 3 l3 -3`} />}
          </g>
        );
      })}
    </Frame>
  );
};

const Flows = ({ fig }: { fig: Of<'flows'> }) => {
  const f = fig.flows, gap = Math.min(34, 130 / f.length), y0 = 85 - ((f.length - 1) * gap + 16) / 2;
  return (
    <Frame>
      {f.map((fl, r) => fl.steps.map((_, c) => {
        const x = 26 + c * 36, y = y0 + r * gap, last = c === fl.steps.length - 1;
        return (
          <g key={`${r}-${c}`}>
            <rect className={last ? 'a-sig' : 'a-p'} x={x} y={y} width="26" height="16" rx="4" />
            {!last && <path className="a-l a-thin" d={`M${x + 28} ${y + 8} h6`} />}
          </g>
        );
      }))}
    </Frame>
  );
};

/* a smooth line through the points (Catmull-Rom, as cubic segments) */
export const through = (p: [number, number][]) => p.map(([x, y], i) => {
  if (i === 0) return `M${x} ${y}`;
  const a = p[Math.max(0, i - 2)]!, b = p[i - 1]!, d = p[Math.min(p.length - 1, i + 1)]!;
  return `C${b[0] + (x - a[0]) / 6} ${b[1] + (y - a[1]) / 6} ${x - (d[0] - b[0]) / 6} ${y - (d[1] - b[1]) / 6} ${x} ${y}`;
}).join(' ');

const Journey = ({ fig }: { fig: Of<'journey'> }) => {
  const s = fig.stages, pts = s.map((st, i) => [34 + (i * 192) / (s.length - 1), 122 - st.level * 92] as [number, number]);
  const low = s.reduce((m, st, i) => (st.level < s[m]!.level ? i : m), 0);
  return (
    <Frame>
      <path className="a-l a-thin" d="M24 136 h212" />
      {pts.map(([x], i) => <g key={i}><path className="a-l a-thin" d={`M${x} 132 v8`} /><text className="a-t" x={x} y="154" textAnchor="middle">{i + 1}</text></g>)}
      <path className="a-c a-big" d={through(pts)} />
      <path className="a-s a-dash" d={`M${pts[low]![0]} ${pts[low]![1] + 8} V132`} />
      {pts.map(([x, y], i) => <circle key={i} className={i === low ? 'a-dot' : 'a-ring'} cx={x} cy={y} r={i === low ? 5 : 4} />)}
    </Frame>
  );
};

const NOTE_AT: [number, number, number][] = [[30, 22, -4], [68, 30, 3], [40, 62, 2], [112, 18, 2], [150, 26, -3], [128, 60, -2], [196, 34, 4], [182, 78, -3], [86, 104, 3]];
const Notes = ({ fig }: { fig: Of<'notes'> }) => (
  <Frame>
    {fig.notes.slice(0, NOTE_AT.length).map((_, i) => {
      const [x, y, r] = NOTE_AT[i]!;
      return (
        <g key={i} transform={`rotate(${r} ${x + 17} ${y + 17})`}>
          <rect className={i === fig.hot ? 'a-sig' : 'a-note'} x={x} y={y} width="34" height="34" rx="2" />
          <path className={i === fig.hot ? 'a-w' : 'a-l a-thin'} d={`M${x + 6} ${y + 12} h22 M${x + 6} ${y + 19} h${12 + ((i * 5) % 10)}`} />
        </g>
      );
    })}
  </Frame>
);

const Swatches = ({ fig }: { fig: Of<'swatches'> }) => {
  const n = fig.colors.length, gap = Math.min(40, 208 / n);
  return (
    <Frame>
      {fig.colors.map((c, i) => <circle key={c.hex} className="a-chip" cx={130 + (i - (n - 1) / 2) * gap} cy="66" r={Math.min(17, gap / 2 - 2)} style={{ fill: c.hex }} />)}
      <text className="a-aa" x="130" y="132" textAnchor="middle">Aa</text>
      <text className="a-t" x="130" y="150" textAnchor="middle">{fig.face}</text>
    </Frame>
  );
};

const Phone = ({ children }: { children: ReactNode }) => (
  <Frame><rect className="a-p" x="90" y="8" width="80" height="154" rx="11" />{children}</Frame>
);
const WIRE: Record<Of<'wire'>['id'], ReactNode> = {
  wizard: (
    <Phone>
      <rect className="a-f" x="100" y="24" width="60" height="4" rx="2" /><path className="a-s" d="M102 26 h13" />
      <path className="a-l" d="M100 42 h34" />
      <rect className="a-f" x="100" y="52" width="60" height="15" rx="3" /><rect className="a-f" x="100" y="73" width="60" height="15" rx="3" /><rect className="a-f" x="100" y="94" width="60" height="15" rx="3" />
      <rect className="a-out" x="100" y="136" width="26" height="14" rx="7" /><rect className="a-d" x="134" y="136" width="26" height="14" rx="7" />
    </Phone>
  ),
  jargon: (
    <Phone>
      <path className="a-l" d="M100 28 h30" />
      <rect className="a-foc" x="100" y="36" width="60" height="16" rx="3" /><path className="a-l" d="M105 44 h26" />
      <path className="a-d" d="M108 58 l5 -5 l5 5 z" /><rect className="a-d" x="100" y="58" width="60" height="42" rx="4" />
      <path className="a-w" d="M106 69 h44 M106 79 h48 M106 89 h30" />
      <rect className="a-f" x="100" y="110" width="60" height="15" rx="3" /><rect className="a-f" x="100" y="131" width="60" height="15" rx="3" />
    </Phone>
  ),
  status: (
    <Phone>
      <path className="a-l" d="M100 28 h38" />
      <rect className="a-f" x="100" y="40" width="60" height="38" rx="4" /><path className="a-l" d="M106 52 h34" /><rect className="a-sig" x="106" y="61" width="28" height="9" rx="4.5" />
      <rect className="a-f" x="100" y="86" width="60" height="38" rx="4" /><path className="a-l" d="M106 98 h40" /><rect className="a-d" x="106" y="107" width="32" height="9" rx="4.5" />
    </Phone>
  ),
};

const Play = ({ x, y }: { x: number; y: number }) => (
  <g><circle className="a-sig" cx={x} cy={y} r="15" /><path className="a-go" d={`M${x - 4} ${y - 7} l11 7 l-11 7 z`} /></g>
);
const Embed = ({ fig }: { fig: Of<'embed'> }) => (fig.frame === 'phone'
  ? <Phone><path className="a-l" d="M100 28 h30" /><rect className="a-f" x="100" y="38" width="60" height="50" rx="4" /><rect className="a-f" x="100" y="94" width="28" height="34" rx="4" /><rect className="a-f" x="132" y="94" width="28" height="34" rx="4" /><Play x={130} y={84} /></Phone>
  : (
    <Frame>
      <rect className="a-p" x="26" y="18" width="208" height="134" rx="7" /><path className="a-l a-thin" d="M26 36 h208" />
      <circle className="a-no" cx="38" cy="27" r="2.6" /><circle className="a-no" cx="48" cy="27" r="2.6" /><circle className="a-no" cx="58" cy="27" r="2.6" />
      <rect className="a-f" x="36" y="46" width="42" height="96" rx="4" /><rect className="a-f" x="86" y="46" width="138" height="40" rx="4" /><rect className="a-f" x="86" y="94" width="65" height="48" rx="4" /><rect className="a-f" x="159" y="94" width="65" height="48" rx="4" />
      <Play x={130} y={94} />
    </Frame>
  ));

/* plates that are words: a list of names, a sentence somebody said, a person */
function Words({ fig }: { fig: Of<'list'> | Of<'say'> | Of<'persona'> }) {
  const { t } = useApp();
  if (fig.k === 'say') return <span className="art art-say">{t(fig.short ?? fig.a)}</span>;
  if (fig.k === 'persona') return <span className="art art-who"><i>{fig.name.slice(0, 1)}</i><b>{fig.name}</b><span>{t(fig.who)}</span></span>;
  return (
    <span className="art art-words" data-n={fig.rows.length}>
      {fig.rows.map((r, i) => <span key={r.name.en}><i>{String(i + 1).padStart(2, '0')}</i>{t(r.name)}</span>)}
    </span>
  );
}

/** Which family a plate's picture belongs to; the frame is styled by it. */
export const artKind = (id?: string, fig?: Fig): string => (id
  ? (id.startsWith('img:/work/') ? 'pic' : id.startsWith('img:') ? 'img' : id.startsWith('n:') ? 'n' : 'draw')
  : fig && (fig.k === 'list' || fig.k === 'say' || fig.k === 'persona') ? 'words' : 'draw');

/** A plate's picture: a drawing by key, a real image (`img:/path`), a figure
    (`n:25`), or a drawing made from the artefact's own data. */
export function Art({ id, fig, alt = '' }: { id?: string; fig?: Fig; alt?: string }) {
  const { lang } = useApp();
  if (id) {
    if (id.startsWith('img:')) return <img className="art art-img" src={id.slice(4)} alt={alt} loading="lazy" decoding="async" />;
    if (id.startsWith('n:')) return <span className="art art-n" aria-hidden="true">{id.slice(2)}</span>;
    return <>{ART[id] ?? null}</>;
  }
  if (!fig) return null;
  switch (fig.k) {
    case 'bars': return <Bars fig={fig} de={lang === 'de'} />;
    case 'table': return <Table fig={fig} />;
    case 'tree': return <Tree fig={fig} />;
    case 'flow': return <Flow fig={fig} />;
    case 'flows': return <Flows fig={fig} />;
    case 'journey': return <Journey fig={fig} />;
    case 'notes': return <Notes fig={fig} />;
    case 'swatches': return <Swatches fig={fig} />;
    case 'wire': return <>{WIRE[fig.id]}</>;
    case 'embed': return <Embed fig={fig} />;
    default: return <Words fig={fig} />;
  }
}
