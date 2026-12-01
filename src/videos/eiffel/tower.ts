// The Eiffel Tower, built from struts. Stylised, not surveyed: the silhouette (splayed legs, two
// platforms, tapering mast) is what has to read. Warm iron-brown so it sits in the toon palette
// (the real tower is puddle-iron brown, not navy iron like the bridge).
import * as THREE from "three";
import { lam } from "./build";

const UP = new THREE.Vector3(0, 1, 0);

const strut = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(d.length(), 0.01);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, len, 6), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.clone().normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

const beam = (w: number, h: number, d: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

const at = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); return m; };

/**
 * @param base ground point (y is ignored; the tower stands on it)
 * @param H    total height
 * @param face the four arch faces get a lattice so it reads as the Eiffel Tower, not a pylon
 */
export const buildEiffelTower = (parent: THREE.Object3D, base: THREE.Vector3, H: number, face = true) => {
  const g = new THREE.Group();
  g.position.set(base.x, base.y, base.z);
  const iron = lam("towerIron", () => ({ color: "#6d5a48" }));
  const dark = lam("towerIronDark", () => ({ color: "#4f4136" }));

  const B = H * 0.13;            // half-spread at the feet
  const P1 = H * 0.26, s1 = H * 0.045;   // first platform
  const P2 = H * 0.55, s2 = H * 0.024;   // second platform
  const s3 = H * 0.010, P3 = H * 0.82;   // mast start
  const C = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const corner = (sx: number, sz: number, half: number, y: number) => V3(sx * half, y, sz * half);

  // ---- legs: feet -> platform 1 -> platform 2 -> mast -> tip
  for (const [sx, sz] of C) {
    const foot = corner(sx, sz, B, 0);
    const a1 = corner(sx, sz, s1, P1);
    const a2 = corner(sx, sz, s2, P2);
    const a3 = corner(sx, sz, s3, P3);
    const tip = V3(sx * s3 * 0.2, H, sz * s3 * 0.2);
    g.add(strut(foot, a1, H * 0.011, iron));
    g.add(strut(a1, a2, H * 0.008, iron));
    g.add(strut(a2, a3, H * 0.005, iron));
    g.add(strut(a3, tip, H * 0.003, iron));
  }

  // ---- platforms (two decks) + a small top cabin
  for (const [y, half, t] of [[P1, s1 + H * 0.017, 0.9], [P2, s2 + H * 0.011, 0.7]] as const) {
    g.add(at(beam(half * 2, t, half * 2), 0, y, 0));
    g.add(at(beam(half * 2.35, t * 0.45, half * 2.35), 0, y - t * 0.9, 0));
  }
  g.add(at(beam(s3 * 5, H * 0.02, s3 * 5), 0, P3, 0));
  g.add(at(beam(s3 * 3, H * 0.012, s3 * 3), 0, H * 0.94, 0));

  // ---- the base arches: a shallow arc of struts on each face, between neighbouring feet
  if (face) {
    for (let f = 0; f < 4; f++) {
      const [sx, sz] = C[f], [nx, nz] = C[(f + 1) % 4];
      const p0 = corner(sx, sz, B, 0), p1 = corner(nx, nz, B, 0);
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      const arcY = H * 0.11, sag = H * 0.055;
      const ctrl = V3(mid.x * 0.55, arcY, mid.z * 0.55);
      const seg = 6;
      for (let i = 0; i < seg; i++) {
        const t0 = i / seg, t1 = (i + 1) / seg;
        const b0 = new THREE.Vector3().lerpVectors(p0, ctrl, t0).lerp(new THREE.Vector3().lerpVectors(ctrl, p1, t0), t0);
        const b1 = new THREE.Vector3().lerpVectors(p0, ctrl, t1).lerp(new THREE.Vector3().lerpVectors(ctrl, p1, t1), t1);
        g.add(strut(V3(b0.x, b0.y * (1 - sag / arcY) * 0 + b0.y + sag * Math.sin(Math.PI * t0), b0.z),
                    V3(b1.x, b1.y + sag * Math.sin(Math.PI * t1), b1.z), H * 0.007, dark));
      }
      // lattice cross-braces up the leg face
      for (let k = 0; k < 4; k++) {
        const y0 = H * (0.14 + k * 0.10), y1 = y0 + H * 0.10;
        const spread0 = B + (s1 - B) * (y0 / P1), spread1 = B + (s1 - B) * (Math.min(y1, P1) / P1);
        const q0 = new THREE.Vector3().addVectors(corner(sx, sz, Math.max(spread0, s1), Math.min(y0, P1)), corner(nx, nz, Math.max(spread0, s1), Math.min(y0, P1))).multiplyScalar(0.5);
        const q1 = new THREE.Vector3().addVectors(corner(sx, sz, Math.max(spread1, s1), Math.min(y1, P1)), corner(nx, nz, Math.max(spread1, s1), Math.min(y1, P1))).multiplyScalar(0.5);
        g.add(strut(V3(q0.x, q0.y, q0.z), V3(q1.x, q1.y, q1.z), H * 0.004, dark));
      }
    }
  }
  parent.add(g);
  return g;
};
