import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import LAND from '../../data/land.json';
import { CHAPTERS, PLACES, ROUTES, type PlaceId } from '../../data/story';
import { useApp } from '../../state/app';

/* The earth of the About page. Land is 17,063 ink dots on a pale sphere,
   so it belongs to the white page: no texture, no stars, no glow. The
   sphere is far larger than the screen and only its top rises into view,
   like a horizon. Scroll position turns it from place to place and draws
   the two moves. A small head leads each line while it is drawn; where a
   line lands, a ring opens through the land dots around the place. Under a
   mouse pointer the dots swell a little, as under a loupe. */

const RAD = Math.PI / 180;
/** where the top edge of the earth sits, as a share of the stage height */
export const LIMB = 0.5;
/** how far below that edge the place in focus sits, as a share of what is visible */
const FOCUS = 0.5;

const vec = (lat: number, lon: number) =>
  new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));

function slerp(a: THREE.Vector3, b: THREE.Vector3, t: number, out = new THREE.Vector3()) {
  const w = a.angleTo(b);
  if (w < 1e-5) return out.copy(a);
  const s = Math.sin(w);
  return out.copy(a).multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(b, Math.sin(t * w) / s);
}

const ease = (x: number) => { const t = Math.min(1, Math.max(0, (x - 0.12) / 0.76)); return t * t * (3 - 2 * t); };

const place = (id: PlaceId) => PLACES.find((p) => p.id === id)!;
const PLACE_VEC = PLACES.map((p) => vec(p.lat, p.lon));
const VIEW_VEC = CHAPTERS.map((c) => vec(c.view.lat, c.view.lon));
const SEGMENTS = 96;
const ARCS = ROUTES.map((r) => {
  const a = vec(place(r.a).lat, place(r.a).lon), b = vec(place(r.b).lat, place(r.b).lon);
  return Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const t = i / SEGMENTS;
    return slerp(a, b, t).multiplyScalar(1.004 + r.lift * Math.sin(Math.PI * t));
  });
});

const SPHERE_VERT = /* glsl */ `
  varying vec3 vN;
  void main() {
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const SPHERE_FRAG = /* glsl */ `
  uniform vec3 uBase; uniform vec3 uRim;
  varying vec3 vN;
  void main() {
    float rim = pow(1.0 - clamp(vN.z, 0.0, 1.0), 2.4);
    gl_FragColor = vec4(mix(uBase, uRim, rim), 1.0);
  }`;
/* how far the arrival ring travels, as an angle on the sphere (about 1,100 km) */
const RING = 0.17;
const DOT_VERT = /* glsl */ `
  uniform float uSize;
  uniform vec3 uPulse; uniform float uPulseT;   /* where a line landed, and how far the ring has run (0..1, below 0 = none) */
  uniform vec2 uPtr; uniform float uPtrOn;      /* pointer in px from the centre of the canvas */
  varying float vFace; varying float vHot; varying float vNear;
  void main() {
    vec3 n = normalize(position);
    vFace = normalize(normalMatrix * n).z;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vHot = 0.0;
    if (uPulseT >= 0.0) {
      float d = acos(clamp(dot(n, uPulse), -1.0, 1.0));
      float fade = 1.0 - uPulseT * uPulseT;
      float ring = 1.0 - smoothstep(0.0, 0.045, abs(d - uPulseT * ${RING.toFixed(2)}));
      float wake = (1.0 - smoothstep(0.0, uPulseT * ${RING.toFixed(2)}, d)) * 0.5;
      vHot = max(ring, wake) * fade;
    }
    vNear = uPtrOn * (1.0 - smoothstep(0.0, 130.0, distance(mv.xy, uPtr)));
    gl_PointSize = uSize * (0.4 + 0.6 * clamp(vFace, 0.0, 1.0)) * (1.0 + 1.2 * vHot + 0.85 * vNear);
    gl_Position = projectionMatrix * mv;
  }`;
const DOT_FRAG = /* glsl */ `
  uniform vec3 uInk; uniform vec3 uSignal; uniform float uAlpha;
  varying float vFace; varying float vHot; varying float vNear;
  void main() {
    if (vFace < 0.02) discard;
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.36, d) * smoothstep(0.02, 0.32, vFace);
    gl_FragColor = vec4(mix(uInk, uSignal, min(1.0, vHot * 1.6)), a * mix(uAlpha, 1.0, max(vHot, vNear)));
  }`;

interface Palette { plate: string; ink: string; signal: string }

function readPalette(): Palette {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, d: string) => s.getPropertyValue(n).trim() || d;
  return { plate: v('--plate', '#f3f2ee'), ink: v('--ink', '#121212'), signal: v('--signal', '#2440ff') };
}

interface GlobeProps {
  progress: RefObject<number>;
  pins: RefObject<(HTMLElement | null)[]>;
  palette: Palette;
}

function Globe({ progress, pins, palette }: GlobeProps) {
  const group = useRef<THREE.Group>(null!);
  const lines = useRef<({ geometry: { instanceCount: number } } | null)[]>([]);
  const heads = useRef<(THREE.Mesh | null)[]>([]);
  const p = useRef(-1);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, spx: 0, spy: 0, on: 0, son: 0 });
  const drawn = useRef<number[]>([]);
  const pulse = useRef({ k: -1, t: -1 });
  const { size, gl } = useThree();

  const dots = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = LAND.length / 2;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = vec(LAND[i * 2]! / 100, LAND[i * 2 + 1]! / 100);
      pos[i * 3] = v.x * 1.002; pos[i * 3 + 1] = v.y * 1.002; pos[i * 3 + 2] = v.z * 1.002;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const sphereMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: SPHERE_VERT, fragmentShader: SPHERE_FRAG,
    uniforms: { uBase: { value: new THREE.Color() }, uRim: { value: new THREE.Color() } },
  }), []);
  const dotMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: DOT_VERT, fragmentShader: DOT_FRAG, transparent: true, depthWrite: false,
    uniforms: {
      uInk: { value: new THREE.Color() }, uSignal: { value: new THREE.Color() }, uAlpha: { value: 0.82 }, uSize: { value: 3 },
      uPulse: { value: new THREE.Vector3(0, 1, 0) }, uPulseT: { value: -1 },
      uPtr: { value: new THREE.Vector2() }, uPtrOn: { value: 0 },
    },
  }), []);
  const headGeo = useMemo(() => new THREE.SphereGeometry(1, 16, 16), []);

  useEffect(() => {
    const plate = new THREE.Color(palette.plate), ink = new THREE.Color(palette.ink);
    sphereMat.uniforms.uBase!.value.copy(plate);
    sphereMat.uniforms.uRim!.value.copy(plate).lerp(ink, 0.07);
    dotMat.uniforms.uInk!.value.copy(ink);
    dotMat.uniforms.uSignal!.value.set(palette.signal);
  }, [palette, sphereMat, dotMat]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const pt = pointer.current;
      pt.x = (e.clientX / window.innerWidth) * 2 - 1;
      pt.y = (e.clientY / window.innerHeight) * 2 - 1;
      /* the loupe is for a mouse only: a finger would cover it */
      const box = gl.domElement.getBoundingClientRect();
      pt.px = e.clientX - box.left - box.width / 2;
      pt.py = box.top + box.height / 2 - e.clientY;
      pt.on = e.pointerType === 'mouse' ? 1 : 0;
    };
    const leave = () => { pointer.current.on = 0; };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, [gl]);

  const focus = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    const last = CHAPTERS.length - 1;
    const target = Math.min(last, Math.max(0, progress.current ?? 0));
    p.current = p.current < 0 ? target : p.current + (target - p.current) * (1 - Math.exp(-dt * 7));
    const at = p.current;
    const i = Math.min(last - 1, Math.floor(at));
    const f = ease(at - i);

    slerp(VIEW_VEC[i]!, VIEW_VEC[i + 1]!, f, focus).normalize();
    const zoom = CHAPTERS[i]!.view.zoom + (CHAPTERS[i + 1]!.view.zoom - CHAPTERS[i]!.view.zoom) * f;

    /* layout: the top of the sphere sits at LIMB, the rest runs off the bottom */
    const w = size.width, h = size.height;
    const y0 = h * LIMB, H = h - y0;
    const fit = (w * w / 4 + H * H) / (2 * H);
    const R = Math.max(fit, w * 0.55, h * 0.36) * zoom;
    const tilt = Math.asin(Math.min(0.94, Math.max(0, 1 - (FOCUS * H) / R)));

    const pt = pointer.current;
    pt.sx += (pt.x - pt.sx) * (1 - Math.exp(-dt * 3));
    pt.sy += (pt.y - pt.sy) * (1 - Math.exp(-dt * 3));
    const kp = 1 - Math.exp(-dt * 9);
    pt.spx += (pt.px - pt.spx) * kp; pt.spy += (pt.py - pt.spy) * kp; pt.son += (pt.on - pt.son) * (1 - Math.exp(-dt * 5));
    (dotMat.uniforms.uPtr!.value as THREE.Vector2).set(pt.spx, pt.spy);
    dotMat.uniforms.uPtrOn!.value = pt.son;

    const lat = Math.asin(focus.y), lon = Math.atan2(focus.x, focus.z);
    const g = group.current;
    g.rotation.set(lat - tilt + pt.sy * 0.02, -lon + pt.sx * 0.035, 0, 'XYZ');
    g.position.set(0, h / 2 - (y0 + R), 0);
    g.scale.setScalar(R);
    dotMat.uniforms.uSize!.value = Math.min(4.6, Math.max(1.7, R * 0.0031)) * gl.getPixelRatio();

    ROUTES.forEach((r, k) => {
      const e = ease(at - r.from);
      const line = lines.current[k];
      if (line) line.geometry.instanceCount = Math.round(SEGMENTS * e);
      /* the head rides the tip of the line while it is being drawn */
      const head = heads.current[k];
      if (head) {
        head.visible = e > 0.015 && e < 0.985;
        if (head.visible) { head.position.copy(ARCS[k]![Math.round(SEGMENTS * e)]!); head.scale.setScalar(4.5 / R); }
      }
      /* the moment a line lands, a ring starts at that place */
      const before = drawn.current[k];
      if (before !== undefined && before < 1 && e >= 1) {
        pulse.current = { k, t: 0 };
        (dotMat.uniforms.uPulse!.value as THREE.Vector3).copy(PLACE_VEC[PLACES.findIndex((pl) => pl.id === r.b)]!);
      }
      drawn.current[k] = e;
    });
    if (pulse.current.t >= 0) {
      pulse.current.t += dt / 1.7;
      if (pulse.current.t >= 1) pulse.current.t = -1;
    }
    /* the ring slows as it widens */
    dotMat.uniforms.uPulseT!.value = pulse.current.t < 0 ? -1 : 1 - Math.pow(1 - pulse.current.t, 2.4);

    /* place names are DOM, so they stay sharp and take the page's type */
    g.updateMatrixWorld();
    const here = CHAPTERS[Math.round(at)]!.at;
    PLACES.forEach((pl, k) => {
      const el = pins.current?.[k];
      if (!el) return;
      tmp.copy(PLACE_VEC[k]!).applyQuaternion(g.quaternion);
      const arrives = ROUTES.find((r) => r.b === pl.id);
      const shown = tmp.z > 0.1 && (!arrives || at > arrives.from + 0.86);
      const x = w / 2 + tmp.x * R;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y0 + R - tmp.y * R).toFixed(1)}px, 0)`;
      /* a name never runs off the edge of the screen */
      const side = x < 80 ? 'right' : x > w - 80 ? 'left' : pl.side;
      if (el.dataset.side !== side) el.dataset.side = side;
      const show = shown ? 'true' : 'false', now = pl.id === here ? 'true' : 'false';
      if (el.dataset.show !== show) el.dataset.show = show;
      if (el.dataset.here !== now) el.dataset.here = now;
    });
  });

  return (
    <group ref={group}>
      <mesh material={sphereMat}><sphereGeometry args={[1, 96, 96]} /></mesh>
      <points geometry={dots} material={dotMat} />
      {ARCS.map((points, k) => (
        <Line key={k} ref={(l) => { lines.current[k] = l as unknown as { geometry: { instanceCount: number } } | null; }}
          points={points} color={palette.signal} lineWidth={2} />
      ))}
      {ARCS.map((_, k) => (
        <mesh key={k} ref={(m) => { heads.current[k] = m; }} geometry={headGeo} visible={false}>
          <meshBasicMaterial color={palette.signal} />
        </mesh>
      ))}
    </group>
  );
}

export function Earth({ progress, lite }: { progress: RefObject<number>; lite: boolean }) {
  const { t, xray } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const pins = useRef<(HTMLElement | null)[]>([]);
  const [palette, setPalette] = useState<Palette>(readPalette);
  const [seen, setSeen] = useState(true);

  /* X-Ray swaps the tokens; read them again one frame later */
  useEffect(() => {
    const id = requestAnimationFrame(() => setPalette(readPalette()));
    return () => cancelAnimationFrame(id);
  }, [xray]);

  /* nothing is drawn while the earth is off screen */
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="ab-earth" aria-hidden="true">
      <Canvas orthographic frameloop={seen ? 'always' : 'never'} dpr={[1, lite ? 1.5 : 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 6000], near: 1, far: 20000, zoom: 1 }}>
        <Globe progress={progress} pins={pins} palette={palette} />
      </Canvas>
      {PLACES.map((pl, k) => (
        <p key={pl.id} ref={(el) => { pins.current[k] = el; }} className="ab-pin" data-side={pl.side} data-show="false" data-here="false">
          <i /><span>{t(pl.name)}</span>
        </p>
      ))}
    </div>
  );
}
