/* The ENT record as a model: 320 frequency steps per ear, one mobility
   value per step. The shader and the chart both read this file, which is
   the point of the project: one state, several projections.

   The curve is synthetic. It has the shape such a sweep has (a resonance
   peak and a smaller second one), not anybody's measurement. */

export const STEPS = 320;
export type Ear = 'L' | 'R';

const PEAK: Record<Ear, { f0: number; w: number; a: number; f1: number; b: number }> = {
  L: { f0: 0.42, w: 0.15, a: 0.86, f1: 0.78, b: 0.22 },
  R: { f0: 0.34, w: 0.11, a: 0.58, f1: 0.7, b: 0.3 },
};

/** mobility 0..1 at a normalised frequency 0..1 */
export function mobility(f: number, ear: Ear): number {
  const k = PEAK[ear];
  return 0.1 + k.a * Math.exp(-(((f - k.f0) / k.w) ** 2)) + k.b * Math.exp(-(((f - k.f1) / 0.06) ** 2));
}

export const norm = (index: number) => (index - 1) / (STEPS - 1);

/** SVG path of the whole sweep in a w×h box */
export function curvePath(ear: Ear, w: number, h: number, pad = 0): string {
  let d = '';
  for (let i = 0; i <= 96; i++) {
    const f = i / 96;
    const x = pad + f * (w - pad * 2);
    const y = h - pad - mobility(f, ear) * (h - pad * 2);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/* Cross-section of a middle ear, drawn per pixel: speckle, an eardrum whose
   deflection follows the mobility at the current frequency, and the dark
   cavity behind it. Uniforms: uF 0..1, uM mobility 0..1, uSide 0|1, uX 0|1. */
export const OCT_FRAG = /* glsl */ `
  uniform vec2 uRes;
  uniform float uTime;
  uniform float uF;
  uniform float uM;
  uniform float uSide;
  uniform float uX;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    uv.y = 1.0 - uv.y;
    float x = mix(uv.x, 1.0 - uv.x, uSide);
    float arch = sin(3.14159 * x);

    /* the eardrum: rest line, and where it is at this frequency */
    float rest = 0.34 + 0.07 * (x - 0.5) * (x - 0.5) * 4.0;
    float drum = rest + uM * 0.17 * arch * (0.9 + 0.1 * sin(uTime * 9.0));
    float d = uv.y - drum;

    /* speckle changes with the frequency step: every image is its own image */
    float sp = hash(floor(gl_FragCoord.xy / 1.5) + floor(uF * 319.0) * 7.31);
    float tissue = noise(vec2(x * 7.0, uv.y * 9.0) + 3.0);

    float band = exp(-d * d * 2600.0);                     /* the membrane itself */
    float under = smoothstep(0.0, 0.03, d) * exp(-d * 5.0); /* scatter just behind it */
    float bone = smoothstep(0.62, 0.9, uv.y + tissue * 0.2) * 0.5;
    float ossicle = exp(-pow(distance(vec2(x, uv.y), vec2(0.56, drum + 0.13)) * 9.0, 2.0)) * 0.7;

    float v = band * 1.25 + under * 0.34 * (0.5 + sp) + bone * (0.4 + sp * 0.6) + ossicle * (0.5 + sp * 0.5);
    v += sp * 0.05 * smoothstep(-0.2, 0.0, d);
    v *= smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.94, uv.y);

    vec3 col = vec3(v) * vec3(0.93, 0.96, 1.0);
    /* rest position, dashed: the reference the deflection is read against */
    float dash = step(0.5, fract(x * 28.0)) * exp(-pow((uv.y - rest) * uRes.y / 1.2, 2.0));
    col += vec3(1.0, 0.8, 0.0) * dash * 0.55;
    /* X-Ray: the picture becomes its own contour */
    col = mix(col, vec3(0.36, 0.82, 1.0) * (band * 1.2 + dash * 0.6 + bone * 0.25), uX);
    gl_FragColor = vec4(col + vec3(0.02, 0.02, 0.026), 1.0);
  }
`;
