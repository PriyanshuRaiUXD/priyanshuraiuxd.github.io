import { useEffect, useLayoutEffect, useRef, type ComponentType } from 'react';
import type { ProjectId } from '../../data/projects';
import { useApp } from '../../state/app';
import { ShaderCanvas } from '../../lib/ShaderCanvas';
import { curvePath, mobility, OCT_FRAG, STEPS } from '../../lib/ent';
import { Flip, reducedMotion } from '../../lib/scroll';

/* ═══ PROCEDURAL THUMBNAILS ═════════════════════════════════════════════════
   No screenshots, no device frames. Each thumbnail is the project's subject
   drawn in code, and each one draws something different because the
   projects are different:

     ent        a live shader of the image stack, linked to its chart
     studigo    the form the study is about, and the journey that breaks
     aitrust    the study design as an empty instrument: n = 0
     nexuspm    recorded past, predicted future, one project catching fire
     shoppio    an endless catalogue sorting itself into collections
     wellnexus  one visit moving through three stages

   `active` is hover, focus, or (on touch) being in the middle of the
   screen. Idle, they hold a still frame and cost nothing. */

export interface ThumbProps { active: boolean; xray: boolean }

const MONO = { fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' } as const;

/* ── P-01 · ENT ─────────────────────────────────────────────────────────── */
function ThumbEnt({ active, xray }: ThumbProps) {
  const root = useRef<HTMLDivElement>(null);
  const f = useRef(0.3);
  const target = useRef<number | null>(null);
  const marker = useRef<SVGGElement>(null);
  const read = useRef<HTMLSpanElement>(null);
  const tick = useRef<HTMLSpanElement>(null);

  const paint = () => {
    const m = mobility(f.current, 'L');
    marker.current?.setAttribute('transform', `translate(${10 + f.current * 180} ${110 - m * 100})`);
    if (read.current) read.current.textContent = String(Math.round(1 + f.current * (STEPS - 1))).padStart(3, '0');
    if (tick.current) tick.current.style.left = `${f.current * 100}%`;
  };

  useEffect(() => {
    paint();
    if (!active) { target.current = null; return; }
    const el = root.current!;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.current = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    };
    el.addEventListener('pointermove', move);
    let raf = 0;
    const t0 = performance.now();
    const still = reducedMotion();
    const loop = () => {
      const auto = 0.5 + 0.46 * Math.sin((performance.now() - t0) / 1000 * 0.9 - 0.4);
      const to = target.current ?? (still ? f.current : auto);
      f.current += (to - f.current) * 0.14;
      paint();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); };
  }, [active]);

  return (
    <div ref={root} className="t-ent">
      <div className="t-ent-img">
        <ShaderCanvas frag={OCT_FRAG} running={active} tick={`${xray}`}
          uniforms={() => ({ uF: f.current, uM: mobility(f.current, 'L'), uSide: 0, uX: xray ? 1 : 0 })} />
        <p className="t-tag tl">IMG <span ref={read}>097</span> / {STEPS} · L</p>
        <p className="t-tag bl">OCT · RECONSTRUCTION</p>
      </div>
      <div className="t-ent-chart">
        <p className="t-tag tl">MOBILITY / FREQUENCY</p>
        <svg viewBox="0 0 200 120">
          <path d="M10 110H190M10 10V110" stroke="var(--line-strong)" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" />
          <path d={curvePath('L', 200, 120, 10)} stroke="var(--ink)" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" />
          <g ref={marker}>
            <line x1="0" y1="-120" x2="0" y2="120" stroke="var(--signal)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle r="3.5" fill="var(--signal)" />
          </g>
        </svg>
      </div>
      <div className="t-ent-rule" aria-hidden="true">
        {Array.from({ length: 33 }, (_, i) => <i key={i} data-major={i % 4 === 0} />)}
        <span ref={tick} />
      </div>
    </div>
  );
}

/* ── P-02 · StudiGo ─────────────────────────────────────────────────────── */
const TERMS = ['Wohnungsgeberbestätigung', 'Meldebehörde', 'Hauptwohnung / Nebenwohnung'];
const STAGES: [string, string, number, number][] = [
  ['ARRIVE', 'ANKUNFT', 40, 300], ['GATHER', 'SAMMELN', 120, 312], ['SUBMIT', 'ABSENDEN', 200, 340],
  ['WAIT', 'WARTEN', 280, 364], ['RESOLVE', 'KLÄRUNG', 360, 318],
];

function ThumbStudigo({ active }: ThumbProps) {
  const { lang } = useApp();
  const pts = STAGES.map((s) => `${s[2]},${s[3]}`).join(' ');
  return (
    <svg className="t-svg t-stu" data-active={active} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
      <rect className="fs paper" x="28" y="24" width="344" height="226" rx="2" fill="#ffffff" />
      <rect className="fs" x="28" y="24" width="344" height="34" fill="#eceae5" />
      <text x="44" y="46" fontSize="13" fontWeight="600" fill="#17171a" style={{ fontFamily: 'var(--font-body)' }}>Anmeldung bei der Meldebehörde</text>
      {[82, 108].map((y, i) => (
        <g key={y}>
          <text x="44" y={y} fontSize="10.5" fill="#55554f" style={{ fontFamily: 'var(--font-body)' }}>{i ? 'Vorname' : 'Familienname'}</text>
          <rect className="fs" x="180" y={y - 11} width="176" height="14" fill="#efede8" />
        </g>
      ))}
      {TERMS.map((term, i) => (
        <g key={term} className="term" style={{ animationDelay: `${i * 0.35}s` }}>
          <rect className="fs mark" x="38" y={133 + i * 34} width="324" height="24" rx="2" fill="var(--mark)" />
          <text x="46" y={149 + i * 34} fontSize="11.5" fontWeight="500" fill="#17171a" style={{ fontFamily: 'var(--font-body)' }}>{term}</text>
          <circle cx="346" cy={145 + i * 34} r="8" fill="#17171a" />
          <text x="346" y={149 + i * 34} fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--mark)" style={MONO}>?</text>
        </g>
      ))}

      <text x="28" y="282" fontSize="9" fill="var(--ink-3)" style={MONO}>{lang === 'de' ? 'ZUVERSICHT JE PHASE' : 'CONFIDENCE PER STAGE'}</text>
      <rect className="blackbox" x="246" y="290" width="68" height="92" fill="var(--signal)" opacity="0.1" />
      <polyline className="j-ghost" points={pts} fill="none" stroke="var(--line-strong)" strokeWidth="1" />
      <polyline className="j-line" points={pts} fill="none" stroke="var(--ink)" strokeWidth="1.5" pathLength={1} />
      {STAGES.map(([en, de, x, y], i) => (
        <g key={en}>
          <circle cx={x} cy={y} r={i === 3 ? 5 : 3} fill={i === 3 ? 'var(--signal)' : 'var(--ink)'} className={i === 3 ? 'j-low' : undefined} />
          <text x={x} y="394" fontSize="8" textAnchor="middle" fill={i === 3 ? 'var(--signal)' : 'var(--ink-3)'} style={MONO}>{lang === 'de' ? de : en}</text>
        </g>
      ))}
    </svg>
  );
}

/* ── P-03 · AI trust ────────────────────────────────────────────────────── */
function ThumbAiTrust({ active }: ThumbProps) {
  const { lang } = useApp();
  const rows = lang === 'de' ? ['A · OPAK', 'B · TEIL', 'C · VOLL'] : ['A · OPAQUE', 'B · SEMI', 'C · FULL'];
  return (
    <svg className="t-svg t-ai" data-active={active} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
      <text x="28" y="44" fontSize="9" fill="var(--ink-3)" style={MONO}>{lang === 'de' ? 'STUDIENDESIGN · KOHORTEN ÜBER ZEIT' : 'STUDY DESIGN · COHORTS OVER TIME'}</text>
      <text x="372" y="44" fontSize="9" textAnchor="end" fill="var(--signal)" style={MONO}>N = 0</text>
      {rows.map((label, r) => (
        <g key={label}>
          <text x="28" y={96 + r * 58} fontSize="9.5" fill="var(--ink-2)" style={MONO}>{label}</text>
          {Array.from({ length: 8 }, (_, c) => (
            <rect key={c} className="cell" x={116 + c * 32} y={74 + r * 58} width="24" height="36" rx="1"
              fill="none" stroke="var(--line-strong)" strokeWidth="1" style={{ animationDelay: `${c * 0.16 + r * 0.05}s` }} />
          ))}
        </g>
      ))}
      <g className="scan"><rect x="112" y="64" width="2" height="186" fill="var(--signal)" /></g>
      {Array.from({ length: 8 }, (_, c) => (
        <text key={c} x={128 + c * 32} y="268" fontSize="8" textAnchor="middle" fill="var(--ink-3)" style={MONO}>W{c + 1}</text>
      ))}

      <line x1="28" y1="292" x2="372" y2="292" stroke="var(--line)" />
      <text x="28" y="320" fontSize="9" fill="var(--ink-3)" style={MONO} textDecoration="line-through">{lang === 'de' ? 'GEÄUSSERTES VERTRAUEN · GEFRAGT' : 'STATED TRUST · ASKED'}</text>
      <rect x="28" y="330" width="344" height="6" fill="none" stroke="var(--line)" strokeDasharray="3 3" />
      <text x="28" y="364" fontSize="9" fill="var(--ink)" style={MONO}>{lang === 'de' ? 'ÜBERSTEUERUNGSRATE · GELOGGT' : 'OVERRIDE RATE · LOGGED'}</text>
      <rect x="28" y="374" width="344" height="6" fill="none" stroke="var(--ink)" />
      <rect className="probe" x="28" y="374" width="8" height="6" fill="var(--signal)" />
    </svg>
  );
}

/* ── P-04 · Nexus PM ────────────────────────────────────────────────────── */
const LANES: [string, number, number, number][] = [
  ['ATLAS', 96, 610, 0], ['BEACON', 168, 560, 0], ['CEDAR', 120, 720, 1], ['DELTA', 250, 650, 0],
];

function ThumbNexus({ active }: ThumbProps) {
  const { lang } = useApp();
  const NOW = 430;
  return (
    <svg className="t-svg t-nex" data-active={active} viewBox="0 12 800 296" preserveAspectRatio="xMidYMid meet">
      <text x="32" y="44" fontSize="10" fill="var(--ink-3)" style={MONO}>{lang === 'de' ? 'PROTOKOLLIERT' : 'RECORDED'}</text>
      <text x={NOW + 16} y="44" fontSize="10" fill="var(--signal)" style={MONO}>{lang === 'de' ? 'VORHERGESAGT' : 'PREDICTED'}</text>
      <text x="768" y="44" fontSize="10" textAnchor="end" fill="var(--ink-3)" style={MONO}>{lang === 'de' ? 'BEISPIELDATEN' : 'SAMPLE DATA'}</text>
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={96 + i * 56} y1="60" x2={96 + i * 56} y2="262" stroke="var(--line)" strokeWidth="1" />
      ))}
      {LANES.map(([name, start, end, hot], i) => {
        const y = 78 + i * 50;
        return (
          <g key={name}>
            <text x="32" y={y + 17} fontSize="10" fill="var(--ink-2)" style={MONO}>{name}</text>
            <rect className="fs" x={start} y={y} width={NOW - start} height="26" fill="var(--ink-2)" />
            <rect x={NOW} y={y} width={end - NOW} height="26" fill="none" stroke="var(--line-strong)" strokeDasharray="4 4" />
            {hot ? (
              <g className="cone" style={{ transformOrigin: `${NOW}px ${y + 13}px` }}>
                <polygon points={`${NOW},${y + 6} ${end},${y - 22} ${end + 46},${y - 22} ${end + 46},${y + 48} ${end},${y + 48} ${NOW},${y + 20}`} fill="var(--signal)" opacity="0.22" />
                <rect x={NOW} y={y} width={end - NOW} height="26" fill="var(--signal)" />
                <text x={end - 10} y={y + 17} fontSize="11" fontWeight="700" textAnchor="end" fill="var(--signal-ink)" style={MONO}>RISK 0.71 ▲</text>
              </g>
            ) : (
              <rect className="fore" x={NOW} y={y + 8} width={end - NOW} height="10" fill="var(--ink-3)" opacity="0.55" style={{ transformOrigin: `${NOW}px ${y}px`, transitionDelay: `${i * 60}ms` }} />
            )}
          </g>
        );
      })}
      <line x1={NOW} y1="56" x2={NOW} y2="270" stroke="var(--ink)" strokeWidth="1.5" />
      <rect x={NOW - 22} y="266" width="44" height="18" fill="var(--ink)" />
      <text x={NOW} y="279" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--obsidian)" style={MONO}>{lang === 'de' ? 'JETZT' : 'NOW'}</text>
      <g className="why">
        <rect x="486" y="262" width="282" height="24" fill="var(--obsidian)" stroke="var(--signal)" />
        <text x="496" y="278" fontSize="9.5" fill="var(--signal)" style={MONO}>{lang === 'de' ? 'WARUM: 2 PERSONEN ÜBER KAPAZITÄT' : 'WHY: 2 PEOPLE OVER CAPACITY'}</text>
      </g>
    </svg>
  );
}

/* ── P-05 · Shoppio ─────────────────────────────────────────────────────── */
const GROUPS = ['SMALL SPACES', 'HOME OFFICE', 'FIRST FLAT', 'OUTDOOR'];
const GROUPS_DE = ['KLEINE RÄUME', 'HOMEOFFICE', 'ERSTE WOHNUNG', 'DRAUSSEN'];
/* 48 tiles; group of tile i in catalogue order, scattered on purpose */
const TILE_GROUP = Array.from({ length: 48 }, (_, i) => (i * 7 + ((i * i) % 5)) % 4);

function ThumbShoppio({ active }: ThumbProps) {
  const { lang } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const seen = [0, 0, 0, 0];
  const slots = TILE_GROUP.map((g) => {
    const n = seen[g]!; seen[g] = n + 1;
    return { g, col: g * 4 + (n % 3) + 1, row: Math.floor(n / 3) + 1, keep: n < 12 };
  });

  useLayoutEffect(() => {
    const el = box.current!;
    if (first.current) { first.current = false; return; }
    const tiles = el.querySelectorAll('.tile');
    const state = Flip.getState(tiles);
    el.dataset.grouped = String(active);
    Flip.from(state, { duration: reducedMotion() ? 0 : 0.7, ease: 'mech', stagger: { amount: 0.18, from: 'random' }, absolute: false });
  }, [active]);

  return (
    <div className="t-shop">
      <p className="t-tag tl">{active ? (lang === 'de' ? '4 KOLLEKTIONEN' : '4 COLLECTIONS') : (lang === 'de' ? 'KATALOG · 2 400 ARTIKEL …' : 'CATALOGUE · 2,400 ITEMS …')}</p>
      <div ref={box} className="t-shop-grid" data-grouped="false">
        {slots.map((s, i) => (
          <i key={i} className="tile" data-g={s.g} data-keep={s.keep}
            style={{ ['--gc' as string]: s.col, ['--gr' as string]: s.row }} />
        ))}
      </div>
      <div className="t-shop-labels" data-on={active}>
        {(lang === 'de' ? GROUPS_DE : GROUPS).map((g) => <span key={g}>{g}</span>)}
      </div>
    </div>
  );
}

/* ── P-06 · WellNexus ───────────────────────────────────────────────────── */
function ThumbWellnexus({ active }: ThumbProps) {
  const { lang } = useApp();
  const de = lang === 'de';
  const stages: [string, string, boolean][] = [
    [de ? 'DAVOR' : 'BEFORE', de ? 'Was bringe ich mit?' : 'What do I bring?', true],
    [de ? 'WÄHRENDDESSEN' : 'DURING', de ? 'Anmelden · Wartezeit' : 'Check in · the wait', true],
    [de ? 'DANACH' : 'AFTER', de ? 'Ergebnisse, erklärt' : 'Results, explained', false],
  ];
  return (
    <svg className="t-svg t-well" data-active={active} viewBox="0 8 600 336" preserveAspectRatio="xMidYMid meet">
      <text x="32" y="44" fontSize="10" fill="var(--ink-3)" style={MONO}>{de ? 'EIN BESUCH · DREI PHASEN' : 'ONE VISIT · THREE STAGES'}</text>
      <line x1="60" y1="150" x2="540" y2="150" stroke="var(--line-strong)" strokeWidth="1" />
      {stages.map(([label, line, built], i) => {
        const x = 32 + i * 184;
        return (
          <g key={label} className={`stage s${i}`}>
            <rect className={built ? 'fs' : undefined} x={x} y="92" width="168" height="116" rx="2"
              fill={built ? 'var(--surface-2)' : 'none'} stroke={built ? 'var(--line-strong)' : 'var(--ink-3)'} strokeDasharray={built ? undefined : '5 5'} />
            <rect className="lamp" x={x} y="92" width="168" height="3" fill="var(--signal)" />
            <text x={x + 14} y="124" fontSize="10" fill={built ? 'var(--ink)' : 'var(--ink-3)'} style={MONO}>{`0${i + 1} · ${label}`}</text>
            <text x={x + 14} y="176" fontSize="13" fill={built ? 'var(--ink-2)' : 'var(--ink-3)'} style={{ fontFamily: 'var(--font-body)' }}>{line}</text>
            {!built && <text x={x + 14} y="196" fontSize="8.5" fill="var(--ink-3)" style={MONO}>{de ? 'NICHT GEBAUT' : 'NOT PROTOTYPED'}</text>}
          </g>
        );
      })}
      <circle className="token" cx="116" cy="150" r="7" fill="var(--signal)" />
      <text x="32" y="262" fontSize="10" fill="var(--ink-3)" style={MONO}>{de ? 'GESTALTETE ZUSTÄNDE' : 'STATES DESIGNED'}</text>
      {(de ? ['LEER', 'LÄDT', 'FEHLER', 'BESTÄTIGT'] : ['EMPTY', 'LOADING', 'ERROR', 'CONFIRMED']).map((s, i) => (
        <g key={s} className="chip" style={{ animationDelay: `${i * 0.7}s` }}>
          <rect x={32 + i * 136} y="282" width="120" height="34" rx="2" fill="none" stroke="var(--line-strong)" />
          <text x={92 + i * 136} y="303" fontSize="10" textAnchor="middle" fill="var(--ink-2)" style={MONO}>{s}</text>
        </g>
      ))}
    </svg>
  );
}

export const THUMBS: Record<ProjectId, ComponentType<ThumbProps>> = {
  ent: ThumbEnt,
  studigo: ThumbStudigo,
  aitrust: ThumbAiTrust,
  nexuspm: ThumbNexus,
  shoppio: ThumbShoppio,
  wellnexus: ThumbWellnexus,
};
