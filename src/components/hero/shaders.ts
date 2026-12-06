/* GLSL for the HCI telemetry sculpture. Three programs:

     NODE      instanced anodized-metal solids. A procedural studio
               environment stands in for an HDR map, so there is no texture
               download and the look is the same on every machine.
     MEMBRANE  the interface tier: a glass disc that ripples with pointer
               speed and carries a polar measuring grid.
     EDGE      hairline connections with signal pulses travelling down
               (requests) and up (responses).

   All three share uSpread, which is how the scroll takes the tiers apart:
   every vertex knows its tier and offsets itself, so the edges stretch
   with the nodes instead of detaching from them. */

const COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  uniform float uVel;
  uniform float uXray;
  uniform vec3 uPointer;
  uniform vec3 uSignal;
  uniform vec3 uXrayCol;
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
`;

export const NODE_VERT = /* glsl */ `
  ${COMMON}
  attribute float aTier;
  attribute float aSeed;
  attribute float aAccent;
  varying vec3 vN;
  varying vec3 vW;
  varying float vSeed;
  varying float vTier;
  varying float vProx;
  varying float vAccent;
  varying vec3 vLocal;

  void main() {
    vec3 centre = instanceMatrix[3].xyz;
    /* the pointer excites a column through all three tiers */
    float prox = smoothstep(1.5, 0.0, distance(centre.xz, uPointer.xz));
    float breathe = 0.05 * sin(uTime * 1.3 + aSeed * 40.0) * (0.4 + uVel * 2.0);
    float s = 1.0 + prox * 0.4 + breathe;

    vec4 lp = instanceMatrix * vec4(position, 1.0);
    lp.xyz = centre + (lp.xyz - centre) * s;
    lp.y += aTier * uSpread + prox * 0.16 * sign(aTier + 0.001);

    vec4 wp = modelMatrix * lp;
    vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vW = wp.xyz;
    vSeed = aSeed;
    vTier = aTier;
    vProx = prox;
    vAccent = aAccent;
    vLocal = position;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const NODE_FRAG = /* glsl */ `
  ${COMMON}
  varying vec3 vN;
  varying vec3 vW;
  varying float vSeed;
  varying float vTier;
  varying float vProx;
  varying float vAccent;
  varying vec3 vLocal;

  /* a studio, drawn: one overhead softbox, one narrow key strip, a cool rim */
  vec3 studio(vec3 r) {
    float top = smoothstep(0.15, 0.95, r.y);
    float strip = smoothstep(0.05, 0.0, abs(r.x * 0.72 + r.z * 0.69 - 0.22)) * smoothstep(-0.25, 0.5, r.y);
    float rim = pow(1.0 - abs(r.y), 6.0);
    return vec3(0.025)
      + vec3(0.86, 0.90, 1.0) * top * 0.6
      + vec3(1.0, 0.98, 0.94) * strip * 1.5
      + vec3(0.45, 0.6, 0.9) * rim * 0.3;
  }

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vW);
    /* brushed grain: thin horizontal bands that perturb the reflection */
    float grain = hash(floor(vLocal.y * 140.0) + vSeed * 91.0);
    vec3 R = reflect(-V, normalize(N + vec3(0.0, (grain - 0.5) * 0.16, 0.0)));
    float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);

    /* tier tint: titanium above, graphite at the interface, dark anodised below */
    vec3 base = vTier > 0.5 ? vec3(0.78, 0.80, 0.82)
              : vTier < -0.5 ? vec3(0.30, 0.31, 0.34)
              : vec3(0.52, 0.53, 0.56);
    /* the lattice stays dark: its accents are a tint, not a block of colour */
    float accent = vAccent * (vTier < -0.5 ? 0.22 : 1.0);
    base = mix(base, uSignal * 0.9, accent * 0.85);

    vec3 col = base * studio(R) * (0.82 + 0.3 * grain) + fres * vec3(0.5, 0.56, 0.64) * 0.35;

    /* signal: accent nodes fire on their own clock, everything fires near the pointer */
    float beat = sin(uTime * (0.9 + uVel * 2.4) + vSeed * 18.85) * 0.5 + 0.5;
    float pulse = smoothstep(0.9, 1.0, beat);
    col += uSignal * (pulse * accent * 1.5 + vProx * 0.55 + pulse * vProx * 0.8);

    col = mix(col, uXrayCol * (0.55 + fres * 0.9 + vProx), uXray);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const MEMBRANE_VERT = /* glsl */ `
  ${COMMON}
  varying vec2 vP;
  varying vec3 vN;
  varying vec3 vW;
  varying float vH;

  float height(vec2 p) {
    float r = length(p);
    float idle = sin(r * 5.0 - uTime * 1.1) * 0.02;
    float d = distance(p, vec2(uPointer.x, -uPointer.z));
    float touch = sin(d * 9.0 - uTime * 5.0) * exp(-d * 1.4) * (0.05 + uVel * 0.32);
    return (idle + touch) * smoothstep(2.25, 1.2, r);
  }

  void main() {
    vec2 p = position.xy;
    float h = height(p);
    float e = 0.04;
    vec3 n = normalize(vec3(height(p - vec2(e, 0.0)) - height(p + vec2(e, 0.0)),
                            height(p - vec2(0.0, e)) - height(p + vec2(0.0, e)), 2.0 * e));
    vec4 wp = modelMatrix * vec4(position.xy, h, 1.0);
    vP = p;
    vH = h;
    vN = normalize(mat3(modelMatrix) * n);
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const MEMBRANE_FRAG = /* glsl */ `
  ${COMMON}
  varying vec2 vP;
  varying vec3 vN;
  varying vec3 vW;
  varying float vH;

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vW);
    float ndv = abs(dot(N, V));
    float fres = pow(1.0 - ndv, 3.0);
    float r = length(vP);
    float a = atan(vP.y, vP.x);

    /* measuring grid: concentric rings every 0.4 units, 24 spokes */
    float rings = smoothstep(0.035, 0.0, abs(fract(r / 0.4) - 0.5) - 0.47);
    float spokes = smoothstep(0.012, 0.0, abs(fract(a / 6.2831853 * 24.0) - 0.5) - 0.488) * step(0.4, r);
    float grid = max(rings, spokes);

    /* thin-film tint, so the glass is not grey */
    vec3 film = 0.5 + 0.5 * cos(6.2831853 * (fres * 1.2 + vec3(0.0, 0.33, 0.67)));
    vec3 col = mix(vec3(0.55, 0.62, 0.72), film, 0.35) * (0.10 + fres * 0.9);
    col += vec3(0.85, 0.9, 1.0) * grid * (0.10 + uXray * 0.5);
    col += uSignal * smoothstep(0.012, 0.05, abs(vH)) * 0.9;

    float rimLine = smoothstep(0.03, 0.0, abs(r - 2.2));
    col += vec3(1.0) * rimLine * 0.5;
    col = mix(col, uXrayCol * (grid + rimLine + fres * 0.5), uXray);

    float alpha = (0.07 + fres * 0.55 + grid * 0.22 + rimLine * 0.6) * smoothstep(2.26, 2.2, r);
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const EDGE_VERT = /* glsl */ `
  ${COMMON}
  attribute float aTier;
  attribute float aT;
  attribute float aPhase;
  varying float vT;
  varying float vPhase;
  varying float vProx;

  void main() {
    vec3 p = position;
    p.y += aTier * uSpread;
    vT = aT;
    vPhase = aPhase;
    vProx = smoothstep(1.6, 0.0, distance(p.xz, uPointer.xz));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const EDGE_FRAG = /* glsl */ `
  ${COMMON}
  varying float vT;
  varying float vPhase;
  varying float vProx;

  void main() {
    float speed = 0.22 + uVel * 1.4;
    /* odd phases travel up, even phases travel down */
    float dir = step(0.5, fract(vPhase * 7.0)) * 2.0 - 1.0;
    float head = fract(vT * dir - uTime * speed + vPhase);
    float pulse = smoothstep(0.86, 1.0, head);
    vec3 col = mix(vec3(0.62, 0.66, 0.72), uSignal, pulse);
    float alpha = 0.10 + pulse * 0.9 + vProx * 0.35;
    col = mix(col, uXrayCol, uXray);
    alpha = mix(alpha, 0.35 + pulse * 0.65, uXray);
    gl_FragColor = vec4(col * (1.0 + pulse * 1.6), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
