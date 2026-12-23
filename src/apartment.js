// NEON GENESIS — the apartment (Unit 7F). Yours from the start of Chapter 1.
//
// A lift door on the Sump's west sidewalk takes you up to a one-room unit (built away
// from the street at APT so it never fights the city's colliders, and hidden when you're
// not there). Window looks west over a painted skyline with distant traffic.
//   • Weapon wall: every gun/blade you own hangs here. Point + trigger (F on PC) to equip it.
//   • Bed: sleep to skip to morning or night, heals you, saves.
//   • Stash crate: park gear you don't want to carry (BACKPACK / STASH tabs).
//   • TV: your stats + the three radio stations (use it to change station).
// You can't go home while REDLINE is up.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { state, saveGame } from "./state.js";
import { ITEMS } from "./story.js";
import { WEAPONS, buildWeaponModel } from "./weaponmodels.js";

const APT = new THREE.Vector3(-260, 0, -40);        // room centre (world, inside cityWorld)
const DOOR_STREET = new THREE.Vector3(-10.95, 0, 30); // lift door on the Sump west facade
const RX = 3.6, RZ = 3.2, RH = 3.1;                  // half-size x, half-size z, height
const SLOTS = [                                      // weapon wall (north wall, z = -RZ)
  ["p9", -1.65, 2.05], ["seeker", -0.55, 2.05], ["rattler", 0.55, 2.05], ["breacher", 1.65, 2.05],
  ["longspike", -1.65, 1.2], ["katana", -0.55, 1.2], ["baton", 0.55, 1.2], ["emp", 1.65, 1.2]
];
const STATIONS = ["OFF", "STATION 1", "STATION 2", "STATION 3"];

function vc(g, hex) {
  g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute("uv");
  const c = new THREE.Color(hex), a = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g;
}

// Merge a weapon model's meshes by material so each display piece is ~2–4 draw calls.
function flatten(model) {
  model.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert(), byMat = new Map();
  model.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    let g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    (byMat.get(o.material) || byMat.set(o.material, []).get(o.material)).push(g);
  });
  const out = new THREE.Group();
  for (const [mat, geos] of byMat) { const merged = mergeGeometries(geos); if (merged) out.add(new THREE.Mesh(merged, mat)); }
  return out.children.length ? out : model;
}

// painted skyline for the window (wraps a half-cylinder 40 m out)
function skylineTexture() {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const x = c.getContext("2d");
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = x.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#05060f"); sky.addColorStop(0.45, "#1a0f33"); sky.addColorStop(0.62, "#3a1640"); sky.addColorStop(0.72, "#12101c"); sky.addColorStop(1, "#07070c");
  x.fillStyle = sky; x.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.5})`; x.fillRect(r() * 2048, r() * 160, 1.5, 1.5); }   // stars through the smog
  const layer = (yBase, hMin, hMax, col, winA, count) => {
    for (let i = 0; i < count; i++) {
      const w = 30 + r() * 90, h = hMin + r() * (hMax - hMin), bx = r() * 2048, by = yBase - h;
      x.fillStyle = col; x.fillRect(bx, by, w, h + 200);
      for (let wy = by + 6; wy < yBase - 4; wy += 9) for (let wx = bx + 4; wx < bx + w - 4; wx += 7)
        if (r() < winA) { x.fillStyle = ["#ffcf8a", "#9fe8ff", "#ff9fd6", "#fff1c9"][Math.floor(r() * 4)]; x.globalAlpha = 0.35 + r() * 0.6; x.fillRect(wx, wy, 3, 4); x.globalAlpha = 1; }
      if (r() < 0.25) { x.fillStyle = ["#38f0e6", "#ff4fa3", "#b24cff", "#ffcf4a"][Math.floor(r() * 4)]; x.globalAlpha = 0.8; x.fillRect(bx + w * 0.2, by + 10 + r() * h * 0.5, w * 0.6, 4); x.globalAlpha = 1; }
    }
  };
  layer(330, 60, 200, "#0d0f1a", 0.12, 46);
  // the Spire, dead centre
  x.fillStyle = "#0a0c14"; x.fillRect(990, 40, 68, 320); x.fillRect(1006, 0, 36, 60);
  x.fillStyle = "#ff2a3a"; x.fillRect(1020, 2, 8, 8);
  for (let wy = 60; wy < 340; wy += 14) { x.fillStyle = "rgba(159,232,255,0.5)"; x.fillRect(996, wy, 56, 2); }
  layer(390, 40, 150, "#090a12", 0.18, 40);
  layer(470, 20, 110, "#06070c", 0.22, 36);
  const haze = x.createLinearGradient(0, 300, 0, 512); haze.addColorStop(0, "rgba(255,80,160,0)"); haze.addColorStop(0.5, "rgba(255,80,160,0.10)"); haze.addColorStop(1, "rgba(56,240,230,0.08)");
  x.fillStyle = haze; x.fillRect(0, 300, 2048, 212);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createApartment({ root, city, game, weapons, combat, heat, audio, player, camera }) {
  const apt = new THREE.Group(); apt.name = "APARTMENT_7F"; apt.position.copy(APT); root.add(apt);
  const W = (lx, lz) => new THREE.Vector3(APT.x + lx, 0, APT.z + lz);

  // ── room shell + furniture (one merged lit mesh) ─────────────────────────
  const shell = [];
  const B = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); shell.push(vc(g, hex)); };
  const WALL = 0x2b2d36, FLOOR = 0x3a2f2a, CEIL = 0x1e2028, TRIM = 0x15161c;
  B(RX * 2, 0.1, RZ * 2, 0, -0.05, 0, FLOOR);                          // floor
  B(RX * 2, 0.1, RZ * 2, 0, RH + 0.05, 0, CEIL);                       // ceiling
  B(0.2, RH, RZ * 2, RX + 0.1, RH / 2, 0, WALL);                       // east wall (lift)
  B(RX * 2, RH, 0.2, 0, RH / 2, -RZ - 0.1, WALL);                      // north wall (weapon wall)
  B(RX * 2, RH, 0.2, 0, RH / 2, RZ + 0.1, WALL);                       // south wall (bed, TV)
  // west wall with the big window: z -2.6 → 2.6, y 0.7 → 2.6
  B(0.2, 0.7, RZ * 2, -RX - 0.1, 0.35, 0, WALL); B(0.2, RH - 2.6, RZ * 2, -RX - 0.1, (RH + 2.6) / 2, 0, WALL);
  B(0.2, 1.9, RZ - 2.6, -RX - 0.1, 1.65, -(RZ + 2.6) / 2, WALL); B(0.2, 1.9, RZ - 2.6, -RX - 0.1, 1.65, (RZ + 2.6) / 2, WALL);
  B(0.12, 0.08, 5.3, -RX + 0.02, 0.72, 0, TRIM); B(0.12, 0.08, 5.3, -RX + 0.02, 2.58, 0, TRIM);   // window frame
  B(0.12, 1.9, 0.08, -RX + 0.02, 1.65, 0, TRIM);                                                   // mullion
  B(0.45, 0.06, 5.2, -RX + 0.22, 0.72, 0, 0x4a4d58);                                              // sill / bench
  B(RX * 2, 0.12, 0.04, 0, 0.06, -RZ + 0.02, TRIM); B(RX * 2, 0.12, 0.04, 0, 0.06, RZ - 0.02, TRIM); // skirting
  B(3.4, 0.02, 2.4, -0.6, 0.011, 0.2, 0x3b2350);                                                   // rug
  // bed (south-west corner)
  B(2.1, 0.32, 1.6, -1.6, 0.16, RZ - 0.85, 0x23252d); B(2.0, 0.2, 1.5, -1.6, 0.42, RZ - 0.85, 0xc9ccd6);
  B(1.3, 0.06, 1.52, -1.25, 0.55, RZ - 0.85, 0x2f5f86); B(0.45, 0.14, 1.1, -2.4, 0.58, RZ - 0.85, 0xe8eaf0);
  B(0.1, 0.9, 1.6, -2.7, 0.6, RZ - 0.85, 0x1a1c22);                                               // headboard
  // TV cabinet + TV frame (south wall, east of the bed)
  B(1.8, 0.5, 0.45, 1.3, 0.25, RZ - 0.25, 0x1e2028);
  B(1.6, 0.95, 0.06, 1.3, 1.55, RZ - 0.04, 0x0b0c10);
  // kitchenette (north-east corner): counter + fridge
  B(1.1, 0.9, 0.6, 3.0, 0.45, -RZ + 0.32, 0x3a3d46); B(1.1, 0.05, 0.62, 3.0, 0.92, -RZ + 0.32, 0x8a8f9a);
  B(0.7, 1.9, 0.65, 3.2, 0.95, -RZ + 1.1, 0xb8bcc4); B(0.02, 1.6, 0.04, 2.84, 1.0, -RZ + 1.1, 0x5a616e);
  // weapon wall pegboard + rails
  B(4.6, 1.75, 0.05, 0, 1.65, -RZ + 0.03, 0x1b1d24);
  for (const y of [2.05, 1.2]) B(4.4, 0.04, 0.06, 0, y - 0.28, -RZ + 0.08, 0x5a616e);
  // stash crate (south-east corner)
  B(1.0, 0.7, 0.7, 2.95, 0.35, RZ - 0.5, 0x4f5a3a); B(1.04, 0.08, 0.74, 2.95, 0.72, RZ - 0.5, 0x3a4228);
  B(0.06, 0.66, 0.72, 2.6, 0.35, RZ - 0.5, 0x3a4228); B(0.06, 0.66, 0.72, 3.3, 0.35, RZ - 0.5, 0x3a4228);
  // couch facing the TV + a plant by the window
  B(1.8, 0.42, 0.78, 1.3, 0.21, 1.0, 0x4a2440); B(1.8, 0.55, 0.2, 1.3, 0.62, 0.66, 0x3a1c34);
  B(0.2, 0.6, 0.78, 0.4, 0.3, 1.0, 0x3a1c34); B(0.2, 0.6, 0.78, 2.2, 0.3, 1.0, 0x3a1c34);
  B(0.4, 0.45, 0.4, -3.05, 0.22, -2.7, 0x5a3a2a); B(0.55, 0.7, 0.55, -3.05, 0.8, -2.7, 0x2f6b3a); B(0.3, 0.5, 0.3, -3.0, 1.3, -2.65, 0x3f8a4a);
  // lift doors (east wall)
  B(0.08, 2.3, 1.5, RX - 0.03, 1.15, 0, 0x5a616e); B(0.1, 2.3, 0.04, RX - 0.05, 1.15, 0, 0x2a2d35);
  apt.add(new THREE.Mesh(mergeGeometries(shell), new THREE.MeshLambertMaterial({ vertexColors: true })));

  // ── neon + light panels (one unlit mesh) ─────────────────────────────────
  const neon = [];
  const N = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); neon.push(vc(g, hex)); };
  N(RX * 2 - 0.2, 0.04, 0.04, 0, RH - 0.06, -RZ + 0.05, 0x38f0e6); N(RX * 2 - 0.2, 0.04, 0.04, 0, RH - 0.06, RZ - 0.05, 0xff4fa3);
  N(0.04, 0.04, RZ * 2 - 0.2, RX - 0.05, RH - 0.06, 0, 0x38f0e6);
  N(2.0, 0.03, 0.03, -1.6, 0.05, RZ - 1.66, 0xb24cff);                                            // under-bed glow
  N(1.4, 0.05, 0.9, 0, RH - 0.02, 0, 0xfff1dc);                                                    // ceiling panel
  N(4.5, 0.03, 0.03, 0, 2.55, -RZ + 0.07, 0x38f0e6);                                               // weapon wall top strip
  N(0.06, 2.4, 0.06, RX - 0.08, 1.2, -0.8, 0xffb02e); N(0.06, 2.4, 0.06, RX - 0.08, 1.2, 0.8, 0xffb02e); // lift frame
  apt.add(new THREE.Mesh(mergeGeometries(neon), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));

  // ── window: faint glass + skyline backdrop + distant traffic ─────────────
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.9), new THREE.MeshBasicMaterial({ color: 0x6ab8d8, transparent: true, opacity: 0.08, depthWrite: false }));
  glass.position.set(-RX, 1.65, 0); glass.rotation.y = Math.PI / 2; apt.add(glass);
  const backdrop = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 70, 40, 1, true, Math.PI, Math.PI),
    new THREE.MeshBasicMaterial({ map: skylineTexture(), side: THREE.BackSide, fog: false, toneMapped: false }));
  backdrop.position.set(0, 12, 0); apt.add(backdrop);
  const TRAFFIC = 14, tp = new Float32Array(TRAFFIC * 3), tc = new Float32Array(TRAFFIC * 3);
  const lanes = Array.from({ length: TRAFFIC }, (_, i) => ({ y: 6 + (i % 5) * 4.5 + Math.random() * 2, r: 30 + (i % 3) * 3, a: Math.random() * Math.PI, s: (0.04 + Math.random() * 0.05) * (i % 2 ? 1 : -1) }));
  for (let i = 0; i < TRAFFIC; i++) tc.set(i % 3 ? [1, 0.9, 0.8] : [1, 0.25, 0.3], i * 3);
  const tGeo = new THREE.BufferGeometry(); tGeo.setAttribute("position", new THREE.BufferAttribute(tp, 3)); tGeo.setAttribute("color", new THREE.BufferAttribute(tc, 3));
  const traffic = new THREE.Points(tGeo, new THREE.PointsMaterial({ size: 0.35, vertexColors: true, fog: false, toneMapped: false, transparent: true, opacity: 0.85 }));
  traffic.frustumCulled = false; apt.add(traffic);

  // ── weapon wall ───────────────────────────────────────────────────────────
  const tagOn = new THREE.MeshBasicMaterial({ color: 0x3dff9a, toneMapped: false }), tagOff = new THREE.MeshBasicMaterial({ color: 0x2a2d35 });
  const tagGeo = new THREE.BoxGeometry(0.5, 0.03, 0.03), slots = [];
  for (const [id, sx, sy] of SLOTS) {
    if (!WEAPONS[id]) continue;
    const holder = new THREE.Group(); holder.position.set(sx, sy, -RZ + 0.16); apt.add(holder);
    // lay the model flat against the wall: longest axis along the wall, fit in 0.95 m
    const raw = buildWeaponModel(id), size = new THREE.Box3().setFromObject(raw).getSize(new THREE.Vector3());
    const pivot = new THREE.Group(); pivot.add(raw);
    if (size.y > size.x && size.y > size.z) raw.rotation.x = -Math.PI / 2;           // upright blade → along z
    else if (size.x > size.z) raw.rotation.y = Math.PI / 2;                            // already along x → along z
    pivot.rotation.y = Math.PI / 2;                                                    // z → along the wall (x)
    const model = flatten(pivot);
    const bb = new THREE.Box3().setFromObject(model), c = bb.getCenter(new THREE.Vector3()), len = Math.max(...bb.getSize(new THREE.Vector3()).toArray());
    model.position.sub(c); const fit = new THREE.Group(); fit.add(model); fit.scale.setScalar(Math.min(1, 0.95 / len)); holder.add(fit);
    const tag = new THREE.Mesh(tagGeo, tagOff); tag.position.set(0, -0.3, -0.04); holder.add(tag);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 0.35), new THREE.MeshBasicMaterial({ visible: false })); holder.add(hit);
    const name = WEAPONS[id].name;
    const rec = game.addInteractable({ id: "apt_wall_" + id, kind: "apt", object: holder, hit, range: 2.4, verb: "EQUIP",
      get label() { return isEquipped(id) ? `${name} · EQUIPPED` : (id === "emp" ? `${name} · take one` : name); },
      enabled: () => owns(id) && inside,
      use: () => { const msg = id === "emp" ? "EMPs are on your belt already." : weapons.equip?.(id); if (msg) game.toast(msg, "info"); audio?.play("holster"); refresh(); } });
    slots.push({ id, fit, tag, rec });
  }
  const W8 = () => state.weapons || { owned: [], loadout: {} };
  const owns = id => id === "emp" ? (W8().grenades || 0) > 0 : W8().owned.includes(id);
  const isEquipped = id => Object.values(W8().loadout || {}).includes(id);

  // ── bed, stash, TV, lift doors (interactables) ───────────────────────────
  const hitBox = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); apt.add(m); return m; };
  const plate = (text, color, x, y, z, ry = 0) => { const p = game.textPlate(text, color); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(0.55); apt.add(p); return p; };

  game.addInteractable({ id: "apt_bed", kind: "apt", object: apt, hit: hitBox(2.1, 0.8, 1.6, -1.6, 0.4, RZ - 0.85), range: 2.6, verb: "SLEEP",
    get label() { return isNight() ? "Bed · sleep till morning" : "Bed · sleep till night"; }, enabled: () => inside, use: sleep });
  game.addInteractable({ id: "apt_stash", kind: "apt", object: apt, hit: hitBox(1.0, 0.8, 0.7, 2.95, 0.4, RZ - 0.5), range: 2.4, label: "Stash crate", verb: "OPEN",
    enabled: () => inside, use: () => game.openStore(stashStore) });
  game.addInteractable({ id: "apt_tv", kind: "apt", object: apt, hit: hitBox(1.6, 1.0, 0.3, 1.3, 1.55, RZ - 0.15), range: 3.2, verb: "RADIO",
    get label() { return `TV · radio: ${STATIONS[station]}`; }, enabled: () => inside, use: () => { station = (station + 1) % STATIONS.length; drawTV(); } });
  plate("Lift · Street", "#ffb02e", RX - 0.12, 2.55, 0, -Math.PI / 2);

  // street door: frame + label on the Sump west facade
  const door = new THREE.Group(); door.position.copy(DOOR_STREET); root.add(door);
  { const parts = [];
    const D = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); parts.push(vc(g, hex)); };
    D(0.1, 2.4, 1.6, 0, 1.2, 0, 0x5a616e); D(0.12, 2.4, 0.04, 0.02, 1.2, 0, 0x2a2d35); D(0.2, 0.25, 1.9, 0, 2.5, 0, 0x2a2d35);
    door.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true })));
    const n = []; const ND = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); n.push(vc(g, 0xffb02e)); };
    ND(0.06, 2.4, 0.06, 0.06, 1.2, -0.85); ND(0.06, 2.4, 0.06, 0.06, 1.2, 0.85); ND(0.06, 0.06, 1.76, 0.06, 2.4, 0);
    door.add(new THREE.Mesh(mergeGeometries(n), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
    const label = game.textPlate("Lift · Unit 7F", "#ffb02e"); label.position.set(0.15, 2.95, 0); label.rotation.y = Math.PI / 2; label.scale.setScalar(0.6); door.add(label); }
  // walk-in doors (no button): step into the doorway → fade to black → slow fade in on the other side.
  // Each door re-arms only after you've stepped back out of it, so you can't bounce straight back.
  const FADE = { out: 0.6, hold: 0.5, in: 1.8 };
  const doors = [
    { zone: (x, z) => x < DOOR_STREET.x + 0.65 && Math.abs(z - DOOR_STREET.z) < 0.75, armed: true,
      go: () => {
        if ((heat?.level || 0) > 0) { game.toast("Tenkai's on you. Lose the REDLINE before you go home.", "warn"); return; }
        game.teleport(W(RX - 1.4, 0), "HOME · UNIT 7F", FADE);
      } },
    { zone: (x, z) => x > APT.x + RX - 0.6 && Math.abs(z - APT.z) < 0.7 && Math.abs(x - APT.x) < 6, armed: true,
      go: () => game.teleport(new THREE.Vector3(DOOR_STREET.x + 1.4, 0, DOOR_STREET.z), "THE SUMP", FADE) }
  ];
  const headPos = new THREE.Vector3();
  function updateDoors() {
    if (player.position.y > 2) return;                        // ground level only (not rooftops)
    // use the head, so physically stepping through the doorway in room-scale VR counts too
    const p = camera?.getWorldPosition ? camera.getWorldPosition(headPos) : player.position;
    for (const d of doors) {
      const inZone = d.zone(p.x, p.z);
      if (inZone && d.armed) { d.armed = false; d.go(); }
      else if (!inZone) d.armed = true;
    }
  }

  // colliders (world space): walls, bed, cabinet, counter, fridge, crate
  const col = (x0, x1, z0, z1, y1 = RH) => city.colliders.push({ minX: APT.x + x0, maxX: APT.x + x1, minZ: APT.z + z0, maxZ: APT.z + z1, minY: 0, maxY: y1 });
  col(-RX - 0.4, -RX + 0.05, -RZ, RZ); col(RX - 0.05, RX + 0.4, -RZ, RZ); col(-RX, RX, -RZ - 0.4, -RZ + 0.05); col(-RX, RX, RZ - 0.05, RZ + 0.4);
  col(-2.65, -0.55, RZ - 1.65, RZ, 0.65); col(0.4, 2.2, RZ - 0.48, RZ, 0.55); col(2.45, RX, -RZ, -RZ + 1.45, 1.9); col(2.45, RX, RZ - 0.85, RZ, 0.75);
  col(0.3, 2.3, 0.56, 1.4, 0.7); col(-3.3, -2.8, -2.95, -2.45, 1.5);   // couch, plant

  // ── TV (stats + radio) ────────────────────────────────────────────────────
  const tvCanvas = document.createElement("canvas"); tvCanvas.width = 512; tvCanvas.height = 300;
  const tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.colorSpace = THREE.SRGBColorSpace;
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false }));
  tv.position.set(1.3, 1.55, RZ - 0.08); tv.rotation.y = Math.PI; apt.add(tv);
  let station = 0;
  const radioRecs = [0, 1, 2].map(i => { const o = new THREE.Object3D(); o.position.set(1.3, 1.5, RZ - 0.2); apt.add(o); return audio?.attachLoop?.(o, "radio:" + i, { refDistance: 1.2, maxDistance: 9, volume: 1.4 }); });
  function drawTV() {
    const x = tvCanvas.getContext("2d");
    x.fillStyle = "#050814"; x.fillRect(0, 0, 512, 300);
    x.fillStyle = "#38f0e6"; x.font = "bold 26px Arial"; x.fillText("UNIT 7F · HOME", 22, 40);
    x.fillStyle = "#ff4fa3"; x.fillRect(22, 52, 468, 3);
    const g = state.gigs || { done: 0, earned: 0 }, ups = Object.values(state.weapons?.upgrades || {}).reduce((a, b) => a + b, 0);
    const lines = [["CREDITS", `$${(state.credits || 0).toLocaleString()}`], ["GIGS DONE", `${g.done}  ·  $${(g.earned || 0).toLocaleString()} earned`],
      ["ARSENAL", `${state.weapons?.owned?.length || 0} weapons · ${ups} mods`], ["STORY", state.flags?.chapter1_done ? "Chapter 1 complete" : "Chapter 1"],
      ["RADIO", STATIONS[station]]];
    lines.forEach(([k, v], i) => { x.fillStyle = "#7f8db0"; x.font = "bold 18px Arial"; x.fillText(k, 22, 92 + i * 42); x.fillStyle = "#ffffff"; x.font = "22px Arial"; x.fillText(v, 170, 92 + i * 42); });
    tvTex.needsUpdate = true;
  }

  // ── stash panel (BACKPACK → STASH, STASH → BACKPACK) ─────────────────────
  const stash = () => (state.stash ||= {});
  const stashStore = {
    title: "STASH CRATE · UNIT 7F", accent: "#9fe870", tabColor: "#4f5a3a",
    tabs: [{ id: "bag", label: "BACKPACK" }, { id: "stash", label: "STASH" }],
    rows(tab) {
      const src = tab === "stash" ? stash() : (state.items || {});
      const ids = Object.keys(ITEMS).filter(id => (src[id] || 0) > 0).slice(0, 6);
      if (!ids.length) return [{ id: "none", name: tab === "stash" ? "Stash is empty" : "Backpack is empty", color: "#7f8db0", tag: "", desc: tab === "stash" ? "Put gear in from the BACKPACK tab." : "Nothing to stash.", label: "—", buttonColor: "#2a2d35" }];
      return ids.map(id => ({ id: (tab === "stash" ? "take:" : "put:") + id, name: `${ITEMS[id].name}  ×${src[id]}`, color: "#" + new THREE.Color(ITEMS[id].color || 0xffffff).getHexString(),
        tag: tab === "stash" ? "IN STASH" : "CARRYING", desc: ITEMS[id].desc || "", label: tab === "stash" ? "TAKE 1" : "STASH 1", buttonColor: "#4f5a3a" }));
    },
    click(id) {
      const [op, item] = id.split(":"); if (!ITEMS[item]) return "";
      const bag = (state.items ||= {}), st = stash();
      if (op === "put") { if (!(bag[item] > 0)) return ""; bag[item]--; st[item] = (st[item] || 0) + 1; saveGame(); return `${ITEMS[item].name} stashed.`; }
      if (op === "take") { if (!(st[item] > 0)) return ""; if ((bag[item] || 0) >= (ITEMS[item].max || 99)) return "Your bag can't hold more of that."; st[item]--; bag[item] = (bag[item] || 0) + 1; if (!st[item]) delete st[item]; saveGame(); return `${ITEMS[item].name} taken.`; }
      return "";
    }
  };

  // ── sleeping ──────────────────────────────────────────────────────────────
  function isNight() { const p = city.dayNight?.phase ?? 0.75; return p > 0.52 && p < 0.97; }
  function sleep() {
    const toMorning = isNight();
    game.fadeThrough(() => {
      city.setTimeOfDay?.(toMorning ? 0.28 : 0.8);
      combat?.resetHealth?.(); saveGame();
      game.toast(toMorning ? "Slept till morning. Patched up. Game saved." : "Slept till night. The city's waking up. Game saved.", "objective");
    });
  }

  // ── per-frame ─────────────────────────────────────────────────────────────
  let inside = false, tick = 0, hintDelay = 20;
  function refresh() {
    for (const s of slots) { s.fit.visible = owns(s.id); s.tag.material = isEquipped(s.id) ? tagOn : tagOff; }
    drawTV();
  }
  function update(t, dt) {
    // one-time pointer so you know where home is (new games and older saves alike)
    // (held ~20 s so it doesn't crowd out the opening mission messages)
    if (state.flags && !state.flags.apt_keys && (hintDelay -= dt) <= 0) {
      state.flags.apt_keys = true; saveGame();
      game.toast("HOME · Unit 7F, above the Sump. Walk into the lift door on the west sidewalk.", "objective");
    }
    updateDoors();
    const was = inside;
    inside = Math.abs(player.position.x - APT.x) < 12 && Math.abs(player.position.z - APT.z) < 12;
    apt.visible = inside;                                    // costs nothing while you're out
    if (inside !== was) { const rain = city.root?.getObjectByName?.("RAIN"); if (rain) rain.visible = !inside; }   // no rain indoors
    if (inside && !was) refresh();
    if (!inside) return;
    if ((tick -= dt) <= 0) {
      tick = 1; refresh();
      // the painted skyline is a night scene: wash it brighter and bluer in daylight
      const day = THREE.MathUtils.clamp((city.dayNight?.day || 0) / 0.62, 0, 1);
      backdrop.material.color.setRGB(1 + day * 0.9, 1 + day * 1.1, 1 + day * 1.6); traffic.visible = day < 0.6;
    }
    for (let i = 0; i < 3; i++) { const r = radioRecs[i]; if (r?.out) r.out.gain.value = station === i + 1 ? 1.4 : 0; }
    for (let i = 0; i < TRAFFIC; i++) { const L = lanes[i]; L.a += L.s * dt; const a = Math.PI + 0.25 + ((L.a % 2.64) + 2.64) % 2.64; tp.set([Math.sin(a) * L.r, L.y, Math.cos(a) * L.r], i * 3); }
    tGeo.attributes.position.needsUpdate = true;
  }
  // radio loops stay silent outside (they live in the hidden room anyway)
  return { update, get inside() { return inside; }, debugEnter() { state.flags.apt_keys = true; game.teleport(W(RX - 1.4, 0), "HOME · UNIT 7F", FADE); } };
}
