import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import type { ChromaticAberrationEffect } from 'postprocessing';
import * as THREE from 'three';
import { EDGE_FRAG, EDGE_VERT, MEMBRANE_FRAG, MEMBRANE_VERT, NODE_FRAG, NODE_VERT } from './shaders';
import { input, reportTelemetry } from '../../state/telemetry';

/* ═══ THE HCI TELEMETRY SCULPTURE ═══════════════════════════════════════════
   Three tiers, top to bottom:

     HUMAN      a loose dome of spheres: perception and intent, unordered
     INTERFACE  a glass membrane in a ring of twelve controls
     SYSTEM     a strict lattice of blocks over a data layer

   Edges carry pulses between them. Pointer speed excites the structure,
   dragging orbits it, scrolling takes the tiers apart. Everything is
   generated; there is no model file and no texture. */

export const TIER_GAP = 1.5;

interface SceneProps { lite: boolean; xray: boolean; post: boolean }

/* small deterministic PRNG so the sculpture is the same on every visit */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Node { p: THREE.Vector3; tier: number; scale: THREE.Vector3; seed: number; accent: number; shape: 'sphere' | 'box' }

function buildGraph(lite: boolean) {
  const rand = rng(20261206);
  const nodes: Node[] = [];
  const edges: [number, number][] = [];

  /* HUMAN: fibonacci disc lifted into a shallow dome */
  const nHuman = lite ? 18 : 30;
  const human: number[] = [];
  for (let i = 0; i < nHuman; i++) {
    const r = 1.95 * Math.sqrt((i + 0.6) / nHuman);
    const a = i * 2.39996323;
    const s = 0.085 + rand() * 0.075;
    human.push(nodes.length);
    nodes.push({
      p: new THREE.Vector3(Math.cos(a) * r, 0.42 * (1 - (r * r) / 3.8) + (rand() - 0.5) * 0.12, Math.sin(a) * r),
      tier: 1, scale: new THREE.Vector3(s, s, s), seed: rand(), accent: rand() > 0.82 ? 1 : 0, shape: 'sphere',
    });
  }

  /* INTERFACE: twelve controls on the membrane's rim */
  const ring: number[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ring.push(nodes.length);
    nodes.push({
      p: new THREE.Vector3(Math.cos(a) * 2.42, 0, Math.sin(a) * 2.42),
      tier: 0, scale: new THREE.Vector3(0.11, 0.2, 0.11), seed: rand(), accent: i % 4 === 0 ? 1 : 0, shape: 'box',
    });
  }

  /* SYSTEM: a lattice, strict where the human tier is loose */
  const g = lite ? 4 : 5;
  const step = 0.82;
  const sys: number[][] = [];
  for (let ix = 0; ix < g; ix++) {
    sys.push([]);
    for (let iz = 0; iz < g; iz++) {
      const h = 0.16 + rand() * 0.5;
      sys[ix]!.push(nodes.length);
      nodes.push({
        p: new THREE.Vector3((ix - (g - 1) / 2) * step, h / 2, (iz - (g - 1) / 2) * step),
        tier: -1, scale: new THREE.Vector3(0.52, h, 0.52), seed: rand(), accent: rand() > 0.86 ? 1 : 0, shape: 'box',
      });
    }
  }
  /* data layer: wide slabs under the lattice */
  const data: number[] = [];
  for (let ix = 0; ix < 3; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      data.push(nodes.length);
      nodes.push({
        p: new THREE.Vector3((ix - 1) * 1.36, -0.62, (iz - 1) * 1.36),
        tier: -1, scale: new THREE.Vector3(1.18, 0.07, 1.18), seed: rand(), accent: 0, shape: 'box',
      });
    }
  }

  const nearest = (from: number, pool: number[], k: number) =>
    [...pool].sort((a, b) => nodes[a]!.p.distanceToSquared(nodes[from]!.p) - nodes[b]!.p.distanceToSquared(nodes[from]!.p)).slice(0, k);
  const flat = (v: THREE.Vector3) => new THREE.Vector3(v.x, 0, v.z);
  const nearestFlat = (from: number, pool: number[], k: number) =>
    [...pool].sort((a, b) => flat(nodes[a]!.p).distanceToSquared(flat(nodes[from]!.p)) - flat(nodes[b]!.p).distanceToSquared(flat(nodes[from]!.p))).slice(0, k);

  human.forEach((h) => nearestFlat(h, ring, 1).forEach((r) => edges.push([h, r])));
  human.forEach((h, i) => { if (i % 3 === 0) nearest(h, human.filter((x) => x !== h), 1).forEach((o) => edges.push([h, o])); });
  const sysFlat = sys.flat();
  ring.forEach((r) => nearestFlat(r, sysFlat, 2).forEach((s) => edges.push([r, s])));
  for (let ix = 0; ix < g; ix++) for (let iz = 0; iz < g; iz++) {
    if (ix + 1 < g) edges.push([sys[ix]![iz]!, sys[ix + 1]![iz]!]);
    if (iz + 1 < g) edges.push([sys[ix]![iz]!, sys[ix]![iz + 1]!]);
  }
  data.forEach((d) => nearestFlat(d, sysFlat, 2).forEach((s) => edges.push([s, d])));

  return { nodes, edges };
}

function instanced(geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial, list: Node[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const tier = new Float32Array(list.length);
  const seed = new Float32Array(list.length);
  const accent = new Float32Array(list.length);
  list.forEach((n, i) => {
    m.compose(n.p, q, n.scale);
    mesh.setMatrixAt(i, m);
    tier[i] = n.tier; seed[i] = n.seed; accent[i] = n.accent;
  });
  geometry.setAttribute('aTier', new THREE.InstancedBufferAttribute(tier, 1));
  geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
  geometry.setAttribute('aAccent', new THREE.InstancedBufferAttribute(accent, 1));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

function Scene({ lite, xray, post }: SceneProps) {
  const { camera, gl, size } = useThree();
  const chroma = useRef<ChromaticAberrationEffect>(null);
  const orbit = useRef({ az: 0.6, el: 0.3, vaz: 0, dragging: false, lx: 0, ly: 0 });
  const frames = useRef({ acc: 0, n: 0 });

  const rig = useMemo(() => {
    const uniforms = {
      uTime: { value: 0 },
      uSpread: { value: TIER_GAP },
      uVel: { value: 0 },
      uXray: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 0, 99) },
      uSignal: { value: new THREE.Color('#ffcc00') },
      uXrayCol: { value: new THREE.Color('#5bd0ff') },
    };
    const nodeMat = new THREE.ShaderMaterial({ uniforms, vertexShader: NODE_VERT, fragmentShader: NODE_FRAG });
    const membraneMat = new THREE.ShaderMaterial({
      uniforms, vertexShader: MEMBRANE_VERT, fragmentShader: MEMBRANE_FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.ShaderMaterial({
      uniforms, vertexShader: EDGE_VERT, fragmentShader: EDGE_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });

    const { nodes, edges } = buildGraph(lite);
    const group = new THREE.Group();

    const spheres = instanced(new THREE.IcosahedronGeometry(1, lite ? 2 : 3), nodeMat, nodes.filter((n) => n.shape === 'sphere'));
    const boxes = instanced(new THREE.BoxGeometry(1, 1, 1), nodeMat, nodes.filter((n) => n.shape === 'box'));
    const frame = instanced(new THREE.TorusGeometry(2.24, 0.016, 8, lite ? 96 : 180).rotateX(Math.PI / 2), nodeMat,
      [{ p: new THREE.Vector3(), tier: 0, scale: new THREE.Vector3(1, 1, 1), seed: 0.37, accent: 0, shape: 'box' }]);

    const membrane = new THREE.Mesh(new THREE.RingGeometry(0.001, 2.26, lite ? 72 : 144, lite ? 18 : 36), membraneMat);
    membrane.rotation.x = -Math.PI / 2;
    membrane.renderOrder = 2;

    const pos = new Float32Array(edges.length * 6);
    const aTier = new Float32Array(edges.length * 2);
    const aT = new Float32Array(edges.length * 2);
    const aPhase = new Float32Array(edges.length * 2);
    const rand = rng(77);
    edges.forEach(([a, b], i) => {
      const A = nodes[a]!, B = nodes[b]!;
      pos.set([A.p.x, A.p.y, A.p.z, B.p.x, B.p.y, B.p.z], i * 6);
      aTier.set([A.tier, B.tier], i * 2);
      aT.set([0, 1], i * 2);
      const ph = rand();
      aPhase.set([ph, ph], i * 2);
    });
    const eg = new THREE.BufferGeometry();
    eg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    eg.setAttribute('aTier', new THREE.BufferAttribute(aTier, 1));
    eg.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
    eg.setAttribute('aPhase', new THREE.BufferAttribute(aPhase, 1));
    const lines = new THREE.LineSegments(eg, edgeMat);
    lines.frustumCulled = false;
    lines.renderOrder = 1;

    group.add(spheres, boxes, frame, lines, membrane);
    return { group, uniforms, nodeMat, dispose: () => { [spheres, boxes, frame, membrane, lines].forEach((o) => o.geometry.dispose()); nodeMat.dispose(); membraneMat.dispose(); edgeMat.dispose(); } };
  }, [lite]);

  useEffect(() => () => rig.dispose(), [rig]);
  useEffect(() => { rig.nodeMat.wireframe = xray; }, [rig, xray]);

  /* drag to orbit. Mouse and pen only: a finger on the canvas must scroll the page. */
  useEffect(() => {
    const el = gl.domElement;
    const o = orbit.current;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      o.dragging = true; o.lx = e.clientX; o.ly = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };
    const move = (e: PointerEvent) => {
      if (!o.dragging) return;
      const dx = e.clientX - o.lx, dy = e.clientY - o.ly;
      o.lx = e.clientX; o.ly = e.clientY;
      o.vaz = -dx * 0.006;
      o.az += o.vaz;
      o.el = THREE.MathUtils.clamp(o.el + dy * 0.004, -0.12, 0.95);
    };
    const up = (e: PointerEvent) => {
      o.dragging = false;
      el.style.cursor = 'grab';
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    el.style.cursor = 'grab';
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [gl]);

  useEffect(() => { gl.info.autoReset = false; }, [gl]);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const probe = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const o = orbit.current;
    const u = rig.uniforms;
    const p = input.scroll;
    const ease = p * p * (3 - 2 * p);

    /* telemetry: totals of the frame that just finished */
    frames.current.acc += delta; frames.current.n += 1;
    if (frames.current.acc >= 0.25) {
      reportTelemetry({
        fps: Math.round(frames.current.n / frames.current.acc),
        ms: (frames.current.acc / frames.current.n) * 1000,
        calls: gl.info.render.calls,
        tris: gl.info.render.triangles,
        dpr: gl.getPixelRatio(),
        az: ((THREE.MathUtils.radToDeg(o.az) % 360) + 360) % 360,
        el: THREE.MathUtils.radToDeg(o.el + ease * 0.34),
      }, performance.now(), true);
      frames.current.acc = 0; frames.current.n = 0;
    }
    gl.info.reset();

    /* input decays; the structure calms down when the hand stops */
    input.vel = Math.max(0, input.vel - dt * 0.9);
    u.uTime.value = state.clock.elapsedTime;
    u.uVel.value += (input.vel - u.uVel.value) * Math.min(1, dt * 6);
    u.uXray.value += ((xray ? 1 : 0) - u.uXray.value) * Math.min(1, dt * 7);
    u.uSpread.value = TIER_GAP * (1 + ease * 0.95);

    if (!o.dragging) {
      o.vaz *= Math.pow(0.04, dt);
      o.az += o.vaz + dt * 0.07;
    }

    /* camera on a sphere around the interface tier */
    const portrait = Math.max(1, 1.05 / (size.width / size.height));
    const radius = (12.6 - ease * 0.8) * portrait;
    const el = o.el + ease * 0.34 + input.y * 0.04;
    const az = o.az + input.x * 0.1;
    camera.position.set(Math.sin(az) * Math.cos(el) * radius, Math.sin(el) * radius + 0.1, Math.cos(az) * Math.cos(el) * radius);
    camera.lookAt(0, -0.55 + ease * 0.45, 0);

    /* pointer on the interface plane, for the column of excitement */
    ndc.set(input.x, input.y);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) u.uPointer.value.lerp(hit, Math.min(1, dt * 10));

    /* where each tier sits on screen, for the DOM labels */
    for (let i = 0; i < 3; i++) {
      probe.set(0, (1 - i) * u.uSpread.value, 0).project(camera);
      input.tierY[i] = (1 - probe.y) * 0.5;
    }

    if (chroma.current) {
      const c = 0.0004 + u.uVel.value * 0.0035;
      chroma.current.offset.set(c, c * 0.6);
    }
  });

  return (
    <>
      <primitive object={rig.group} />
      {post && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.62} luminanceSmoothing={0.2} />
          <ChromaticAberration ref={chroma} offset={new THREE.Vector2(0.0004, 0.0003)} radialModulation={false} modulationOffset={0} />
          <Noise opacity={0.022} />
          <Vignette eskil={false} offset={0.18} darkness={0.82} />
        </EffectComposer>
      )}
    </>
  );
}

export default function Sculpture({ lite, xray, active }: { lite: boolean; xray: boolean; active: boolean }) {
  const [dpr, setDpr] = useState(lite ? 1 : Math.min(window.devicePixelRatio, 1.75));
  const [post, setPost] = useState(!lite);

  useEffect(() => { reportTelemetry({ mode: lite ? 'lite' : 'webgl' }, performance.now(), true); }, [lite]);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: lite, alpha: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 3, 11] }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#09090b', 1);
        scene.background = new THREE.Color('#09090b');
      }}
    >
      {/* if the frame rate sags, give up resolution first and effects second */}
      <PerformanceMonitor
        onDecline={() => { setDpr((d) => Math.max(1, d - 0.25)); if (dpr <= 1.25) setPost(false); }}
        flipflops={3}
        onFallback={() => { setDpr(1); setPost(false); }}
      />
      <Scene lite={lite} xray={xray} post={post} />
    </Canvas>
  );
}
