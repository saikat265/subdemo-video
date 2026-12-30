import * as THREE from 'three';
import * as T from './textures';
import * as X from './extraTex';

const TAU = Math.PI * 2;

export type TexPack = Record<string, THREE.Texture>;
export type FrameLook = { light: 'day' | 'golden'; focus: number; cInf: number; bloom: number };

// ------------------------------------------------------------------ helpers
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t: number) => {
  const u = clamp01(t);
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
};

type StdOpts = {
  rough?: number;
  metal?: number;
  map?: THREE.Texture | null;
  emissive?: number;
  emissiveIntensity?: number;
  emissiveMap?: THREE.Texture | null;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
  alphaTest?: number;
};

function std(color: number, o: StdOpts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: o.rough ?? 0.82,
    metalness: o.metal ?? 0.04,
    map: o.map ?? null,
    emissive: o.emissive ?? 0x000000,
    emissiveIntensity: o.emissiveIntensity ?? 0,
    emissiveMap: o.emissiveMap ?? null,
    side: o.side ?? THREE.FrontSide,
    transparent: o.transparent ?? false,
    opacity: o.opacity ?? 1,
    alphaTest: o.alphaTest ?? 0,
  });
}

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

const boxG = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

// ------------------------------------------------------------------ textures pack
export function buildTexPack(charTex: Record<string, THREE.Texture>): TexPack {
  const deckWood = X.makeDeckTexture();
  deckWood.repeat.set(6, 3.6);
  const floorWood = X.makeFloorTexture();
  floorWood.repeat.set(2.2, 3.0);
  return {
    ...charTex,
    deckWood,
    floorWood,
    backdrop: X.makeBackdropTexture(),
    ocean: T.makeOceanTexture(),
    port: X.makeCabinViewTexture(),
    blob: T.makeBlobTexture(),
    gull: T.makeGullTexture(),
    gauge: X.makeGaugeDialTexture(),
    hatchFace: X.makeHatchFaceTexture(),
    insideDoor: X.makeInsideDoorTexture(),
    holeRing: X.makeHoleRingTexture(),
    oceanView: X.makeOceanViewTexture(),
    impact: X.makeImpactTexture(),
    wall: X.makeTubeWallTexture(),
    rug: X.makeRugTexture(),
  };
}

// ------------------------------------------------------------------ character cards
type Card = { g: THREE.Group; mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; shadow: THREE.Mesh };

function makeCard(tex: TexPack, parent: THREE.Group, key: string): Card {
  const mat = new THREE.MeshBasicMaterial({
    map: tex[key],
    transparent: true,
    depthWrite: false,
    alphaTest: 0.02,
    side: THREE.DoubleSide,
  });
  // geometry is lifted so the card stands on y = 0 and the group pivot sits at the feet
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), mat);
  m.renderOrder = 6;
  const g = new THREE.Group();
  g.add(m);
  parent.add(g);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: tex.blob, transparent: true, opacity: 0.44, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 2;
  parent.add(shadow);
  return { g, mesh: m, mat, shadow };
}

type CardOpts = { yaw?: number; lean?: number; jump?: number; sy?: number; sx?: number; visible?: boolean };

function setCard(c: Card, t: THREE.Texture, x: number, z: number, h: number, o: CardOpts = {}) {
  const vis = o.visible ?? true;
  c.g.visible = vis;
  c.shadow.visible = vis;
  if (!vis) return;
  if (c.mat.map !== t) {
    c.mat.map = t;
    c.mat.needsUpdate = true;
  }
  const w = h * 0.4625;
  const jump = o.jump ?? 0;
  c.g.position.set(x, jump, z);
  c.g.rotation.set(0, o.yaw ?? 0, o.lean ?? 0);
  c.mesh.scale.set(w * (o.sx ?? 1), h * (o.sy ?? 1), 1);
  c.shadow.position.set(x - 0.08, 0.014, z + 0.05);
  c.shadow.scale.set(w * 1.6, w * 2.1, 1);
  (c.shadow.material as THREE.MeshBasicMaterial).opacity = 0.46 * Math.max(0.28, 1 - jump * 2.2);
}

// ------------------------------------------------------------------ exterior set
type Exterior = {
  group: THREE.Group;
  hero: Card;
  wheel: THREE.Group;
  needle: THREE.Group;
  gull1: THREE.Mesh;
  gull2: THREE.Mesh;
  wheelZ: THREE.Group;
};

function buildExterior(tex: TexPack): Exterior {
  const G = new THREE.Group();

  // backdrop sky + sea
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 54), new THREE.MeshBasicMaterial({ map: tex.backdrop, fog: false }));
  sky.position.set(0, 10.8, -30);
  G.add(sky);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 23), new THREE.MeshBasicMaterial({ map: tex.ocean }));
  (sea.material as THREE.MeshBasicMaterial).map = tex.ocean.clone();
  (sea.material as THREE.MeshBasicMaterial).map!.wrapS = THREE.RepeatWrapping;
  (sea.material as THREE.MeshBasicMaterial).map!.wrapT = THREE.RepeatWrapping;
  (sea.material as THREE.MeshBasicMaterial).map!.repeat.set(2, 1);
  (sea.material as THREE.MeshBasicMaterial).map!.needsUpdate = true;
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.04, -17.5);
  G.add(sea);

  // wooden deck
  const deck = mesh(new THREE.PlaneGeometry(20, 30), std(0xffe2c2, { map: tex.deckWood, rough: 0.78, metal: 0 }), 0, 0, 7, false);
  deck.rotation.x = -Math.PI / 2;
  G.add(deck);

  // ---- chamber (root at world (0, 2.32, 0), front face z = 0) ----
  const CH = new THREE.Group();
  CH.position.set(0, 2.32, 0);
  G.add(CH);

  const bodyMat = std(0xeedbb0, { rough: 0.72, metal: 0.02 });
  const body = mesh(new THREE.CylinderGeometry(2.12, 2.12, 3.6, 72, 1, false), bodyMat, 0, 0, -1.86);
  body.rotation.x = Math.PI / 2;
  CH.add(body);
  for (const z of [-1.35, -2.45, -3.5]) {
    const rib = mesh(new THREE.TorusGeometry(2.15, 0.07, 10, 72), std(0xdcc18c, { rough: 0.7 }), 0, 0, z);
    CH.add(rib);
  }
  // base skids
  for (const sx of [-1.35, 1.35]) {
    CH.add(mesh(boxG(0.34, 0.18, 1.5), std(0x35528f, { rough: 0.5, metal: 0.3 }), sx, -2.26, -0.95));
  }

  // front face
  const face = mesh(new THREE.CircleGeometry(2.2, 96), std(0xffffff, { map: tex.hatchFace, rough: 0.74, metal: 0.02 }), 0, 0, 0);
  face.receiveShadow = false;
  CH.add(face);
  const rim = mesh(new THREE.TorusGeometry(2.2, 0.055, 12, 96), std(0xf6e7bd, { rough: 0.6 }), 0, 0, 0);
  rim.receiveShadow = false;
  CH.add(rim);

  // 30 crisp 3D bolts sitting on the baked ones
  const boltMat = std(0xd6d2c6, { rough: 0.36, metal: 0.55 });
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU + 0.05;
    const b = mesh(new THREE.CylinderGeometry(0.054, 0.056, 0.055, 6), boltMat, Math.cos(a) * 1.917, Math.sin(a) * 1.917, 0.03);
    b.receiveShadow = false;
    b.rotation.x = Math.PI / 2;
    b.rotation.z = a;
    CH.add(b);
  }

  // 8 steel latch brackets on the blue ring
  const latchPlate = std(0x2f4a86, { rough: 0.5, metal: 0.45 });
  const latchArm = std(0x5f86d4, { rough: 0.42, metal: 0.5 });
  const latchGrip = std(0xeef1f7, { rough: 0.5, metal: 0.1 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU;
    const lg = new THREE.Group();
    lg.position.set(Math.cos(ang) * 1.5, Math.sin(ang) * 1.5, 0.075);
    lg.rotation.z = ang - Math.PI / 2;
    lg.add(mesh(boxG(0.2, 0.48, 0.05), latchPlate, 0, -0.01, 0));
    lg.add(mesh(boxG(0.37, 0.135, 0.085), latchArm, 0, -0.05, 0.02));
    lg.add(mesh(boxG(0.23, 0.085, 0.11), latchGrip, 0, 0.1, 0.035));
    lg.traverse((o) => {
      o.receiveShadow = false;
    });
    CH.add(lg);
  }
  // two heavier hinges on the left
  for (const deg of [152, 208]) {
    const a = (deg * Math.PI) / 180;
    const h = new THREE.Group();
    h.position.set(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0.06);
    h.rotation.z = a - Math.PI / 2;
    h.add(mesh(boxG(0.34, 0.66, 0.08), std(0x4668b4, { rough: 0.45, metal: 0.5 }), 0, 0, 0));
    h.add(mesh(boxG(0.2, 0.5, 0.09), std(0x35508f, { rough: 0.45, metal: 0.5 }), 0, 0, 0.03));
    h.traverse((o) => {
      o.receiveShadow = false;
    });
    CH.add(h);
  }

  // porthole with warm glowing glass
  const ph = new THREE.Group();
  ph.position.set(-0.18, 0.78, 0.04);
  const phGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.31, 48),
    new THREE.MeshBasicMaterial({ map: tex.port, color: new THREE.Color(1.32, 1.24, 1.1) }),
  );
  phGlass.position.z = 0.015;
  ph.add(phGlass);
  ph.add(mesh(new THREE.TorusGeometry(0.35, 0.06, 12, 48), std(0x4c6fc0, { rough: 0.36, metal: 0.55 }), 0, 0, 0.045));
  ph.add(mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 48), std(0xdfe5f1, { rough: 0.45, metal: 0.3 }), 0, 0, 0.02));
  ph.traverse((o) => {
    o.receiveShadow = false;
  });
  CH.add(ph);

  // big red wheel
  const wheel = new THREE.Group();
  wheel.position.set(-0.18, 0.1, 0.16);
  const red = std(0xd9382e, { rough: 0.34, metal: 0.2 });
  const redDark = std(0xb12821, { rough: 0.4, metal: 0.2 });
  wheel.add(mesh(new THREE.TorusGeometry(0.42, 0.052, 14, 64), red));
  for (let i = 0; i < 5; i++) {
    const sp = mesh(boxG(0.8, 0.045, 0.045), red, 0, 0, -0.01);
    sp.rotation.z = (i * Math.PI) / 5;
    wheel.add(sp);
    const a = (i * TAU) / 5 + 0.3;
    wheel.add(mesh(new THREE.SphereGeometry(0.058, 16, 12), redDark, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.035));
  }
  const hub = mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.15, 20), redDark, 0, 0, 0.01);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  const hubCap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.17, 16), std(0xeadfc4, { rough: 0.4, metal: 0.45 }), 0, 0, 0.015);
  hubCap.rotation.x = Math.PI / 2;
  wheel.add(hubCap);
  wheel.traverse((o) => {
    o.receiveShadow = false;
  });
  CH.add(wheel);

  // pressure gauge on the upper right rim
  const gauge = new THREE.Group();
  gauge.position.set(1.1, 1.86, 0.2);
  const back = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.14, 48), std(0x9aa1ab, { rough: 0.34, metal: 0.7 }), 0, 0, -0.02);
  back.rotation.x = Math.PI / 2;
  gauge.add(back);
  const bezel = mesh(new THREE.TorusGeometry(0.345, 0.04, 14, 48), std(0xd5dae1, { rough: 0.25, metal: 0.8 }), 0, 0, 0.055);
  gauge.add(bezel);
  const dial = mesh(new THREE.CircleGeometry(0.32, 48), std(0xffffff, { map: tex.gauge, rough: 0.5, metal: 0 }), 0, 0, 0.06, false);
  gauge.add(dial);
  const needle = new THREE.Group();
  needle.position.set(0, 0, 0.075);
  const nMesh = new THREE.Mesh(boxG(0.30, 0.026, 0.014), new THREE.MeshBasicMaterial({ color: 0xb3241c }));
  nMesh.position.x = 0.06;
  needle.add(nMesh);
  needle.add(new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: 0x2a211c })));
  needle.children[1].position.z = 0.012;
  gauge.add(needle);
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false }),
  );
  glass.position.z = 0.095;
  gauge.add(glass);
  gauge.traverse((o) => {
    o.receiveShadow = false;
  });
  CH.add(gauge);
  // gauge stem
  CH.add(mesh(boxG(0.12, 0.38, 0.09), std(0x8c939c, { rough: 0.4, metal: 0.65 }), 1.02, 1.5, -0.02));

  // white capsule tank peeking out behind the right side of the chamber
  const cap = new THREE.Group();
  cap.position.set(2.8, -0.15, -1.65);
  cap.scale.setScalar(0.86);
  const capMat = std(0xeef1ee, { rough: 0.5, metal: 0.05 });
  cap.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.45, 28), capMat, 0, 0.95, 0));
  cap.add(mesh(new THREE.SphereGeometry(0.42, 28, 16), capMat, 0, 1.68, 0));
  cap.add(mesh(new THREE.SphereGeometry(0.42, 28, 16), capMat, 0, 0.22, 0));
  cap.add(mesh(new THREE.TorusGeometry(0.43, 0.045, 8, 32), std(0xb9c2c6, { rough: 0.4, metal: 0.4 }), 0, 0.95, 0));
  cap.children[3].rotation.x = Math.PI / 2;
  G.add(cap);

  // yellow cargo crate on the left
  const crate = new THREE.Group();
  crate.position.set(-3.5, 0, 0.85);
  crate.rotation.y = 0.25;
  crate.add(mesh(boxG(0.85, 0.85, 0.85), std(0xe8a836, { rough: 0.7 }), 0, 0.425, 0));
  crate.add(mesh(boxG(0.92, 0.1, 0.92), std(0xf6c65e, { rough: 0.65 }), 0, 0.88, 0));
  crate.add(mesh(boxG(0.1, 0.9, 0.9), std(0xb47c22, { rough: 0.7 }), -0.26, 0.43, 0.0));
  crate.add(mesh(boxG(0.1, 0.9, 0.9), std(0xb47c22, { rough: 0.7 }), 0.26, 0.43, 0.0));
  G.add(crate);

  // seagulls
  const gullMat = new THREE.MeshBasicMaterial({ map: tex.gull, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const gull1 = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), gullMat);
  gull1.position.set(-2.45, 5.3, 2.6);
  gull1.scale.set(0.62, 0.62, 1);
  G.add(gull1);
  const gull2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), gullMat);
  gull2.position.set(2.75, 4.45, 1.8);
  gull2.scale.set(0.46, 0.46, 1);
  G.add(gull2);

  // hero + his blob shadow
  const hero = makeCard(tex, G, 'hero_smug');
  setCard(hero, tex.hero_smug, 0.62, 0.95, 2.85);

  // lights
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0xd08a4a, 1.15);
  G.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.7);
  sun.position.set(-6.5, 10.5, 9);
  sun.target.position.set(0, 1.4, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -6.5;
  sun.shadow.camera.right = 6.5;
  sun.shadow.camera.top = 6.5;
  sun.shadow.camera.bottom = -6.5;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0016;
  sun.shadow.normalBias = 0.05;
  G.add(sun);
  G.add(sun.target);
  const fill = new THREE.DirectionalLight(0xa8c8ff, 0.55);
  fill.position.set(6, 4, 7);
  G.add(fill);

  return { group: G, hero, wheel, needle, gull1, gull2, wheelZ: wheel };
}

// ------------------------------------------------------------------ interior set
type Interior = {
  group: THREE.Group;
  props: THREE.Group;
  hero: Card;
  crew: Record<'developer' | 'designer' | 'manager' | 'analyst', Card>;
  doorPivot: THREE.Group;
  wheel: THREE.Group;
  impact: THREE.Mesh;
  exitLight: THREE.PointLight;
};

const CREW_NAMES = ['developer', 'designer', 'manager', 'analyst'] as const;

function buildInterior(tex: TexPack): Interior {
  const G = new THREE.Group();
  const CY = 1.35; // tube axis height
  const R = 2.75;

  // curved tube wall
  const tubeGeo = new THREE.CylinderGeometry(R, R, 7.7, 64, 1, true);
  tubeGeo.rotateX(Math.PI / 2);
  const wallMat = std(0xffffff, {
    map: tex.wall,
    rough: 0.86,
    metal: 0,
    emissive: 0xffffff,
    emissiveIntensity: 0.24,
    emissiveMap: tex.wall,
    side: THREE.BackSide,
  });
  const tube = mesh(tubeGeo, wallMat, 0, CY, -0.05, false);
  G.add(tube);

  // ribs inside the tube
  for (const z of [-3.3, -2.3, -1.3, -0.3, 0.7, 1.7, 2.7]) {
    const rib = mesh(new THREE.TorusGeometry(R - 0.03, 0.06, 8, 64), std(0xb0792f, { rough: 0.7, emissive: 0x6a4312, emissiveIntensity: 0.25 }), 0, CY, z, false);
    G.add(rib);
  }

  // floor
  const floor = mesh(new THREE.PlaneGeometry(6, 8.3), std(0xf6d6a6, { map: tex.floorWood, rough: 0.8, metal: 0 }), 0, 0, -0.05, false);
  floor.rotation.x = -Math.PI / 2;
  G.add(floor);

  // far bulkhead with the round hatch hole
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 3.2, 0, TAU, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0.2, 1.02, 0, TAU, true);
  shape.holes.push(hole);
  const bulkMat = std(0xd9a14c, { rough: 0.82, metal: 0.02, emissive: 0x7a4414, emissiveIntensity: 0.2 });
  const bulk = mesh(new THREE.ShapeGeometry(shape, 72), bulkMat, 0, CY, -3.86, false);
  G.add(bulk);

  // two small portholes flanking the hatch on the bulkhead
  for (const bx of [-1.98, 1.98]) {
    const bp = new THREE.Group();
    bp.position.set(bx, 2.72, -3.84);
    bp.add(mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 36), std(0x4c6fc0, { rough: 0.4, metal: 0.45 }), 0, 0, 0.02, false));
    bp.add(mesh(new THREE.TorusGeometry(0.27, 0.028, 8, 36), std(0xe1e6f0, { rough: 0.45, metal: 0.3 }), 0, 0, 0.01, false));
    const bg = new THREE.Mesh(
      new THREE.CircleGeometry(0.2, 32),
      new THREE.MeshBasicMaterial({ map: tex.oceanView, color: new THREE.Color(1.12, 1.08, 0.98) }),
    );
    bg.position.z = 0.005;
    bp.add(bg);
    G.add(bp);
  }

  const ring = mesh(
    new THREE.RingGeometry(1.02, 1.36, 72),
    std(0xffffff, { map: tex.holeRing, rough: 0.42, metal: 0.35, transparent: true, alphaTest: 0.05 }),
    0,
    1.55,
    -3.82,
    false,
  );
  G.add(ring);

  // bright outside world visible through the opening / window
  const outside = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ map: tex.oceanView, color: new THREE.Color(1.3, 1.26, 1.14) }),
  );
  outside.position.set(0, 1.45, -9.5);
  G.add(outside);

  // ---- swinging hatch door (hinged on the left) ----
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.02, 1.55, -3.72);
  G.add(doorPivot);
  const door = new THREE.Group();
  door.position.set(1.02, 0, 0);
  doorPivot.add(door);

  const doorFace = mesh(
    new THREE.CircleGeometry(1.0, 72),
    std(0xffffff, { map: tex.insideDoor, rough: 0.72, metal: 0.03, emissive: 0x4a3212, emissiveIntensity: 0.25 }),
    0,
    0,
    0.012,
  );
  door.add(doorFace);
  const doorBack = mesh(new THREE.CircleGeometry(1.0, 48), std(0xe4cf9f, { rough: 0.8 }), 0, 0, -0.012);
  doorBack.rotation.y = Math.PI;
  door.add(doorBack);
  const doorRim = mesh(new THREE.TorusGeometry(1.0, 0.045, 10, 72), std(0x4a62a0, { rough: 0.42, metal: 0.4 }), 0, 0, -0.015);
  door.add(doorRim);
  // window
  const winGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.225, 40),
    new THREE.MeshBasicMaterial({ map: tex.oceanView, color: new THREE.Color(1.5, 1.44, 1.28) }),
  );
  winGlass.position.set(0, 0.2, 0.035);
  door.add(winGlass);
  const winRing = mesh(new THREE.TorusGeometry(0.255, 0.05, 12, 40), std(0x4768b8, { rough: 0.35, metal: 0.55 }), 0, 0.2, 0.06);
  door.add(winRing);
  const winRing2 = mesh(new THREE.TorusGeometry(0.31, 0.026, 10, 40), std(0xe3e8f2, { rough: 0.45, metal: 0.3 }), 0, 0.2, 0.04);
  door.add(winRing2);
  // inside wheel
  const wheel = new THREE.Group();
  wheel.position.set(0, -0.37, 0.13);
  const red = std(0xd9382e, { rough: 0.34, metal: 0.2 });
  const redD = std(0xae2720, { rough: 0.4, metal: 0.2 });
  wheel.add(mesh(new THREE.TorusGeometry(0.37, 0.045, 12, 56), red));
  for (let i = 0; i < 5; i++) {
    const sp = mesh(boxG(0.72, 0.04, 0.04), red, 0, 0, -0.01);
    sp.rotation.z = (i * Math.PI) / 5;
    wheel.add(sp);
    const a = (i * TAU) / 5 + 0.3;
    wheel.add(mesh(new THREE.SphereGeometry(0.048, 14, 10), redD, Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0.03));
  }
  const hub = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.15, 20), redD, 0, 0, 0.01);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  door.add(wheel);

  // impact ring sprite
  const impact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: tex.impact, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }),
  );
  impact.position.set(0, 1.55, -3.6);
  impact.renderOrder = 9;
  impact.visible = false;
  G.add(impact);

  // ---- props for the "it's a home" shot ----
  const P = new THREE.Group();
  G.add(P);

  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.98, 48), std(0xffffff, { map: tex.rug, rough: 0.9, metal: 0 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.02, 0.013, -1.25);
  rug.receiveShadow = true;
  P.add(rug);

  // left bunk bed, leaning with the curved wall
  const bunk = new THREE.Group();
  bunk.position.set(-2.04, 0, -1.05);
  bunk.rotation.set(0, 0.5, 0.26);
  const wood = std(0x9a5a2a, { rough: 0.72 });
  const woodD = std(0x6f3f1c, { rough: 0.75 });
  bunk.add(mesh(boxG(0.95, 0.3, 1.9), wood, 0, 0.5, 0));
  bunk.add(mesh(boxG(0.86, 0.18, 1.82), std(0xf5e6c8, { rough: 0.9 }), 0, 0.74, 0));
  bunk.add(mesh(boxG(0.88, 0.1, 0.95), std(0xe07a32, { rough: 0.9 }), 0, 0.85, 0.4));
  bunk.add(mesh(boxG(0.66, 0.14, 0.36), std(0x2f8f95, { rough: 0.9 }), 0, 0.88, -0.62));
  for (const [px, pz] of [[-0.45, -0.9], [0.45, -0.9], [-0.45, 0.9], [0.45, 0.9]] as const) {
    bunk.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 10), woodD, px, 0.9, pz));
  }
  // upper bunk rail
  bunk.add(mesh(boxG(0.95, 0.07, 0.07), woodD, 0, 1.42, -0.9));
  bunk.add(mesh(boxG(0.95, 0.07, 0.07), woodD, 0, 1.42, 0.9));
  P.add(bunk);

  // lockers on the right, tilted against the wall
  const lockers = new THREE.Group();
  lockers.position.set(1.98, 0, -0.5);
  lockers.rotation.set(0, -0.6, -0.28);
  const lockerCols = [0x2f8f9a, 0xcf4b3e, 0xe7b23c];
  lockerCols.forEach((col, i) => {
    const x = (i - 1) * 0.4;
    lockers.add(mesh(boxG(0.36, 1.05, 0.42), std(col, { rough: 0.6 }), x, 0.62, 0));
    lockers.add(mesh(boxG(0.3, 0.86, 0.04), std(col, { rough: 0.5, emissive: col, emissiveIntensity: 0.12 }), x, 0.64, 0.225));
    lockers.add(mesh(boxG(0.05, 0.14, 0.06), std(0xf1ead8, { rough: 0.5 }), x + 0.09, 0.66, 0.26));
    lockers.add(mesh(boxG(0.36, 0.06, 0.42), std(0xd9d2c2, { rough: 0.6 }), x, 1.18, 0));
  });
  P.add(lockers);

  // diner table + stools
  const table = new THREE.Group();
  table.position.set(1.52, 0, -2.62);
  table.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 36), std(0xcf8f42, { rough: 0.5, metal: 0.15 }), 0, 0.86, 0));
  table.add(mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 24), std(0x7e858e, { rough: 0.35, metal: 0.65 }), 0, 0.03, 0));
  table.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 14), std(0x8d949d, { rough: 0.35, metal: 0.65 }), 0, 0.44, 0));
  table.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 16), std(0x2f8f5f, { rough: 0.3, emissive: 0x164f30, emissiveIntensity: 0.3 }), -0.18, 1.04, -0.05));
  table.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.08, 12), std(0xf2efe4, { rough: 0.5 }), -0.18, 1.23, -0.05));
  table.add(mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.13, 16), std(0xf4f0e4, { rough: 0.5 }), 0.12, 0.96, 0.12));
  table.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.025, 24), std(0xf5efe0, { rough: 0.6 }), 0.14, 0.905, 0.1));
  P.add(table);
  for (const [sx, sz] of [[0.95, -2.3], [2.0, -1.92]] as const) {
    const st = new THREE.Group();
    st.position.set(sx, 0, sz);
    st.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.1, 24), std(0xd04434, { rough: 0.5 }), 0, 0.6, 0));
    st.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 12), std(0x8d949d, { rough: 0.35, metal: 0.65 }), 0, 0.29, 0));
    st.add(mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 20), std(0x8d949d, { rough: 0.35, metal: 0.65 }), 0, 0.03, 0));
    P.add(st);
  }

  // portholes on the tube wall (right side) showing bright sea
  const addPorthole = (angleDeg: number, z: number, r = 0.25) => {
    const a = (angleDeg * Math.PI) / 180;
    const g = new THREE.Group();
    const rr = R - 0.1;
    g.position.set(Math.cos(a) * rr, CY + Math.sin(a) * rr, z);
    g.lookAt(0, CY, z);
    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(r, 32),
      new THREE.MeshBasicMaterial({ map: tex.oceanView, color: new THREE.Color(1.3, 1.25, 1.12) }),
    );
    glass.position.z = 0.01;
    g.add(glass);
    g.add(mesh(new THREE.TorusGeometry(r + 0.025, 0.07, 10, 36), std(0x4c6fc0, { rough: 0.4, metal: 0.45 }), 0, 0, 0.035, false));
    g.add(mesh(new THREE.TorusGeometry(r + 0.105, 0.03, 8, 36), std(0xe1e6f0, { rough: 0.45, metal: 0.3 }), 0, 0, 0.02, false));
    P.add(g);
  };
  addPorthole(36, -2.95);
  addPorthole(24, -1.05);
  addPorthole(134, 0.15, 0.22);

  // pendant lamps
  const lampPositions: Array<[number, number]> = [[0, -2.35], [0.1, -0.55], [-0.05, 1.15]];
  for (const [lx, lz] of lampPositions) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), std(0x4b3a2a, { rough: 0.6 }), 0, 3.74, 0, false));
    lamp.add(mesh(new THREE.ConeGeometry(0.3, 0.3, 28, 1, true), std(0xcf4b3c, { rough: 0.5, side: THREE.DoubleSide, emissive: 0x5a1c14, emissiveIntensity: 0.4 }), 0, 3.38, 0, false));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.5, 1.02) }));
    bulb.position.set(0, 3.27, 0);
    lamp.add(bulb);
    P.add(lamp);
  }

  // ceiling pipes
  for (const [px, py, col] of [[-0.98, 3.7, 0xb06a2a], [0.98, 3.7, 0x3d7f9a], [0.82, 3.78, 0xd9c9a2]] as const) {
    const pipe = mesh(new THREE.CylinderGeometry(0.05, 0.05, 7.4, 12), std(col, { rough: 0.45, metal: 0.35 }), px, py, -0.05);
    pipe.rotation.x = Math.PI / 2;
    P.add(pipe);
  }

  // ---- characters ----
  const hero = makeCard(tex, G, 'hero_talk');
  const crew = {
    developer: makeCard(tex, G, 'crew_developer_0'),
    designer: makeCard(tex, G, 'crew_designer_0'),
    manager: makeCard(tex, G, 'crew_manager_0'),
    analyst: makeCard(tex, G, 'crew_analyst_0'),
  };

  // ---- lights ----
  G.add(new THREE.AmbientLight(0xffcf96, 0.42));
  const key = new THREE.DirectionalLight(0xfff0d8, 1.65);
  key.position.set(1.9, 4.6, 4.8);
  key.target.position.set(0, 1.1, -2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4.5;
  key.shadow.camera.bottom = -4.5;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 20;
  key.shadow.bias = -0.0009;
  G.add(key);
  G.add(key.target);
  const p1 = new THREE.PointLight(0xffc27a, 11, 9, 2);
  p1.position.set(-0.3, 3.1, -2.3);
  G.add(p1);
  const p2 = new THREE.PointLight(0xffc98a, 8, 9, 2);
  p2.position.set(0.35, 3.1, -0.4);
  G.add(p2);
  const exitLight = new THREE.PointLight(0xcfe6ff, 0, 9, 2);
  exitLight.position.set(0, 1.8, -4.9);
  G.add(exitLight);

  return { group: G, props: P, hero, crew, doorPivot, wheel, impact, exitLight };
}

// ------------------------------------------------------------------ stage
export type Stage = {
  root: THREE.Group;
  update: (f: number, cam: THREE.PerspectiveCamera) => FrameLook;
};

export function buildStage(tex: TexPack): Stage {
  const root = new THREE.Group();
  const ext = buildExterior(tex);
  const int = buildInterior(tex);
  root.add(ext.group);
  root.add(int.group);

  const crewPos: Record<(typeof CREW_NAMES)[number], { x: number; z: number; h: number; ph: number }> = {
    developer: { x: 0.98, z: -1.18, h: 1.56, ph: 0.0 },
    designer: { x: -1.02, z: -1.55, h: 1.56, ph: 1.7 },
    manager: { x: 0.42, z: -2.62, h: 1.44, ph: 3.1 },
    analyst: { x: -1.42, z: -2.72, h: 1.42, ph: 4.4 },
  };

  const setCam = (
    cam: THREE.PerspectiveCamera,
    px: number,
    py: number,
    pz: number,
    tx: number,
    ty: number,
    tz: number,
    fov: number,
    roll: number,
  ) => {
    cam.position.set(px, py, pz);
    cam.up.set(0, 1, 0);
    cam.lookAt(tx, ty, tz);
    cam.rotateZ(roll);
    if (Math.abs(cam.fov - fov) > 1e-4) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
    return { dist: Math.hypot(px - tx, py - ty, pz - tz), ux: (tx - px) / Math.hypot(px - tx, py - ty, pz - tz), uy: (ty - py) / Math.hypot(px - tx, py - ty, pz - tz), uz: (tz - pz) / Math.hypot(px - tx, py - ty, pz - tz) };
  };

  const update = (f: number, cam: THREE.PerspectiveCamera): FrameLook => {
    const isExt = f < 100 || (f >= 191 && f < 245);
    ext.group.visible = isExt;
    int.group.visible = !isExt;
    int.props.visible = f >= 100 && f < 191;
    int.impact.visible = false;
    int.exitLight.intensity = 8;
    ext.gull1.position.x = -2.45 + 0.55 * Math.sin(f * 0.014);
    ext.gull1.position.y = 5.3 + 0.14 * Math.sin(f * 0.035);
    ext.gull1.scale.set(0.62, 0.62 * (0.72 + 0.28 * Math.abs(Math.sin(f * 0.42 + 0.4))), 1);
    ext.gull2.position.x = 2.75 + 0.4 * Math.sin(f * 0.018 + 1.2);
    ext.gull2.position.y = 4.45 + 0.1 * Math.sin(f * 0.04 + 0.8);
    ext.gull2.scale.set(0.46, 0.46 * (0.72 + 0.28 * Math.abs(Math.sin(f * 0.5 + 1.6))), 1);

    // ============ SHOT 1 : exterior wide push-in ============
    if (f < 100) {
      const t = f / 100;
      const e = easeInOut(t);
      const px = lerp(0.6, 0.28, e);
      const py = lerp(2.95, 2.58, e);
      const pz = lerp(12.85, 11.25, e) - 0.2 * (1 - easeOutCubic(f / 6));
      const c = setCam(cam, px, py, pz, lerp(0.18, 0.08, e), 2.3, 0, 38, 0.006 * Math.sin(f * 0.05));

      // hero performance
      let key = 'hero_smug';
      let lean = -0.035 + 0.014 * Math.sin(f * 0.12);
      let jump = 0.012 * Math.abs(Math.sin(f * 0.14));
      if (f >= 34 && f < 64) {
        key = 'hero_talk';
        lean = 0.04 * Math.sin((f - 34) * 0.3);
        jump = 0.03 * Math.abs(Math.sin((f - 34) * 0.62));
      } else if (f >= 64 && f < 75) {
        key = 'hero_point';
        lean = -0.075;
        jump = 0.04 * Math.abs(Math.sin((f - 64) * 0.5));
      } else if (f >= 75) {
        const u = (f - 75) / 12;
        key = 'hero_smug';
        jump = u < 1 ? 0.24 * Math.sin(Math.PI * u) : 0;
        lean = 0.02 + 0.07 * Math.sin(Math.PI * clamp01(u));
      }
      setCard(ext.hero, tex[key], 0.85, 0.92, 3.12, { lean, jump, yaw: -0.06 });
      ext.wheel.rotation.z = 0.025 * Math.sin(f * 0.09);
      ext.needle.rotation.z = -4.47 + 0.06 * Math.sin(f * 0.11 + 0.4);
      return { light: 'day', focus: c.dist, cInf: 1.7, bloom: 0.55 };
    }

    // ============ SHOT 2 : interior "it's a home" ============
    if (f < 191) {
      const t = (f - 100) / 91;
      const e = easeInOut(t);
      const px = lerp(0.16, -0.1, e);
      const py = lerp(1.88, 1.82, e) + 0.012 * Math.sin(f * 0.08);
      const pz = lerp(3.62, 3.22, e) + 0.22 * (1 - easeOutCubic((f - 100) / 5));
      const tx = lerp(0.02, -0.04, e);
      const c = setCam(cam, px, py, pz, tx, 1.36, -2.6, 56, 0.004 * Math.sin(f * 0.06));
      cam.rotation.z += 0.006 * Math.sin(f * 0.11);

      let key = 'hero_happy';
      let lean = 0.03 * Math.sin((f - 100) * 0.16);
      let jump = 0.02 + 0.02 * Math.abs(Math.sin((f - 100) * 0.22));
      if (f >= 126 && f < 152) {
        key = 'hero_talk';
        lean = 0.045 * Math.sin((f - 126) * 0.3);
        jump = 0.035 * Math.abs(Math.sin((f - 126) * 0.6));
      } else if (f >= 152 && f < 172) {
        key = 'hero_smug';
        lean = -0.03;
      } else if (f >= 172) {
        const u = (f - 172) / 12;
        key = 'hero_happy';
        lean = 0.05 * Math.sin((f - 172) * 0.25);
        jump = u < 1 ? 0.2 * Math.sin(Math.PI * u) : 0.03 * Math.abs(Math.sin(f * 0.3));
      }
      setCard(int.hero, tex[key], -0.25, -0.65, 1.8, { lean, jump, yaw: 0.05 });

      for (const name of CREW_NAMES) {
        const p = crewPos[name];
        const step = Math.floor((f + p.ph * 9) / 6) % 4;
        const tt = tex[`crew_${name}_${step}`];
        const bob = 0.03 + 0.055 * Math.abs(Math.sin((f + p.ph * 10) * 0.3));
        const sway = 0.085 * Math.sin((f + p.ph * 10) * 0.21);
        setCard(int.crew[name], tt, p.x, p.z, p.h, { jump: bob, lean: sway, yaw: p.x > 0.4 ? -0.14 : 0.14 });
      }
      int.doorPivot.rotation.y = 0;
      int.wheel.rotation.z = 0.02 * Math.sin(f * 0.07);
      return { light: 'golden', focus: Math.max(1.2, c.dist), cInf: 3.4, bloom: 0.62 };
    }

    // ============ SHOT 3 : exterior closer, wheel spins ============
    if (f < 245) {
      const t = (f - 191) / 54;
      const e = easeInOut(t);
      const px = lerp(1.55, 1.15, e);
      const py = lerp(1.98, 2.12, e);
      const pz = lerp(9.15, 8.25, e) - 0.5 * (1 - easeOutCubic((f - 191) / 5));
      const c = setCam(cam, px, py, pz, lerp(-0.1, -0.22, e), lerp(2.28, 2.34, e), 0.0, 38, 0.024 - 0.008 * e);
      cam.rotation.z += 0.004 * Math.sin(f * 0.3);

      let key = 'hero_point';
      let lean = -0.06 + 0.03 * Math.sin((f - 191) * 0.3);
      let jump = 0.025 * Math.abs(Math.sin((f - 191) * 0.42));
      if (f >= 206 && f < 232) {
        key = 'hero_talk';
        lean = 0.03 * Math.sin((f - 206) * 0.32);
        jump = 0.04 * Math.abs(Math.sin((f - 206) * 0.62));
      } else if (f >= 232) {
        key = 'hero_point';
        lean = -0.045;
        jump = 0.02 * Math.abs(Math.sin((f - 232) * 0.6));
      }
      setCard(ext.hero, tex[key], 0.72, 1.2, 2.56, { lean, jump, yaw: -0.18 });

      const u = clamp01((f - 194) / 44);
      ext.wheel.rotation.z = -TAU * 2.15 * easeOutCubic(u);
      ext.needle.rotation.z = -4.47 + 1.55 * smooth(0, 1, u) + 0.07 * Math.sin(f * 2.3) * u;
      return { light: 'day', focus: c.dist, cInf: 2.4, bloom: 0.72 };
    }

    // ============ SHOT 4 : interior, hatch slams shut ============
    const t = (f - 245) / 55;
    const e = easeInOut(t);
    const k = f - 247; // frames since the clunk
    const shake = k >= 0 ? Math.exp(-k * 0.3) : 0;
    const sx = 0.085 * shake * Math.sin(k * 2.7 + 0.4);
    const sy = 0.07 * shake * Math.cos(k * 3.5 + 0.2);
    const px = lerp(0.08, 0.0, e) + sx + 0.22 * (1 - easeOutCubic((f - 245) / 4));
    const py = lerp(1.88, 1.8, e) + sy;
    const pz = lerp(3.0, 2.64, e);
    const c = setCam(cam, px, py, pz, 0.02 + sx * 0.4, 1.45 + sy * 0.4, -3.2, 56 + 1.6 * shake, 0.012 * shake * Math.sin(k * 3.1 + 0.3));

    // door slam
    const openRaw = Math.pow(1 - clamp01((f - 244.2) / 3.2), 1.6);
    let doorAng = 1.5 * openRaw;
    if (f >= 247) doorAng = -0.045 * Math.exp(-(f - 247) * 0.42) * Math.sin((f - 247) * 1.85);
    int.doorPivot.rotation.y = doorAng;
    // wheel spins inside after the clunk
    const wu = clamp01((f - 249) / 34);
    int.wheel.rotation.z = -TAU * 1.9 * easeOutCubic(wu);

    // impact ring
    if (f >= 247 && f < 257) {
      const tu = (f - 247) / 10;
      int.impact.visible = true;
      int.impact.scale.setScalar(0.5 + 3.0 * easeOutCubic(tu));
      (int.impact.material as THREE.MeshBasicMaterial).opacity = 0.9 * Math.pow(1 - tu, 1.5);
    }

    // exit light while the door is still open
    int.exitLight.intensity = 26 * openRaw + 14 * (k >= 0 ? Math.exp(-k * 0.35) : 0);

    // hero
    let key = 'hero_smug';
    let lean = 0.0;
    let jump = 0.012 * Math.abs(Math.sin(f * 0.3));
    if (k >= 0 && k < 14) {
      key = 'hero_shock';
      jump = 0.28 * Math.exp(-Math.max(0, k - 1) * 0.36) * Math.min(1, k / 2);
      lean = 0.1 * Math.exp(-k * 0.18) * Math.sin(k * 0.5 + 0.2);
    } else if (f >= 260 && f < 275) {
      key = 'hero_talk';
      lean = 0.03 * Math.sin((f - 260) * 0.4);
      jump = 0.03 * Math.abs(Math.sin((f - 260) * 0.7));
    } else if (f >= 275) {
      key = 'hero_smug';
      lean = -0.02;
    }
    setCard(int.hero, tex[key], -0.72, -1.0, 1.78, { lean, jump, yaw: 0.12 });

    // crew celebrating
    const pos4: Record<(typeof CREW_NAMES)[number], { x: number; z: number; h: number; ph: number }> = {
      developer: { x: 0.78, z: -1.45, h: 1.58, ph: 0.4 },
      designer: { x: 1.9, z: -2.6, h: 1.42, ph: 2.1 },
      manager: { x: 0.2, z: -2.75, h: 1.38, ph: 3.4 },
      analyst: { x: 1.32, z: -2.65, h: 1.4, ph: 5.0 },
    };
    for (const name of CREW_NAMES) {
      const p = pos4[name];
      const shown = name === 'developer' || name === 'analyst';
      const step = Math.floor((f + p.ph * 9) / 6) % 4;
      const tt = tex[`crew_${name}_${step}`];
      const hop = k >= 0 ? 0.2 * Math.exp(-k * 0.28) * Math.abs(Math.sin(k * 0.95 + p.ph)) : 0;
      const bob = 0.03 + 0.05 * Math.abs(Math.sin((f + p.ph * 10) * 0.3)) + hop;
      const sway = 0.075 * Math.sin((f + p.ph * 10) * 0.21) + 0.05 * shake * Math.sin(k * 1.6 + p.ph);
      setCard(int.crew[name], tt, p.x, p.z, p.h, { jump: bob, lean: sway, yaw: p.x > 0 ? -0.12 : 0.12, visible: shown });
    }
    return { light: 'golden', focus: Math.max(1.5, c.dist), cInf: 3.2, bloom: 0.7 };
  };

  return { root, update };
}

export { CREW_NAMES };
