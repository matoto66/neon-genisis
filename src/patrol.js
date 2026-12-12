// NEON GENESIS — Tenkai patrol drones. Three slow drones sweep the avenue and the
// Ring Road at ~21 m with a faint searchlight cone and a spot on the ground.
// Scenery only (they never shoot). On REDLINE their lights turn red and lock onto
// you whenever you're within range: Tenkai is watching before the troops land.
// Cost: 4 draw calls (bodies, rotors, cones, ground spots), all instanced. No real lights.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const PATHS = [
  // 21 m: above the low truck lane (tops ~18 m), below the sedan lanes (~25 m+)
  { a: [0, 21, 30], b: [0, 21, -30], speed: 3.2 },        // the Sump
  { a: [0, 21, -58], b: [0, 21, -112], speed: 3.0 },      // Neon Mile
  { a: [-40, 21.5, -46], b: [100, 21.5, -46], speed: 4.0 } // Ring Road
];
const TRACK_RANGE = 38;                                   // metres (horizontal) to lock on during REDLINE

function colored(g, hex) {
  g = g.toNonIndexed(); g.deleteAttribute("uv");
  const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}
function droneGeometry() {
  const parts = [];
  const add = (g, hex, x = 0, y = 0, z = 0) => { g.translate(x, y, z); parts.push(colored(g, hex)); };
  add(new THREE.CylinderGeometry(0.75, 0.9, 0.38, 8), 0xd6d9df);                    // hull (Tenkai white)
  add(new THREE.CylinderGeometry(0.55, 0.75, 0.22, 8), 0x2a2f38, 0, 0.3, 0);         // top deck
  add(new THREE.CylinderGeometry(0.92, 0.92, 0.06, 8), 0xb3202c, 0, -0.05, 0);       // red Tenkai band
  add(new THREE.BoxGeometry(0.5, 0.25, 0.5), 0x1a1d24, 0, -0.32, 0);                 // lamp housing
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 10), 0xe8f4ff, 0, -0.5, 0);        // lamp lens
  add(new THREE.BoxGeometry(0.12, 0.12, 0.6), 0x1a1d24, 0, -0.1, 0.85);              // sensor nose
  add(new THREE.BoxGeometry(0.06, 0.45, 0.06), 0x3a404b, 0, 0.6, -0.3);             // antenna
  for (let i = 0; i < 4; i++) {                                                      // arms + rotor rings
    const ang = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(ang) * 1.35, z = Math.sin(ang) * 1.35;
    const arm = new THREE.BoxGeometry(1.1, 0.1, 0.16); arm.rotateY(-ang); add(arm, 0x2a2f38, x * 0.55, 0.05, z * 0.55);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 8), 0x2a2f38, x, 0.12, z);      // motor
    add(new THREE.TorusGeometry(0.62, 0.05, 6, 20).rotateX(Math.PI / 2), 0x3a404b, x, 0.2, z);   // duct ring
  }
  return mergeGeometries(parts);
}

export function createPatrol({ root, city, getRedline, player }) {
  const N = PATHS.length;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const bodies = new THREE.InstancedMesh(droneGeometry(), mat, N);
  bodies.name = "TENKAI_PATROL"; bodies.frustumCulled = false; bodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // rotor blades: 4 per drone, spun every frame
  const bladeGeo = new THREE.BoxGeometry(1.1, 0.02, 0.12);
  const rotors = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial({ color: 0x15181e }), N * 4);
  rotors.frustumCulled = false; rotors.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // searchlight cone: unit length along -Y, scaled to the ground distance each frame
  const coneGeo = new THREE.CylinderGeometry(0.16, 2.6, 1, 18, 1, true); coneGeo.translate(0, -0.5, 0);
  { const p = coneGeo.attributes.position, a = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const k = 1 + p.getY(i); a.set([1, 1, 1, 0.05 + 0.22 * k], i * 4); }   // brighter near the drone
    coneGeo.setAttribute("color", new THREE.BufferAttribute(a, 4)); }
  const coneMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const cones = new THREE.InstancedMesh(coneGeo, coneMat, N); cones.frustumCulled = false; cones.renderOrder = 3;
  // ground spot
  const spotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.6, "rgba(255,255,255,0.3)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const spotGeo = new THREE.PlaneGeometry(5.6, 5.6); spotGeo.rotateX(-Math.PI / 2);
  const spotMat = new THREE.MeshBasicMaterial({ map: spotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const spots = new THREE.InstancedMesh(spotGeo, spotMat, N); spots.frustumCulled = false;
  root.add(bodies, rotors, cones, spots);

  const WHITE = new THREE.Color(0xbfe8ff), RED = new THREE.Color(0xff2a3a);
  const drones = PATHS.map((p, i) => {
    const A = new THREE.Vector3(...p.a), B = new THREE.Vector3(...p.b);
    return { A, B, len: A.distanceTo(B), speed: p.speed, ph: Math.random() * Math.PI * 2, sweep: i * 2.1,
      pos: A.clone(), side: new THREE.Vector3(-(B.z - A.z), 0, B.x - A.x).normalize(), yaw: 0, aim: new THREE.Vector3(A.x, 0, A.z), col: WHITE.clone(), lock: 0 };
  });
  for (let i = 0; i < N; i++) { cones.setColorAt(i, WHITE); spots.setColorAt(i, WHITE); }

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1);
  const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), d = new THREE.Vector3(), want = new THREE.Vector3(), sc = new THREE.Vector3();
  let spin = 0;

  function update(t, dt) {
    const redline = getRedline?.() || 0;
    const night = 1 - THREE.MathUtils.clamp((city?.dayNight?.day || 0) / 0.62, 0, 1);
    coneMat.opacity = 0.35 + 0.65 * night; spotMat.opacity = 0.3 + 0.7 * night;
    spin += dt * 40;
    drones.forEach((o, i) => {
      // smooth back-and-forth along the patrol line (eases at the ends), with a slow sway
      o.ph += dt * o.speed * Math.PI / o.len;
      const s = 0.5 - 0.5 * Math.cos(o.ph), vel = Math.sin(o.ph);
      o.pos.lerpVectors(o.A, o.B, s);
      o.pos.addScaledVector(o.side, Math.sin(t * 0.21 + i) * 2.2); o.pos.y += Math.sin(t * 0.9 + i * 1.7) * 0.35;
      // face the travel direction (turns around at the ends)
      const fx = (o.B.x - o.A.x) * Math.sign(vel || 1), fz = (o.B.z - o.A.z) * Math.sign(vel || 1);
      const targetYaw = Math.atan2(fx, fz);
      let dy = targetYaw - o.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); o.yaw += dy * Math.min(1, dt * 1.2);
      // searchlight target: sweep ahead of the drone, or lock onto you during REDLINE
      const hx = player.position.x - o.pos.x, hz = player.position.z - o.pos.z;
      const tracking = redline > 0 && Math.hypot(hx, hz) < TRACK_RANGE && player.position.y < 6;
      o.lock = THREE.MathUtils.lerp(o.lock, tracking ? 1 : 0, Math.min(1, dt * 2));
      o.sweep += dt * 0.6;
      if (tracking) want.set(player.position.x, 0, player.position.z);
      else want.set(o.pos.x + Math.sin(o.yaw) * 7 + Math.sin(o.sweep) * 5, 0, o.pos.z + Math.cos(o.yaw) * 7 + Math.cos(o.sweep * 0.7) * 3);
      o.aim.lerp(want, Math.min(1, dt * (tracking ? 4 : 1.5)));
      // body
      qy.setFromAxisAngle(UP, o.yaw);
      m4.compose(o.pos, qy, s1); bodies.setMatrixAt(i, m4);
      for (let k = 0; k < 4; k++) {
        const ang = Math.PI / 4 + k * Math.PI / 2, lx = Math.cos(ang) * 1.35, lz = Math.sin(ang) * 1.35;
        d.set(lx, 0.24, lz).applyQuaternion(qy).add(o.pos);
        q.setFromAxisAngle(UP, spin + k); m4.compose(d, q, s1); rotors.setMatrixAt(i * 4 + k, m4);
      }
      // cone from the lamp to the aim point
      const lamp = d.set(0, -0.55, 0).add(o.pos);
      want.subVectors(o.aim, lamp); const L = want.length(); want.normalize();
      q.setFromUnitVectors(DOWN, want); sc.set(1, L, 1);
      m4.compose(lamp, q, sc); cones.setMatrixAt(i, m4);
      m4.compose(d.set(o.aim.x, 0.04, o.aim.z), q.identity(), s1); spots.setMatrixAt(i, m4);
      o.col.copy(WHITE).lerp(RED, o.lock);
      if (redline > 0 && o.lock > 0.5 && Math.sin(t * 9) > 0.6) o.col.multiplyScalar(0.55);   // alarm flicker
      cones.setColorAt(i, o.col); spots.setColorAt(i, o.col);
    });
    bodies.instanceMatrix.needsUpdate = rotors.instanceMatrix.needsUpdate = cones.instanceMatrix.needsUpdate = spots.instanceMatrix.needsUpdate = true;
    cones.instanceColor.needsUpdate = spots.instanceColor.needsUpdate = true;
  }
  return { update, get tracking() { return drones.some(o => o.lock > 0.5); } };
}
