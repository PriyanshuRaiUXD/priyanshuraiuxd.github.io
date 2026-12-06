/* The sculpture as a drawing. Shown while the 3D chunk loads, and instead
   of it when motion is reduced, data saving is on or WebGL2 is missing.
   Same three tiers, same proportions, zero GPU. */

const iso = (x: number, y: number, z: number): [number, number] => [
  400 + (x - z) * 62,
  330 + (x + z) * 30 - y * 108,
];

const pt = (x: number, y: number, z: number) => iso(x, y, z).join(',');

export function Schematic() {
  const human = Array.from({ length: 22 }, (_, i) => {
    const r = 1.9 * Math.sqrt((i + 0.6) / 22);
    const a = i * 2.39996323;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 1.5 + 0.4 * (1 - (r * r) / 3.8), accent: i % 6 === 0 };
  });
  const ring = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: Math.cos(a) * 2.4, z: Math.sin(a) * 2.4 };
  });
  const grid: { x: number; z: number; h: number; accent: boolean }[] = [];
  for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 5; iz++) {
    grid.push({ x: (ix - 2) * 0.82, z: (iz - 2) * 0.82, h: 0.12 + (((ix * 7 + iz * 13) % 5) / 5) * 0.4, accent: (ix * 3 + iz) % 7 === 0 });
  }
  const ellipse = (y: number, r: number) =>
    Array.from({ length: 49 }, (_, i) => pt(Math.cos((i / 48) * Math.PI * 2) * r, y, Math.sin((i / 48) * Math.PI * 2) * r)).join(' ');

  return (
    <svg className="schematic" viewBox="0 0 800 640" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Schematic of the three-tier sculpture: human, interface, system">
      <g fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="1">
        {human.map((h, i) => {
          const r = ring[i % 12]!;
          return <line key={`a${i}`} x1={iso(h.x, h.y, h.z)[0]} y1={iso(h.x, h.y, h.z)[1]} x2={iso(r.x, 0, r.z)[0]} y2={iso(r.x, 0, r.z)[1]} />;
        })}
        {ring.map((r, i) => {
          const g = grid[(i * 2) % 25]!;
          return <line key={`b${i}`} x1={iso(r.x, 0, r.z)[0]} y1={iso(r.x, 0, r.z)[1]} x2={iso(g.x, -1.5 + g.h, g.z)[0]} y2={iso(g.x, -1.5 + g.h, g.z)[1]} />;
        })}
      </g>

      {grid.sort((a, b) => a.x + a.z - (b.x + b.z)).map((g, i) => {
        const s = 0.26;
        const top = [pt(g.x - s, -1.5 + g.h, g.z - s), pt(g.x + s, -1.5 + g.h, g.z - s), pt(g.x + s, -1.5 + g.h, g.z + s), pt(g.x - s, -1.5 + g.h, g.z + s)].join(' ');
        const left = [pt(g.x - s, -1.5 + g.h, g.z + s), pt(g.x + s, -1.5 + g.h, g.z + s), pt(g.x + s, -1.5, g.z + s), pt(g.x - s, -1.5, g.z + s)].join(' ');
        const right = [pt(g.x + s, -1.5 + g.h, g.z - s), pt(g.x + s, -1.5 + g.h, g.z + s), pt(g.x + s, -1.5, g.z + s), pt(g.x + s, -1.5, g.z - s)].join(' ');
        return (
          <g key={i} stroke="rgba(255,255,255,.22)" strokeWidth="1">
            <polygon points={left} fill="#141418" />
            <polygon points={right} fill="#0e0e11" />
            <polygon points={top} fill={g.accent ? '#ffcc00' : '#26262c'} />
          </g>
        );
      })}

      <polygon points={ellipse(0, 2.24)} fill="rgba(160,190,230,.06)" stroke="rgba(255,255,255,.5)" strokeWidth="1" />
      {[0.6, 1.2, 1.8].map((r) => <polygon key={r} points={ellipse(0, r)} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="1" />)}
      {ring.map((r, i) => <circle key={i} cx={iso(r.x, 0, r.z)[0]} cy={iso(r.x, 0, r.z)[1]} r="4" fill={i % 4 === 0 ? '#ffcc00' : '#85857f'} />)}

      {human.map((h, i) => (
        <circle key={i} cx={iso(h.x, h.y, h.z)[0]} cy={iso(h.x, h.y, h.z)[1]} r={h.accent ? 6 : 4.5}
          fill={h.accent ? '#ffcc00' : '#c9cbce'} />
      ))}
    </svg>
  );
}
