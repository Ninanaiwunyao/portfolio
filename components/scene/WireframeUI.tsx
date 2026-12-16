'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Color,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Vector2,
  Vector3,
} from 'three';
import {
  FRAME,
  UNITS_PER_WORLD,
  heroDefects,
  heroElements,
  toDesign,
  toWorldCenter,
  type ElementKind,
} from '@/lib/layouts';
import { createHaloMaterial, createScanBeamMaterial } from './ScanBeamMaterial';

/** Pointer state shared between the DOM listeners and the render loop. */
export interface ScannerInput {
  /** Pointer position in canvas NDC (-1..1). */
  ndc: Vector2;
  hasPointer: boolean;
  /** performance.now() of the last pointer move. */
  lastMove: number;
  /** A tap (touch) scans this point until `tapUntil`. */
  tapNdc: Vector2;
  tapUntil: number;
}

interface WireframeUIProps {
  input: React.RefObject<ScannerInput>;
  touch: boolean;
  ink: Color;
  signal: Color;
  labelRefs: React.RefObject<(HTMLDivElement | null)[]>;
  onFound: (index: number) => void;
  onReady: () => void;
}

const KIND_INDEX: Record<ElementKind, number> = { rect: 0, line: 1, cross: 2, circle: 3 };
const DEG = Math.PI / 180;
const BASE_ROT_X = -12 * DEG;
const BASE_ROT_Y = 18 * DEG;
const MAX_TILT = 4 * DEG;
const IDLE_MS = 2000;
const BEAM_RADIUS = 0.45;
/** Extra margin (design units) around a defect box that still counts as a hit. */
const HIT_PAD = 14;

/** Lissajous path the beam follows when nobody is steering it. */
function cruise(t: number, out: Vector2) {
  return out.set(1.95 * Math.sin(t * 0.31), 1.35 * Math.sin(t * 0.47 + 0.6));
}

export function WireframeUI({
  input,
  touch,
  ink,
  signal,
  labelRefs,
  onFound,
  onReady,
}: WireframeUIProps) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);

  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const halo = useRef<Mesh>(null);

  const elementCount = heroElements.length;
  const count = elementCount + heroDefects.length;

  const { geometry, material, uniforms, haloMaterial, alphaAttr } = useMemo(() => {
    const geo = new PlaneGeometry(1, 1);
    const sizes = new Float32Array(count * 2);
    const kinds = new Float32Array(count);
    const weights = new Float32Array(count);
    const alphas = new Float32Array(count);
    const signals = new Float32Array(count);

    heroElements.forEach((el, i) => {
      const c = toWorldCenter(el);
      sizes.set([c.w, c.h], i * 2);
      kinds[i] = KIND_INDEX[el.kind];
      weights[i] = el.weight ?? 1;
      alphas[i] = el.alpha ?? 1;
      signals[i] = 0;
    });
    heroDefects.forEach((d, j) => {
      const i = elementCount + j;
      const c = toWorldCenter(d);
      sizes.set([c.w, c.h], i * 2);
      kinds[i] = KIND_INDEX.rect;
      weights[i] = 1.5;
      alphas[i] = 0; // revealed when found
      signals[i] = 1;
    });

    const alphaAttribute = new InstancedBufferAttribute(alphas, 1);
    geo.setAttribute('aSize', new InstancedBufferAttribute(sizes, 2));
    geo.setAttribute('aKind', new InstancedBufferAttribute(kinds, 1));
    geo.setAttribute('aWeight', new InstancedBufferAttribute(weights, 1));
    geo.setAttribute('aAlpha', alphaAttribute);
    geo.setAttribute('aSignal', new InstancedBufferAttribute(signals, 1));

    const { material: mat, uniforms: u } = createScanBeamMaterial(ink, signal);
    u.uBeamRadius.value = BEAM_RADIUS;
    return {
      geometry: geo,
      material: mat,
      uniforms: u,
      haloMaterial: createHaloMaterial(signal),
      alphaAttr: alphaAttribute,
    };
  }, [count, elementCount, ink, signal]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      haloMaterial.dispose();
    },
    [geometry, material, haloMaterial],
  );

  // Place each instance: translate to the element centre, scale the unit quad to its size.
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const matrix = new Matrix4();
    const all = [...heroElements, ...heroDefects];
    all.forEach((el, i) => {
      const c = toWorldCenter(el);
      matrix.makeScale(c.w, c.h, 1).setPosition(c.x, c.y, 0);
      m.setMatrixAt(i, matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [geometry]);

  // Fit the page into the canvas whatever its aspect ratio.
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const visW = (FRAME.width / UNITS_PER_WORLD) * 1.18;
    const visH = (FRAME.height / UNITS_PER_WORLD) * 1.3;
    const t = Math.tan((camera.fov * DEG) / 2);
    camera.position.set(0, 0, Math.max(visH / 2 / t, visW / 2 / (t * aspect)));
    camera.updateProjectionMatrix();
  }, [camera, size]);

  // Scratch objects reused every frame (no allocation in the render loop).
  const scratch = useMemo(
    () => ({
      beam: new Vector2(0, 0),
      target: new Vector2(),
      raycaster: new Raycaster(),
      plane: new Plane(),
      normal: new Vector3(),
      point: new Vector3(),
      q: new Quaternion(),
      v: new Vector3(),
      tilt: new Vector2(),
      tiltTarget: new Vector2(),
      found: heroDefects.map(() => false),
      foundAlpha: heroDefects.map(() => 0),
      readyFrames: 0,
    }),
    [],
  );

  /** Project a canvas NDC point onto the wireframe plane, in the group's local space. */
  function pointerToLocal(ndc: Vector2, out: Vector2): boolean {
    const g = group.current;
    if (!g) return false;
    const { raycaster, plane, normal, point, q, v } = scratch;
    raycaster.setFromCamera(ndc, camera);
    normal.set(0, 0, 1).applyQuaternion(g.getWorldQuaternion(q));
    plane.setFromNormalAndCoplanarPoint(normal, g.getWorldPosition(v));
    if (!raycaster.ray.intersectPlane(plane, point)) return false;
    g.worldToLocal(point);
    out.set(point.x, point.y);
    return true;
  }

  useFrame((state, delta) => {
    const g = group.current;
    const m = mesh.current;
    const inp = input.current;
    if (!g || !m || !inp) return;
    const dt = Math.min(delta, 1 / 20);
    const t = state.clock.elapsedTime;
    const now = performance.now();
    const s = scratch;

    // Float and parallax tilt (±4° following the pointer).
    const steering = !touch && inp.hasPointer;
    if (steering) s.tiltTarget.copy(inp.ndc).clampScalar(-1, 1);
    else s.tiltTarget.set(0, 0);
    s.tilt.lerp(s.tiltTarget, 1 - Math.exp(-dt * 3));
    g.rotation.x = BASE_ROT_X - s.tilt.y * MAX_TILT;
    g.rotation.y = BASE_ROT_Y + s.tilt.x * MAX_TILT;
    g.rotation.z = Math.sin(t * 0.3) * 0.006;
    g.position.y = Math.sin(t * 0.6) * 0.045;
    g.updateMatrixWorld();

    // Beam target: tap > pointer > cruise after 2 s idle.
    const tapping = now < inp.tapUntil;
    const idle = touch || !inp.hasPointer || now - inp.lastMove > IDLE_MS;
    let follow = 10;
    if (tapping && pointerToLocal(inp.tapNdc, s.target)) {
      follow = 9;
    } else if (!idle && pointerToLocal(inp.ndc, s.target)) {
      follow = 14;
    } else {
      cruise(t, s.target);
      follow = 2.2;
    }
    s.target.x = MathUtils.clamp(s.target.x, -2.6, 2.6);
    s.target.y = MathUtils.clamp(s.target.y, -2.0, 2.0);
    s.beam.lerp(s.target, 1 - Math.exp(-dt * follow));

    uniforms.uBeam.value.copy(s.beam);
    uniforms.uDpr.value = state.viewport.dpr;
    if (halo.current) {
      halo.current.position.set(s.beam.x, s.beam.y, -0.001);
    }

    // Defect detection: the beam centre must be inside a defect box (plus padding).
    const d = toDesign(s.beam.x, s.beam.y);
    heroDefects.forEach((def, i) => {
      if (s.found[i]) return;
      if (
        d.x > def.x - HIT_PAD &&
        d.x < def.x + def.w + HIT_PAD &&
        d.y > def.y - HIT_PAD &&
        d.y < def.y + def.h + HIT_PAD
      ) {
        s.found[i] = true;
        onFound(i);
      }
    });

    // Animate found boxes in, and keep their DOM labels pinned to the box corner.
    let alphaChanged = false;
    const labels = labelRefs.current;
    heroDefects.forEach((def, i) => {
      const targetAlpha = s.found[i] ? 1 : 0;
      const a = s.foundAlpha[i] ?? 0;
      if (Math.abs(a - targetAlpha) > 0.001) {
        const next = MathUtils.lerp(a, targetAlpha, 1 - Math.exp(-dt * 6));
        s.foundAlpha[i] = next;
        alphaChanged = true;
        // Flicker in like a detection box being drawn.
        alphaAttr.setX(elementCount + i, next * (0.75 + 0.25 * Math.sin(t * 60)));
      } else if (alphaAttr.getX(elementCount + i) !== targetAlpha) {
        alphaAttr.setX(elementCount + i, targetAlpha);
        alphaChanged = true;
      }

      const el = labels?.[i];
      if (el && s.found[i]) {
        const c = toWorldCenter(def);
        s.point.set(
          def.labelRight ? c.x + c.w / 2 : c.x - c.w / 2,
          def.labelBelow ? c.y - c.h / 2 : c.y + c.h / 2,
          0,
        );
        g.localToWorld(s.point).project(camera);
        const x = ((s.point.x + 1) / 2) * size.width;
        const y = ((1 - s.point.y) / 2) * size.height;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    });
    if (alphaChanged) alphaAttr.needsUpdate = true;

    // Tell the page the first frames are on screen, so the poster can fade out.
    if (s.readyFrames < 2) {
      s.readyFrames += 1;
      if (s.readyFrames === 2) onReady();
    }
  });

  return (
    <group ref={group} rotation={[BASE_ROT_X, BASE_ROT_Y, 0]}>
      <mesh ref={halo} material={haloMaterial} renderOrder={0} scale={BEAM_RADIUS * 2.2}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <instancedMesh
        ref={mesh}
        args={[geometry, material, count]}
        frustumCulled={false}
        renderOrder={1}
      />
    </group>
  );
}
