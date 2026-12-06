import { useEffect, useRef } from 'react';

/* A fragment shader on a canvas, with no library in between. Used for the
   small live thumbnails, where a second Three.js scene would cost more than
   the picture is worth. Draws on demand: it only runs a frame loop while
   `running` is true and the canvas is on screen. */

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

export type Uniforms = Record<string, number>;

interface Props {
  frag: string;
  /** read every frame; keep it cheap */
  uniforms: () => Uniforms;
  running: boolean;
  className?: string;
  /** redraw once when this value changes, even when not running */
  tick?: number | string;
}

export function ShaderCanvas({ frag, uniforms, running, className, tick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useRef<() => void>(() => {});
  const read = useRef(uniforms);
  read.current = uniforms;

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { canvas.dataset.nogl = '1'; return; }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, `precision highp float;\n${frag}`));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const locs = new Map<string, WebGLUniformLocation | null>();
    const uni = (name: string) => {
      if (!locs.has(name)) locs.set(name, gl.getUniformLocation(prog, name));
      return locs.get(name)!;
    };
    const t0 = performance.now();

    draw.current = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uni('uRes'), w, h);
      gl.uniform1f(uni('uTime'), (performance.now() - t0) / 1000);
      const u = read.current();
      for (const k in u) gl.uniform1f(uni(k), u[k]!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw.current();
    const ro = new ResizeObserver(() => draw.current());
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      draw.current = () => {};
      /* the context is not released by hand: React re-runs effects on the same
         canvas in development, and a lost context cannot be asked for twice */
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, [frag]);

  useEffect(() => {
    if (!running) { draw.current(); return; }
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; });
    io.observe(ref.current!);
    const loop = () => { if (visible) draw.current(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [running]);

  useEffect(() => { draw.current(); }, [tick]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
