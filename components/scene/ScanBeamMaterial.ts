import { Color, ShaderMaterial, Vector2 } from 'three';

/**
 * One material draws every wireframe element as an instanced quad.
 *
 * The fragment shader turns each quad into crisp, anti-aliased strokes of a fixed
 * screen width (using fwidth), so a single draw call renders rectangles, lines,
 * image placeholders and circles. Pixels inside the scan beam shift from ink to the
 * signal colour and thicken slightly, which reads as a glow on paper.
 *
 * Per-instance attributes:
 *   aSize   – quad size in world units
 *   aKind   – 0 rect, 1 line, 2 cross, 3 circle
 *   aWeight – stroke width in CSS pixels
 *   aAlpha  – opacity (defect boxes animate this from 0 to 1 when found)
 *   aSignal – 1 for defect boxes, always drawn in the signal colour
 */

const vertexShader = /* glsl */ `
  attribute vec2 aSize;
  attribute float aKind;
  attribute float aWeight;
  attribute float aAlpha;
  attribute float aSignal;

  varying vec2 vUv;
  varying vec2 vSize;
  varying vec2 vLocal;
  varying float vKind;
  varying float vWeight;
  varying float vAlpha;
  varying float vSignal;

  void main() {
    vUv = uv;
    vSize = aSize;
    vKind = aKind;
    vWeight = aWeight;
    vAlpha = aAlpha;
    vSignal = aSignal;
    vec4 local = instanceMatrix * vec4(position, 1.0);
    vLocal = local.xy;
    gl_Position = projectionMatrix * modelViewMatrix * local;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uSignal;
  uniform vec2 uBeam;
  uniform float uBeamRadius;
  uniform float uBeamOn;
  uniform float uDpr;

  varying vec2 vUv;
  varying vec2 vSize;
  varying vec2 vLocal;
  varying float vKind;
  varying float vWeight;
  varying float vAlpha;
  varying float vSignal;

  // Coverage of a stroke of width w (device px) at distance d (world units),
  // where unitsPerPx converts world units to device pixels.
  float stroke(float d, float unitsPerPx, float w) {
    float px = d / max(unitsPerPx, 1e-6);
    return 1.0 - smoothstep(w * 0.5 - 0.5, w * 0.5 + 0.5, px);
  }

  void main() {
    vec2 p = vUv * vSize;
    vec2 fw = fwidth(p);
    float fwAvg = length(fw) * 0.7071;

    float dist = length(vLocal - uBeam);
    float lit = (1.0 - smoothstep(uBeamRadius * 0.55, uBeamRadius, dist)) * uBeamOn;

    float w = vWeight * uDpr * (1.0 + lit * 0.7);

    float rectMask = max(
      stroke(min(p.x, vSize.x - p.x), fw.x, w),
      stroke(min(p.y, vSize.y - p.y), fw.y, w)
    );

    float mask = 0.0;
    if (vKind < 0.5) {
      mask = rectMask;
    } else if (vKind < 1.5) {
      mask = stroke(abs(p.y - vSize.y * 0.5), fw.y, w);
    } else if (vKind < 2.5) {
      float len = length(vSize);
      float d1 = abs(p.x * vSize.y - p.y * vSize.x) / len;
      float d2 = abs((vSize.x - p.x) * vSize.y - p.y * vSize.x) / len;
      float diag = max(stroke(d1, fwAvg, w), stroke(d2, fwAvg, w)) * 0.5;
      mask = max(rectMask, diag);
    } else {
      vec2 c = p - vSize * 0.5;
      float r = min(vSize.x, vSize.y) * 0.5 * 0.85;
      mask = stroke(abs(length(c) - r), fwAvg, w);
    }

    vec3 color = mix(uInk, uSignal, max(lit, vSignal));
    // Faint (low-contrast) strokes regain some opacity while scanned, so the beam "reveals" them.
    float alpha = mask * mix(vAlpha, max(vAlpha, 0.6), lit * (1.0 - vSignal));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

export interface ScanBeamUniforms {
  uInk: { value: Color };
  uSignal: { value: Color };
  uBeam: { value: Vector2 };
  uBeamRadius: { value: number };
  uBeamOn: { value: number };
  uDpr: { value: number };
}

export function createScanBeamMaterial(ink: Color, signal: Color) {
  const uniforms: ScanBeamUniforms = {
    uInk: { value: ink },
    uSignal: { value: signal },
    uBeam: { value: new Vector2(0, 0) },
    uBeamRadius: { value: 0.45 },
    uBeamOn: { value: 1 },
    uDpr: { value: 1 },
  };
  const material = new ShaderMaterial({
    uniforms: uniforms as unknown as ShaderMaterial['uniforms'],
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  return { material, uniforms };
}

/** Soft radial halo that sits under the beam. */
export function createHaloMaterial(signal: Color) {
  return new ShaderMaterial({
    uniforms: { uSignal: { value: signal } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSignal;
      varying vec2 vUv;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float glow = pow(1.0 - smoothstep(0.0, 1.0, r), 1.6) * 0.16;
        float fwr = fwidth(r);
        float ring = (1.0 - smoothstep(0.0, fwr * 1.5, abs(r - 0.96))) * 0.35;
        float a = glow + ring;
        if (a < 0.005) discard;
        gl_FragColor = vec4(uSignal, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
}
