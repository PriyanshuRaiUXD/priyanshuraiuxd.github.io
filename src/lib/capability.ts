/* Decides how much GPU the hero is allowed to use.

     full    desktop-class: instanced scene, post-processing, DPR up to 1.75
     lite    phones and weak laptops: same scene, fewer nodes, no post, DPR ≤ 1.25
     static  reduced motion, data saver or no WebGL2: an SVG schematic, zero GPU

   ?gl=full|lite|static overrides the detection, for testing. */

export type GpuTier = 'full' | 'lite' | 'static';

interface NavExtras {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export function detectTier(): GpuTier {
  const forced = new URLSearchParams(location.search).get('gl');
  if (forced === 'full' || forced === 'lite' || forced === 'static') return forced;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'static';
  const nav = navigator as Navigator & NavExtras;
  if (nav.connection?.saveData) return 'static';

  let gl: WebGL2RenderingContext | null = null;
  try { gl = document.createElement('canvas').getContext('webgl2'); } catch { gl = null; }
  if (!gl) return 'static';
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  /* software rasterisers can draw it, but not at a frame rate worth showing */
  if (/swiftshader|llvmpipe|software/i.test(renderer)) return 'lite';

  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
  if (coarse || weak || window.innerWidth < 720) return 'lite';
  return 'full';
}
