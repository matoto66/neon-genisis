// NEON GENESIS — heavy sky traffic models (hover van, box truck, container hauler).
// Plain part lists so the same data can build game geometry and offline previews.
// Units are metres. Nose points +Z (the direction of travel). y = 0 is the hover line.
// Parts: ["box", w, h, d, x, y, z, color, paint?]   ["cyl", r, len, x, y, z, color, paint?]  (cyl runs along Z)
// "paint" parts take the per-instance tint; everything else keeps its own colour.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const GLASS = 0x1b2a38, DARK = 0x16191f, METAL = 0x3a404b, TRIM = 0x5a616e, PANEL = 0xb8bcc4;
const HAZ_Y = 0xd8a21a, HAZ_K = 0x1a1a1a;

// hover van — couriers and cabs. ~5.2 m long
const VAN = [
  ["box", 2.2, 0.9, 5.0, 0, 0, 0, PANEL, true],                 // lower body
  ["box", 2.1, 1.05, 3.9, 0, 0.97, -0.45, PANEL, true],         // upper body
  ["box", 2.0, 0.4, 1.0, 0, 0.62, 1.95, PANEL, true],           // hood step
  ["box", 1.86, 0.62, 0.08, 0, 1.05, 1.52, GLASS],              // windscreen
  ["box", 2.14, 0.36, 1.15, 0, 1.18, 0.85, GLASS],              // side windows (front)
  ["box", 2.14, 0.3, 1.6, 0, 1.2, -1.1, GLASS],                 // side windows (rear)
  ["box", 2.24, 0.86, 0.04, 0, 0.55, -0.35, DARK],              // sliding door seam
  ["box", 2.24, 0.06, 4.6, 0, 0.42, 0, TRIM],                   // body crease
  ["box", 1.96, 1.7, 0.05, 0, 0.55, -2.52, METAL],              // rear doors
  ["box", 0.05, 1.6, 0.07, 0, 0.55, -2.56, DARK],               // rear door split
  ["box", 2.24, 0.24, 0.22, 0, -0.3, 2.55, METAL],              // front bumper
  ["box", 1.4, 0.22, 0.05, 0, 0.1, 2.52, DARK],                 // grille
  ["box", 2.24, 0.2, 0.2, 0, -0.3, -2.55, METAL],               // rear bumper
  ["box", 0.08, 0.08, 3.0, -0.8, 1.56, -0.6, TRIM], ["box", 0.08, 0.08, 3.0, 0.8, 1.56, -0.6, TRIM],   // roof rails
  ["box", 1.7, 0.06, 0.08, 0, 1.56, 0.6, TRIM], ["box", 1.7, 0.06, 0.08, 0, 1.56, -1.8, TRIM],
  ["box", 0.9, 0.14, 0.32, 0, 1.57, 1.05, HAZ_Y],               // roof beacon housing (unlit)
  ["box", 2.0, 0.12, 4.5, 0, -0.5, 0, DARK],                    // underside plate
  ["cyl", 0.27, 1.9, -1.38, -0.22, 1.55, METAL], ["cyl", 0.27, 1.9, 1.38, -0.22, 1.55, METAL],       // thrust pods
  ["cyl", 0.27, 1.9, -1.38, -0.22, -1.6, METAL], ["cyl", 0.27, 1.9, 1.38, -0.22, -1.6, METAL],
  ["cyl", 0.19, 1.94, -1.38, -0.22, 1.55, DARK], ["cyl", 0.19, 1.94, 1.38, -0.22, 1.55, DARK],       // pod intakes
  ["cyl", 0.19, 1.94, -1.38, -0.22, -1.6, DARK], ["cyl", 0.19, 1.94, 1.38, -0.22, -1.6, DARK],
  ["box", 0.42, 0.1, 0.5, -1.2, -0.08, 1.55, TRIM], ["box", 0.42, 0.1, 0.5, 1.2, -0.08, 1.55, TRIM],  // pod pylons
  ["box", 0.42, 0.1, 0.5, -1.2, -0.08, -1.6, TRIM], ["box", 0.42, 0.1, 0.5, 1.2, -0.08, -1.6, TRIM],
  ["box", 0.08, 0.3, 0.2, -1.12, 1.05, 1.3, DARK], ["box", 0.08, 0.3, 0.2, 1.12, 1.05, 1.3, DARK]     // mirrors
];

// box truck — freight. ~8 m long
const TRUCK = [
  ["box", 2.5, 1.2, 2.2, 0, 0, 2.8, PANEL, true],               // cab lower
  ["box", 2.4, 1.0, 1.7, 0, 1.1, 2.55, PANEL, true],            // cab upper
  ["box", 2.22, 0.74, 0.08, 0, 1.15, 3.42, GLASS],              // windscreen
  ["box", 2.44, 0.45, 1.0, 0, 1.22, 2.7, GLASS],                // cab side windows
  ["box", 1.8, 0.5, 0.06, 0, 0.15, 3.92, DARK],                 // grille
  ["box", 1.8, 0.06, 0.08, 0, 0.3, 3.96, TRIM], ["box", 1.8, 0.06, 0.08, 0, 0.05, 3.96, TRIM],
  ["box", 2.6, 0.3, 0.26, 0, -0.45, 3.9, METAL],                // bumper
  ["box", 0.1, 0.4, 0.24, -1.32, 1.15, 3.2, DARK], ["box", 0.1, 0.4, 0.24, 1.32, 1.15, 3.2, DARK],   // mirrors
  ["box", 0.18, 1.5, 0.18, -1.0, 1.85, 1.6, METAL], ["box", 0.18, 1.5, 0.18, 1.0, 1.85, 1.6, METAL], // exhaust stacks
  ["box", 2.3, 0.5, 0.25, 0, 1.75, 1.62, DARK],                 // cab/box fairing
  ["box", 1.4, 0.5, 8.0, 0, -0.62, 0, DARK],                    // chassis spine
  ["box", 2.6, 2.6, 5.4, 0, 0.95, -1.05, 0xd2d5da],             // cargo box (white)
  ["box", 2.66, 2.62, 0.08, 0, 0.95, 1.55, TRIM], ["box", 2.66, 2.62, 0.08, 0, 0.95, 0.5, TRIM],    // ribs
  ["box", 2.66, 2.62, 0.08, 0, 0.95, -0.55, TRIM], ["box", 2.66, 2.62, 0.08, 0, 0.95, -1.6, TRIM],
  ["box", 2.66, 2.62, 0.08, 0, 0.95, -2.65, TRIM],
  ["box", 2.62, 0.5, 4.6, 0, 1.2, -1.05, PANEL, true],          // livery band (tinted)
  ["box", 2.5, 2.45, 0.06, 0, 0.95, -3.78, METAL],              // rear doors
  ["box", 0.06, 2.3, 0.1, -0.4, 0.95, -3.82, TRIM], ["box", 0.06, 2.3, 0.1, 0.4, 0.95, -3.82, TRIM], // latch bars
  ["box", 2.6, 0.14, 0.12, 0, -0.32, -3.82, HAZ_Y],             // rear hazard bar
  ["box", 0.5, 0.15, 0.13, -0.9, -0.32, -3.84, HAZ_K], ["box", 0.5, 0.15, 0.13, 0, -0.32, -3.84, HAZ_K], ["box", 0.5, 0.15, 0.13, 0.9, -0.32, -3.84, HAZ_K],
  ["cyl", 0.34, 2.3, -1.62, -0.42, 2.6, METAL], ["cyl", 0.34, 2.3, 1.62, -0.42, 2.6, METAL],         // thrusters
  ["cyl", 0.34, 2.3, -1.62, -0.42, -0.4, METAL], ["cyl", 0.34, 2.3, 1.62, -0.42, -0.4, METAL],
  ["cyl", 0.34, 2.3, -1.62, -0.42, -3.0, METAL], ["cyl", 0.34, 2.3, 1.62, -0.42, -3.0, METAL],
  ["cyl", 0.24, 2.34, -1.62, -0.42, 2.6, DARK], ["cyl", 0.24, 2.34, 1.62, -0.42, 2.6, DARK],
  ["cyl", 0.24, 2.34, -1.62, -0.42, -0.4, DARK], ["cyl", 0.24, 2.34, 1.62, -0.42, -0.4, DARK],
  ["cyl", 0.24, 2.34, -1.62, -0.42, -3.0, DARK], ["cyl", 0.24, 2.34, 1.62, -0.42, -3.0, DARK],
  ["box", 0.5, 0.14, 0.6, -1.25, -0.35, 2.6, TRIM], ["box", 0.5, 0.14, 0.6, 1.25, -0.35, 2.6, TRIM],
  ["box", 0.5, 0.14, 0.6, -1.25, -0.35, -0.4, TRIM], ["box", 0.5, 0.14, 0.6, 1.25, -0.35, -0.4, TRIM],
  ["box", 0.5, 0.14, 0.6, -1.25, -0.35, -3.0, TRIM], ["box", 0.5, 0.14, 0.6, 1.25, -0.35, -3.0, TRIM]
];

// container hauler — two shipping containers on a long spine. ~13 m long
const CONT_A = 0x8a3a2a, CONT_B = 0x2f5f86;
const HAULER = [
  ["box", 2.8, 1.6, 2.6, 0, 0.3, 5.3, PANEL, true],             // cab nose
  ["box", 2.6, 0.95, 1.8, 0, 1.55, 4.95, PANEL, true],          // cab top
  ["box", 2.42, 0.7, 0.08, 0, 1.5, 5.88, GLASS],                // windscreen
  ["box", 2.64, 0.45, 1.2, 0, 1.62, 4.95, GLASS],               // cab side windows
  ["box", 2.2, 0.7, 0.06, 0, 0.35, 6.62, DARK],                 // grille
  ["box", 2.2, 0.06, 0.08, 0, 0.55, 6.66, TRIM], ["box", 2.2, 0.06, 0.08, 0, 0.3, 6.66, TRIM], ["box", 2.2, 0.06, 0.08, 0, 0.05, 6.66, TRIM],
  ["box", 3.0, 0.35, 0.3, 0, -0.45, 6.6, METAL],                // bumper
  ["box", 2.9, 0.16, 0.14, 0, -0.68, 6.68, HAZ_Y],
  ["box", 0.12, 0.45, 0.28, -1.45, 1.5, 5.6, DARK], ["box", 0.12, 0.45, 0.28, 1.45, 1.5, 5.6, DARK], // mirrors
  ["box", 2.4, 0.3, 0.6, 0, 2.15, 4.4, METAL],                  // roof sensor pod
  ["box", 1.0, 0.6, 12.6, 0, -0.55, -0.2, DARK],                // spine
  ["box", 2.9, 0.25, 0.3, 0, -0.2, 3.7, METAL], ["box", 2.9, 0.25, 0.3, 0, -0.2, -1.3, METAL], ["box", 2.9, 0.25, 0.3, 0, -0.2, -6.3, METAL], // cradles
  // container A (front)
  ["box", 2.8, 2.6, 4.6, 0, 1.15, 1.2, CONT_A],
  ...[-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6].map(dz => ["box", 2.86, 2.44, 0.07, 0, 1.15, 1.2 + dz, 0x6e2e22]),
  ["box", 2.86, 0.14, 4.66, 0, 2.43, 1.2, 0x5e2a20], ["box", 2.86, 0.14, 4.66, 0, -0.13, 1.2, 0x5e2a20],
  // container B (rear)
  ["box", 2.8, 2.6, 4.6, 0, 1.15, -3.8, CONT_B],
  ...[-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6].map(dz => ["box", 2.86, 2.44, 0.07, 0, 1.15, -3.8 + dz, 0x244a68]),
  ["box", 2.86, 0.14, 4.66, 0, 2.43, -3.8, 0x1e3e58], ["box", 2.86, 0.14, 4.66, 0, -0.13, -3.8, 0x1e3e58],
  ["box", 2.7, 2.45, 0.06, 0, 1.15, -6.13, 0x244a68],           // container doors
  ["box", 0.07, 2.3, 0.1, -0.5, 1.15, -6.17, TRIM], ["box", 0.07, 2.3, 0.1, 0.5, 1.15, -6.17, TRIM],
  // container clamps (yellow)
  ["box", 3.0, 0.22, 0.3, 0, 2.55, 3.4, HAZ_Y], ["box", 3.0, 0.22, 0.3, 0, 2.55, -1.1, HAZ_Y],
  ["box", 3.0, 0.22, 0.3, 0, 2.55, -1.6, HAZ_Y], ["box", 3.0, 0.22, 0.3, 0, 2.55, -6.0, HAZ_Y],
  // big engines
  ["cyl", 0.5, 3.4, -1.95, -0.3, 3.4, METAL], ["cyl", 0.5, 3.4, 1.95, -0.3, 3.4, METAL],
  ["cyl", 0.5, 3.4, -1.95, -0.3, -4.9, METAL], ["cyl", 0.5, 3.4, 1.95, -0.3, -4.9, METAL],
  ["cyl", 0.36, 3.46, -1.95, -0.3, 3.4, DARK], ["cyl", 0.36, 3.46, 1.95, -0.3, 3.4, DARK],
  ["cyl", 0.36, 3.46, -1.95, -0.3, -4.9, DARK], ["cyl", 0.36, 3.46, 1.95, -0.3, -4.9, DARK],
  ["cyl", 0.54, 0.18, -1.95, -0.3, 5.05, TRIM], ["cyl", 0.54, 0.18, 1.95, -0.3, 5.05, TRIM],         // intake rings
  ["cyl", 0.54, 0.18, -1.95, -0.3, -3.25, TRIM], ["cyl", 0.54, 0.18, 1.95, -0.3, -3.25, TRIM],
  ["box", 0.9, 0.2, 1.2, -1.4, -0.25, 3.4, TRIM], ["box", 0.9, 0.2, 1.2, 1.4, -0.25, 3.4, TRIM],     // pylons
  ["box", 0.9, 0.2, 1.2, -1.4, -0.25, -4.9, TRIM], ["box", 0.9, 0.2, 1.2, 1.4, -0.25, -4.9, TRIM],
  ["box", 0.2, 1.2, 1.4, 0, 0.1, -6.55, METAL]                  // tail fin
];

export const VEHICLE_PARTS = { van: VAN, truck: TRUCK, hauler: HAULER };
export const VEHICLE_LEN = { van: 5.2, truck: 8.0, hauler: 13.3 };

// Build one merged, vertex-coloured geometry. Each vertex carries aPaint (1 = paint
// part): vehicleMaterial() applies the per-instance tint only where aPaint = 1.
export function buildVehicleGeometry(parts) {
  const geos = [];
  const tmpC = new THREE.Color();
  for (const p of parts) {
    let g, color, paint;
    if (p[0] === "box") { const [, w, h, d, x, y, z, c, pt] = p; g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); color = c; paint = pt; }
    else { const [, r, len, x, y, z, c, pt] = p; g = new THREE.CylinderGeometry(r, r, len, 10, 1, false); g.rotateX(Math.PI / 2); g.translate(x, y, z); color = c; paint = pt; }
    g = g.toNonIndexed(); g.deleteAttribute("uv");
    tmpC.setHex(color);
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < a.length; i += 3) a.set([tmpC.r, tmpC.g, tmpC.b], i);
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    g.setAttribute("aPaint", new THREE.BufferAttribute(new Float32Array(n).fill(paint ? 1 : 0), 1));
    geos.push(g);
  }
  return mergeGeometries(geos);
}

// tints per type (instance colours). Kept muted so nothing glows at night.
export const VEHICLE_TINTS = {
  van: [0xffffff, 0xf2c94c, 0x9fb7c9, 0xd9d9d9, 0x7fa89a],
  truck: [0xe8e8e8, 0x3a7ca5, 0xc0502e, 0x4f8a5b, 0x8a6bb0],
  hauler: [0xf2b134, 0xd9d9d9, 0x6e8fa8, 0xb84a3a]
};

// Lambert (cheap, lit by the day/night hemi light) with the instance tint limited to paint parts.
export function vehicleMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = sh => {
    // includes aren't expanded yet, so swap in a patched copy of the color chunk
    const chunk = THREE.ShaderChunk.color_vertex.replace(
      "vColor.xyz *= instanceColor.xyz;", "vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, aPaint);");
    sh.vertexShader = "attribute float aPaint;\n" + sh.vertexShader.replace("#include <color_vertex>", chunk);
  };
  return m;
}
