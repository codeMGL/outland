"use strict";
const T = THREE,
  $ = (id) => document.getElementById(id),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(61, 1, 0.1, 1600);
const renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
onresize = resize;
resize();
const { sin, cos, PI, abs, hypot, min, max } = Math,
  tau = 2 * PI,
  clamp = (n, a, b) => max(a, min(b, n));
let seed = 57;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const range = (n) => (rand() - 0.5) * 2 * n;
scene.fog = new T.FogExp2(0xffdbac, 0.0038);
scene.add(new T.HemisphereLight(0xfff6e5, 0xffbb99, 1.85));
const sun = new T.DirectionalLight(0xffedd0, 2.1);
sun.position.set(-80, 100, -45);
scene.add(sun);
const sky = new T.Mesh(
  new T.SphereGeometry(1100, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader:
      "varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;void main(){
 vec3 d=normalize(v);
 float r=distance(d,normalize(vec3(-.33,.245,-1.)));
 vec3 c=mix(vec3(1.,.86,.68),vec3(.12,.64,.89),smoothstep(-.08,.46,d.y));
 c+=vec3(.98,.56,.22)*(.22*exp(-r*4.)+.42*exp(-r*15.));
 gl_FragColor=vec4(mix(c,vec3(1.,1.,.86),1.-smoothstep(.064,.066,r)),1.);
}`,
  }),
);
scene.add(sky);
const cube = new T.BoxGeometry(),
  round = new T.CylinderGeometry(0.5, 0.5, 1, 14),
  rock = new T.CylinderGeometry(0.39, 0.5, 1, 8),
  flat = new T.CylinderGeometry(0.5, 0.5, 1, 8);
const world = new T.Group(),
  mats = new Map();
function piece(
  parent,
  color,
  x,
  y,
  z,
  w,
  h,
  d,
  geo = cube,
  rot = 0,
  lit = true,
) {
  const key = color + "-" + lit;
  if (!mats.has(key))
    mats.set(
      key,
      lit
        ? new T.MeshStandardMaterial({ color, flatShading: true })
        : new T.MeshBasicMaterial({ color }),
    );
  const m = new T.Mesh(geo, mats.get(key));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.y = rot;
  parent.add(m);
  return m;
}
const block = (...args) => piece(world, ...args);
const roads = [-260, 0, 260],
  cross = [-310, -155, 140, 310];
block(0xe4a15e, 0, -0.12, 0, 1300, 0.24, 1300);
function road(v, offset) {
  function strip(c, x, y, z, w, l) {
    block(
      c,
      v ? offset + x : z,
      y,
      v ? z : offset + x,
      v ? w : l,
      0.009,
      v ? l : w,
    );
  }
  strip(0xb67850, 0, 0.005, 0, 15, 1000);
  strip(0x484248, 0, v ? 0.022 : 0.035, 0, 12, 1000);
  for (let s of [-1, 1]) {
    strip(0xe4cfa8, 5.55 * s, 0.044, 0, 0.13, 1000);
    for (let z = -500; z < 500; z += 9)
      strip(0xe6a43b, 0.16 * s, 0.048, z, 0.115, 5);
  }
}
roads.forEach((x) => road(true, x));
cross.forEach((z) => road(false, z));
const obstacles = [];
function mesa(x, z, w, h) {
  obstacles.push({ x, z, r: w * 0.44 });
  let a = rand() * PI,
    y = 0;
  for (const [color, f] of [
    [0xb85535, 0.28],
    [0xcf6840, 0.22],
    [0x9d402e, 0.08],
    [0xc25733, 0.28],
    [0xe58045, 0.09],
    [0xffab5b, 0.05],
  ]) {
    block(
      color,
      x,
      y + (h * f) / 2,
      z,
      w,
      h * f,
      w * 0.88,
      y === 0 ? rock : flat,
      a,
    );
    y += h * f;
    w *= y === h * 0.28 ? 0.78 : 0.97;
  }
  for (let j = 0; j < 7; j++) {
    let t = rand() * tau;
    block(
      0xb85130,
      x + cos(t) * w * 0.45,
      h * 0.24,
      z + sin(t) * w * 0.4,
      w * 0.35,
      h * (0.45 + rand() * 0.65),
      w * 0.34,
      rock,
      t,
    );
  }
}
for (let j = 0; j < 95; j++) {
  const t = (tau * j) / 95,
    r = 510 + rand() * 120;
  mesa(r * sin(t), r * cos(t), 50 + rand() * 105, 35 + rand() * 105);
}

const clear = (x, z, r) =>
  roads.every((a) => abs(a - x) > r) && cross.every((a) => abs(a - z) > r);
for (let j = 0; j < 68; j++) {
  const x = range(435),
    z = range(435),
    w = 16 + rand() * 53;
  if (clear(x, z, w * 0.55 + 9) && hypot(x, z) > 105)
    mesa(x, z, w, 10 + rand() * 49);
}
mesa(-61, -76, 53, 34);
mesa(-83, -94, 44, 47);
mesa(86, -130, 66, 55);
for (let j = 0; j < 56; j++) {
  const t = rand() * tau;
  for (let k = 0; k < 6; k++)
    block(
      0xfff9e9,
      260 * sin(t) + range(26),
      32 + sin(t * 12) * 14 + range(3),
      260 * cos(t) + range(9),
      25 + rand() * 35,
      2 + rand() * 6,
      19,
      flat,
      0,
      false,
    ).material.fog = false;
}
function cactus(x, z, s) {
  const green = 0x42774b;
  block(green, x, 1.3 * s, z, 0.43 * s, 2.6 * s, 0.45 * s, flat);
  for (let i of [-1, 1]) {
    const y = (1.03 + i * 0.26) * s;
    block(green, x + i * 0.37 * s, y, z, 0.77 * s, 0.29 * s, 0.26 * s);
    block(
      green,
      x + i * 0.69 * s,
      y + 0.37 * s,
      z,
      0.28 * s,
      0.98 * s,
      0.27 * s,
      flat,
    );
  }
  block(0xb87544, x + 0.7 * s, 0.009, z + 0.4 * s, 2 * s, 0.01, s, flat, -0.5);
}
cactus(-9, -7, 1.45);
cactus(11, -16, 1.9);
for (let j = 0; j < 4200; j++) {
  let x = range(440),
    z = range(440);
  if (j < 600) {
    x = range(42);
    z = range(95);
  }
  if (!clear(x, z, 7.7)) continue;
  if (j % 8 === 0) cactus(x, z, 0.44 + rand() * 1.5);
  else if (j % 3 === 0) {
    for (let i = -1; i <= 1; i++)
      block(
        0xa3672a,
        x + i * 0.17,
        0.24,
        z,
        0.12,
        0.4 + rand() * 0.5,
        0.12,
      ).rotation.z = -i * 0.6;
  } else
    block(
      j % 2 ? 0xc47843 : 0xf2bc73,
      x,
      0.025,
      z,
      0.18 + rand() * 1.4,
      rand() ** 5 * 0.75 + 0.02,
      0.65,
      rock,
      rand() * 3,
    );
}
for (let z = -435; z < 435; z += 30) {
  block(0x653e2c, 9, 4, z, 0.24, 8, 0.25);
  block(0x58372a, 9, 7.55, z, 3, 0.18, 0.22);
  block(0xb47245, 12, 0.02, z + 1.5, 7, 0.01, 0.23, cube, -0.46);
  for (let x of [7.73, 10.27]) {
    block(0x30292b, x, 7.8, z, 0.15, 0.45, 0.15);
    for (let j = 0; j < 6; j++) {
      const sag = (t) => 0.14 * (t - 3) ** 2;
      block(
        0x322c34,
        x,
        6.65 + (sag(j) + sag(j + 1)) / 2,
        z + 5 * j + 2.5,
        0.047,
        0.047,
        5.1,
      ).rotation.x = -Math.atan((sag(j + 1) - sag(j)) / 5);
    }
  }
}
// Roadside fuel stops
for (let x of roads)
  for (let z of cross) {
    block(0xb99c7e, x - 24, 0.02, z + 22, 26, 0.05, 23);
    block(0xf8dfb2, x - 31, 2, z + 22, 7, 4, 19);
    block(0x23505b, x - 27.4, 2, z + 22, 0.3, 2, 15);
    obstacles.push({ x: x - 31, z: z + 22, r: 6 });
    for (let s of [-5, 5]) {
      block(0xf3ebd7, x - 18, 2.6, z + 22 + s, 0.42, 5, 0.42);
      block(0xe44923, x - 18, 1, z + 22 + s, 1, 2, 1.2);
    }
    block(0xe3381f, x - 18, 5, z + 22, 10, 0.72, 18);
    block(0xffe6aa, x - 18, 5.4, z + 22, 10, 0.22, 18);
  }
// Each ramp can be approached from either end.
const ramps = [
  [0, -40],
  [0, 77],
  [260, 34],
  [-260, -90],
  [-260, 228],
  [260, -224],
  [110, 140, true],
  [-124, -155, true],
  [142, -310, true],
  [-135, 310, true],
].map(([x, z, across = false]) => ({ x, z, across }));
const slope = 0.4,
  incline = Math.atan(slope);
for (const { x, z, across } of ramps) {
  const base = new T.Group();
  base.position.set(x, 0, z);
  base.rotation.y = across ? PI / 2 : 0;
  for (const side of [-1, 1]) {
    const deck = new T.Group();
    base.add(deck);
    deck.position.set(0, 2.06, side * 5);
    deck.rotation.y = side < 0 ? PI : 0;
    deck.rotation.order = "YXZ";
    deck.rotation.x = incline;
    piece(deck, 0x263344, 0, -0.12, 0, 8, 0.24, 10.78);
    for (const s of [-1, 1]) {
      piece(deck, 0xff6821, 3.7 * s, 0.02, 0, 0.58, 0.07, 10.78);
      for (let j = -4; j <= 4; j += 2)
        piece(deck, 0xfff8cb, 3.7 * s, 0.07, j, 0.61, 0.03, 0.8);
      for (let j = -3; j <= 3; j += 3)
        piece(
          deck,
          0x52ffff,
          1.35 * s,
          0.035,
          j,
          3.12,
          0.05,
          0.79,
          cube,
          -s * 0.5,
          false,
        );
      for (let j = 1; j <= 9; j += 2)
        piece(
          base,
          0x342e32,
          3.6 * s,
          (10 - j) * 0.2,
          j * side,
          0.25,
          (10 - j) * 0.4,
          0.28,
        );
    }
  }
  base.updateMatrixWorld();
  for (const m of [
    ...base.children,
    ...base.children.flatMap((c) => c.children),
  ])
    if (m.isMesh) world.attach(m);
}
// Batch static geometry by material.
const batches = new Map();
for (const m of world.children) {
  const id = m.geometry.uuid + m.material.uuid;
  if (!batches.has(id)) batches.set(id, []);
  batches.get(id).push(m);
}
for (const list of batches.values()) {
  const mesh = new T.InstancedMesh(
    list[0].geometry,
    list[0].material,
    list.length,
  );
  list.forEach((m, i) => {
    m.updateMatrix();
    mesh.setMatrixAt(i, m.matrix);
  });
  scene.add(mesh);
}
world.clear();
function car(enemy) {
  const g = new T.Group(),
    paint = enemy ? 0x383740 : 0xff5108,
    black = 0x171820;
  const p = (...a) => piece(g, ...a);
  p(
    0x292023,
    0,
    0.071,
    0.04,
    4.2,
    0.015,
    6.12,
    flat,
    PI / 8,
  ).material.transparent = true;
  g.children[0].material.opacity = 0.54;
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      p(black, s * 1.21, 0.56, t * 1.87, 1.12, 0.52, 1.12, round).rotation.z =
        PI / 2;
      p(
        0x655956,
        s * 1.48,
        0.56,
        t * 1.87,
        0.65,
        0.04,
        0.65,
        round,
      ).rotation.z = PI / 2;
      p(paint, s * 1.24, 1.06, t * 1.65, 0.43, 0.31, 1.52);
    }
  p(black, 0, 0.65, 0, 2.52, 0.62, 5.27);
  p(paint, 0, 1.04, 0, 2.62, 0.55, 5.22);
  p(0x182637, 0, 1.56, 0.16, 2.26, 0.68, 2.54, rock);
  p(paint, 0, 1.93, 0.19, 2.02, 0.15, 1.67);
  for (let s of [-1, 1]) {
    p(paint, s * 1.03, 1.61, 1.22, 0.19, 0.15, 1.05).rotation.x = 0.69;
    p(black, s * 1.37, 1.43, -0.64, 0.42, 0.18, 0.24);
    for (let [y, z, d] of [
      [1.33, 2.09, 1.05],
      [2.015, 0.19, 1.66],
      [1.33, -2, 1.21],
    ])
      p(black, s * 0.27, y, z, 0.4, 0.016, d);
    p(black, s * 0.94, 1.46, 2.27, 0.1, 0.4, 0.24);
    p(0x514b44, s * 0.83, 0.39, 2.65, 0.34, 0.34, 0.33, round).rotation.x =
      PI / 2;
    p(black, s * 0.83, 0.39, 2.83, 0.24, 0.02, 0.24, round).rotation.x = PI / 2;
    for (let j = 0; j < 3; j++)
      p(
        0xff2812,
        s * (0.63 + j * 0.23),
        0.99,
        2.684,
        0.16,
        0.246,
        0.05,
        cube,
        0,
        false,
      );
    p(0xfff6b3, s * 0.85, 1, -2.62, 0.69, 0.22, 0.07);
  }
  for (let j = 0; j < 5; j++)
    p(black, 0, 1.88 - j * 0.115, 1.01 + j * 0.15, 1.93, 0.07, 0.22);
  p(black, 0, 1.68, 2.31, 2.88, 0.11, 0.41);
  p(black, 0, 0.99, 2.62, 2.51, 0.39, 0.09);
  p(0x696469, 0, 0.69, 2.65, 2.65, 0.116, 0.18);
  p(0xffd387, 0, 0.954, 2.69, 0.55, 0.23, 0.04);
  if (enemy) {
    p(0xcf2e24, 0, 2.24, 0, 1, 0.48, 0.9);
    p(black, 0, 2.32, -1, 0.21, 0.23, 1.6);
  }
  scene.add(g);
  return g;
}

const player = car(false),
  pos = player.position,
  keys = new Set();
// Twin autocannon. Aim in the car's local frame, including during rolls.
const turret = new T.Group();
player.add(turret);
turret.position.set(0, 2.4, 0.15);
piece(player, 0x151b26, 0, 2.1, 0.15, 1.22, 0.19, 1.22, round);
piece(turret, 0x36404c, 0, 0, 0, 1.12, 0.52, 1.08);
piece(turret, 0x141b27, 0, 0.26, 0, 0.68, 0.14, 0.82);
piece(turret, 0x5efaff, 0, 0.05, 0.55, 0.49, 0.09, 0.04, cube, 0, false);
const muzzles = [-1, 1].map((s) => {
  piece(turret, 0xff6216, s * 0.54, 0, 0, 0.18, 0.55, 1.15);
  const gun = new T.Group();
  turret.add(gun);
  gun.position.set(s * 0.41, 0.05, 0);
  for (const [z, r, len, c] of [
    [-1.42, 0.24, 2.25, 0x171e27],
    [-0.91, 0.37, 0.76, 0x586371],
    [-2.45, 0.34, 0.48, 0x263344],
    [-2.3, 0.36, 0.1, 0xff8127],
  ]) {
    piece(gun, c, 0, 0, z, r, len, r, round).rotation.x = PI / 2;
  }
  return gun;
});
const enemies = [
  [0, -69],
  [73, -155],
  [-215, -155],
  [260, -242],
  [-260, 10],
  [125, 140],
  [-76, 310],
  [260, 248],
  [-97, -155],
  [0, -258],
  [172, -310],
  [-260, -301],
  [0, 110],
  [-220, 140],
  [260, -25],
  [110, 310],
].map(([x, z]) => {
  const g = car(true);
  return { g, p: g.position, x, z, hp: 5 };
});
const total = enemies.length;
const rig = car(true);
rig.scale.setScalar(2.35);
for (const side of [-1, 1]) {
  piece(rig, 0x9d1c19, side * 1.22, 1.43, 0, 0.51, 0.69, 4.7);
  piece(rig, 0x252731, side * 1.2, 2.1, 1.72, 0.31, 2.1, 0.31, round);
  piece(
    rig,
    0xff5620,
    side * 1.2,
    3.15,
    1.72,
    0.33,
    0.13,
    0.33,
    round,
    0,
    false,
  );
  piece(rig, 0x282e39, side * 0.73, 2.52, -1.47, 0.53, 0.53, 3.36);
  piece(
    rig,
    0xff4715,
    side * 0.73,
    2.52,
    -3.16,
    0.33,
    0.33,
    0.05,
    cube,
    0,
    false,
  );
}
piece(rig, 0x484753, 0, 0.79, -2.82, 3.44, 1.21, 0.39).rotation.x = 0.29;
for (let i = -3; i <= 3; i++)
  piece(rig, 0xff9920, i * 0.44, 0.79, -3.08, 0.21, 0.98, 0.08).rotation.z =
    -0.33;
const boss = { g: rig, p: rig.position, maxHP: 90, name: "Ironjaw" };
function miniBoss(name, color, scale, maxHP, ram) {
  const g = car(true);
  g.scale.setScalar(scale);
  for (const s of [-1, 1]) {
    piece(g, color, 1.31 * s, 1.34, 0, 0.38, 0.63, 4.52);
    piece(g, color, 0.72 * s, 2.1, 0, 0.19, 0.3, 1.93);
    if (ram) {
      piece(g, 0x35384a, 1.25 * s, 1.7, -1.7, 0.45, 1.35, 0.48).rotation.x =
        0.32;
      piece(g, color, 1.25 * s, 2.4, -1.48, 0.46, 0.17, 0.5);
    } else {
      piece(g, 0x222930, 0.72 * s, 2.42, -0.9, 0.46, 0.47, 2.43);
      piece(g, color, 0.72 * s, 2.42, -2.14, 0.36, 0.33, 0.06, cube, 0, false);
    }
  }
  if (ram) {
    piece(g, color, 0, 0.88, -2.86, 3.54, 1.28, 0.45).rotation.x = 0.36;
    for (let i = -3; i <= 3; i++)
      piece(g, 0x1c2030, i * 0.46, 0.92, -3.15, 0.22, 1, 0.12).rotation.z =
        0.38;
  }
  return { name, g, p: g.position, maxHP };
}
const viper = miniBoss("Viper", 0x10eacb, 1.37, 30, false);
const bull = miniBoss("Bulldozer", 0xffb211, 1.7, 48, true);
const waves = [
  { ids: [0, 1, 8, 9, 12], leader: viper },
  { ids: [2, 4, 10, 11, 13], leader: bull },
  { ids: [3, 5, 6, 7, 14, 15], leader: boss },
];
enemies.push(viper, bull, boss);
let wave, cleared;
function beginWave(index) {
  wave = index;
  cleared = 0;
  for (const id of waves[wave].ids) {
    const e = enemies[id];
    e.hp = 5;
    e.g.visible = true;
    e.next = time + 2;
  }
  if (index)
    flash(
      "WAVE " + (wave + 1) + "   •   " + waves[wave].ids.length + " RAIDERS",
    );
}
const warning = piece(
  scene,
  0xff301e,
  0,
  0.11,
  0,
  1,
  1,
  1,
  new T.RingGeometry(7.5, 8, 48),
  0,
  false,
);
warning.rotation.x = -PI / 2;
let xp, cash, barrel, rewardEnd, impact;
const level = () => min(6, 1 + Math.floor(xp / 150));
function reward(points, dollars, repair) {
  const before = level(),
    gain = min(100 - armor, repair);
  xp += points;
  cash += dollars;
  armor += gain;
  $("reward").textContent =
    "+" +
    points +
    " XP   +$" +
    dollars +
    (gain ? "   +" + gain + " ARMOR" : "") +
    (level() > before ? "   GUN UP" : "");
  rewardEnd = time + 2.2;
}
function summonBoss() {
  // Approach on the closest north-south highway, inside the world boundary.
  const x = roads.reduce((a, b) => (abs(a - pos.x) < abs(b - pos.x) ? a : b));
  const leader = waves[wave].leader;
  leader.p.set(x, 0, pos.z + (pos.z > 0 ? -78 : 78));
  leader.hp = leader.maxHP;
  leader.next = time + 2;
  leader.g.visible = true;
  flash(leader.name.toUpperCase() + " INBOUND");
}
function miniAttack(e, dir, d, dt) {
  if (e === viper) {
    if (time >= e.next && (e.burst || d < 55)) {
      if (!e.burst) e.burst = 3;
      e.next = time + (--e.burst ? 0.19 : 2.1);
      if (!flight && d < 60) {
        fire(e.p, pos, true);
        armor = max(0, armor - 7);
      }
    }
  } else if (e.charge) {
    if (time < e.launch) return;
    e.p.addScaledVector(e.charge, dt * 51);
    if (!e.hit && !flight && e.p.distanceTo(pos) < 6) {
      e.hit = true;
      armor = max(0, armor - 32);
      sound(97, 0.38);
      for (let j = 0; j < 20; j++) particle(pos, 0xff8421, 0.35, 6, 0.45);
    }
    if (time >= e.stop || abs(e.p.x) > 425 || abs(e.p.z) > 425) {
      e.charge = null;
      e.next = time + 1.5;
    }
  } else if (time >= e.next && d < 52) {
    e.charge = dir.clone();
    e.launch = time + 0.95;
    e.stop = e.launch + (d + 14) / 51;
    e.hit = false;
    sound(390, 0.45);
  }
}
function barrage() {
  if (impact) {
    if (time < impact) return;
    impact = 0;
    warning.visible = false;
    for (let i = 0; i < 38; i++)
      particle(warning.position, i % 2 ? 0xff6a00 : 0x35323a, 0.7, 12, 0.65);
    sound(100, 0.65, 0.14);
    if (!flight && pos.distanceTo(warning.position) < 8)
      armor = max(0, armor - 35);
  } else if (time > boss.next && boss.p.distanceTo(pos) < 85) {
    impact = time + 1.35;
    boss.next = time + (boss.hp < 45 ? 2.25 : 3);
    warning.position.set(pos.x, 0.12, pos.z);
    warning.visible = true;
    sound(780, 0.35);
  }
}
const effects = [],
  V = T.Vector3;
const shadow = player.children[0];
scene.attach(shadow);
const blimps = [
  [22, -106, 30, 0xfa5120],
  [-155, 66, 63, 0x15bdd4],
  [235, 216, 65, 0xffad00],
  [-210, -270, 64, 0xee3830],
].map(([x, z, y, color]) => {
  const g = new T.Group();
  scene.add(g);
  const hull = new T.SphereGeometry(1, 32, 20);
  piece(g, 0xffebbd, 0, 0, 0, 19, 6, 6, hull);
  for (const s of [-1, 1]) {
    const band = new T.SphereGeometry(
      1,
      32,
      6,
      0,
      tau,
      PI / 2 + s * 0.76 - 0.18,
      0.36,
    );
    piece(g, color, 0, 0, 0, 6.09, 19.1, 6.09, band).rotation.z = PI / 2;
    piece(g, color, -15, s * 4.7, 0, 5, 6, 0.45).rotation.z = s * 0.4;
    piece(g, color, -15, 0, s * 4.7, 5, 0.45, 6);
    piece(g, 0x182b3c, 1, -6.2, s * 1.14, 5.6, 1.1, 0.19);
  }
  piece(g, 0x263340, 1, -6.6, 0, 6, 2, 2.2);
  piece(g, color, 1, -7.55, 0, 5.6, 0.38, 2.3);
  // Painted insignia
  for (let i = -1; i <= 1; i++)
    piece(g, color, i * 2.35, 0, 0, 1.45, 3.6, 12.05).rotation.z = -0.34;
  return { g, x, y, z };
});
function floatBlimps() {
  blimps.forEach(({ g, x, y, z }, i) => {
    const t = time * 0.049 + i * 1.6;
    const radius = i ? 68 : 32;
    g.position.set(
      x + radius * sin(t),
      y + 1.6 * sin(time * 0.45 + i),
      z + 44 * (cos(t) - 1),
    );
    g.rotation.y = Math.atan2(44 * sin(t), radius * cos(t));
  });
}
let flight, riding, best;
function stunt(dt, boosting) {
  let pitch = 0,
    roll = 0;
  if (flight) {
    const f = flight;
    f.elapsed += dt;
    const t = min(1, f.elapsed / f.duration);
    pos.y = max(0, f.height + f.up * f.elapsed - 11 * f.elapsed ** 2);
    pitch = incline * (1 - 2 * t) * Math.sign(velocity);
    if (f.spin) roll = tau * t * t * (3 - 2 * t);
    if (t === 1) {
      const length = Math.round(hypot(pos.x - f.x, pos.z - f.z));
      best = max(best, length);
      const multiplier = f.spin ? 2 : 1;
      reward(50 * multiplier, 100 * multiplier, 15 * multiplier);
      flash((f.spin ? "BARREL ROLL" : "STUNT JUMP") + "  +" + length + " m");
      fuel = 100;
      flight = null;
      pitch = roll = pos.y = 0;
      sound(90, 0.22);
      for (let i = 0; i < 16; i++) particle(pos, 0xe4aa74, 0.35, 4, 0.34);
    }
  } else {
    const ramp = ramps.find(
      (r) =>
        abs(pos.x - r.x) < (r.across ? 10 : 4) &&
        abs(pos.z - r.z) < (r.across ? 4 : 10),
    );
    pos.y = 0;
    if (ramp) {
      const along = ramp.across ? pos.x - ramp.x : pos.z - ramp.z;
      const heading = ramp.across ? sin(yaw) : cos(yaw);
      pos.y = (10 - abs(along)) * slope;
      pitch = Math.atan(slope * Math.sign(along) * heading);
      const speed = abs(velocity * heading);
      if (riding?.ramp === ramp && riding.along * along <= 0 && speed > 10) {
        const up = 6 + speed * 0.28;
        flight = {
          elapsed: 0,
          x: pos.x,
          z: pos.z,
          height: 4,
          up,
          duration: (up + Math.sqrt(up * up + 176)) / 22,
          spin: boosting || speed > 42,
        };
        pos.y = 4;
        pitch = incline * Math.sign(velocity);
        sound(430, 0.35);
      }
      riding = flight ? null : { ramp, along };
    } else riding = null;
  }
  player.rotation.set(pitch, yaw, roll, "YXZ");
  shadow.position.set(pos.x, 0.075 + (riding ? pos.y : 0), pos.z);
  shadow.rotation.y = yaw + PI / 8;
}
let yaw,
  velocity,
  armor,
  fuel,
  kills,
  shot,
  paused = false,
  free = false,
  time = 0,
  messageEnd = 0,
  audio,
  started;
function sound(freq, duration, volume = 0.05) {
  if (!audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.type = "sawtooth";
  osc.frequency.value = freq;
  osc.frequency.exponentialRampToValueAtTime(38, t + duration);
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(t + duration);
}
function start() {
  started = false;
  flight = riding = null;
  best = 0;
  pos.set(0, 0, 0);
  yaw = velocity = shot = kills = 0;
  armor = fuel = 100;
  free = false;
  xp = cash = barrel = rewardEnd = impact = 0;
  warning.visible = false;
  enemies.forEach((e) => {
    e.p.set(e.x || 0, 0, e.z || 0);
    e.hp = 0;
    e.g.visible = false;
  });
  viper.burst = 0;
  bull.charge = null;
  beginWave(0);
  for (const fx of effects) scene.remove(fx.m);
  effects.length = 0;
  messageEnd = 0;
}
function pause(title = "Paused") {
  paused = true;
  keys.clear();
  $("title").textContent = title;
  $("info").textContent =
    armor <= 0
      ? "Wrecked after " +
        kills +
        " of " +
        total +
        " raiders. " +
        xp +
        " XP this run."
      : free
        ? "Ironjaw defeated! " +
          xp +
          " XP this run. Explore the roads or press R to restart."
        : "Hold Space within 65 m to fire. Each wave ends with a boss. Outrange Viper’s bursts, dodge Bulldozer’s charge and escape Ironjaw’s red strike zone. Jumps pay 50 XP, $100 and 15 armor. Rolls pay double. Every 150 XP improves fire rate up to level 6. F spends $100 for up to 30 armor. R resets this run.";
  $("resume").textContent =
    armor <= 0 ? "Try again" : free ? "Free drive" : "Resume";
  $("menu").showModal();
}
function resume(reset) {
  if (reset || armor <= 0) start();
  $("menu").close();
  paused = false;
}
$("resume").onclick = () => resume(false);
$("menu").oncancel = (e) => e.preventDefault();
onkeydown = (e) => {
  if (e.repeat) return;
  if (!audio && window.AudioContext) audio = new AudioContext();
  if (e.code === "Escape") {
    e.preventDefault();
    paused ? resume(false) : pause();
    return;
  }
  if (paused) {
    if (e.code === "KeyR") resume(true);
    return;
  }
  if (e.code === "KeyF") {
    if (armor === 100) flash("ARMOR FULL");
    else if (cash < 100) flash("NEED $100");
    else {
      cash -= 100;
      armor = min(100, armor + 30);
      flash("ARMOR REPAIRED");
      sound(550, 0.22);
    }
  }
  keys.add(e.code);
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  if (!paused) pause();
};
function flash(msg) {
  $("flash").textContent = msg;
  messageEnd = time + 1.6;
}
function particle(origin, c, size, speed, life) {
  const m = piece(
    scene,
    c,
    origin.x,
    origin.y,
    origin.z,
    size,
    size,
    size,
    cube,
    rand() * 3,
    false,
  );
  effects.push({
    m,
    v: new V(range(speed), rand() * speed, range(speed)),
    life,
  });
}
function fire(from, to, hostile) {
  const a = from.clone(),
    b = to.clone();
  if (hostile) {
    a.y += from === viper.p ? 3.3 : 2.3;
    b.y += 1.3;
  } else {
    const gun = muzzles[barrel++ % 2];
    gun.position.z = 0.19;
    a.copy(gun.localToWorld(new V(0, 0, -2.72)));
    particle(a, 0xfff793, 0.43, 0.3, 0.065);
  }
  const m = piece(
    scene,
    hostile ? 0xff391e : 0xfff285,
    0,
    0,
    0,
    0.065,
    0.065,
    a.distanceTo(b),
    cube,
    0,
    false,
  );
  m.position.lerpVectors(a, b, 0.5);
  m.lookAt(b);
  effects.push({ m, life: 0.084 });
  for (let j = 0; j < 5; j++) particle(b, 0xffae22, 0.18, 5, 0.25);
  sound(hostile ? 105 : 240, 0.14);
}
function drive(dt) {
  time += dt;
  floatBlimps();
  const key = (a, b) => Number(keys.has(a) || keys.has(b));
  const throttle = key("KeyW", "ArrowUp") - key("KeyS", "ArrowDown");
  if (throttle || keys.has("Space")) started = true;
  const boosting = key("ShiftLeft", "ShiftRight") && fuel > 1 && throttle > 0;
  if (!flight) {
    fuel = clamp(fuel + dt * (boosting ? -32 : 12), 0, 100);
    velocity +=
      dt * throttle * (velocity * throttle < 0 ? 40 : boosting ? 35 : 18);
    velocity *= Math.exp(-dt * (throttle ? 0.31 : 1.2));
    velocity = clamp(
      velocity,
      -16,
      boosting ? 65 : max(39, velocity - dt * 20),
    );
    yaw +=
      dt *
      (key("KeyA", "ArrowLeft") - key("KeyD", "ArrowRight")) *
      clamp(velocity / 6, -1, 1) *
      1.83;
  }
  pos.x -= velocity * dt * sin(yaw);
  pos.z -= velocity * dt * cos(yaw);
  for (const o of obstacles) {
    const dx = pos.x - o.x,
      dz = pos.z - o.z,
      r = hypot(dx, dz);
    if (r < o.r + 1.7) {
      pos.x = o.x + (dx * (o.r + 1.72)) / r;
      pos.z = o.z + (dz * (o.r + 1.72)) / r;
      velocity *= -0.23;
    }
  }
  for (const axis of ["x", "z"])
    if (abs(pos[axis]) > 428) {
      pos[axis] = clamp(pos[axis], -428, 428);
      velocity *= -0.3;
      flash("VALLEY EDGE");
    }
  stunt(dt, boosting);
  if (!flight && abs(velocity) > 7 && (boosting || clear(pos.x, pos.z, 6))) {
    for (const s of [-1, 1])
      particle(
        player.localToWorld(new V(s * 0.86, 0.39, 2.95)),
        boosting ? 0x67eaff : 0xe9b379,
        0.28 + rand() * 0.23,
        2,
        0.22,
      );
  }
  let near = null,
    dist = Infinity;
  for (const e of enemies) {
    if (!e.hp) continue;
    const dir = pos.clone().sub(e.p),
      d = dir.length();
    dir.y = 0;
    dir.normalize();
    if (started && (d < 95 || e.maxHP)) {
      if (!e.charge) {
        e.g.rotation.y = Math.atan2(-dir.x, -dir.z);
        const range = e === viper ? 38 : e.maxHP ? 28 : 19;
        e.p.addScaledVector(dir, dt * clamp(d - range, -8, e.maxHP ? 17 : 10));
        e.p.x = clamp(e.p.x + dir.z * dt * 4, -425, 425);
        e.p.z = clamp(e.p.z - dir.x * dt * 4, -425, 425);
      }
      if (e.maxHP) {
        if (e === boss) barrage();
        else miniAttack(e, dir, d, dt);
        if (!armor) {
          pause("Wrecked");
          return;
        }
      } else if (!flight && d < 42 && time > e.next) {
        e.next = time + 1.85;
        fire(e.p, pos, true);
        armor = max(0, armor - 9);
        $("hud").style.boxShadow = "inset 0 0 90px #ff321899";
        if (!armor) {
          pause("Wrecked");
          return;
        }
      }
    }
    if (d < dist) {
      near = e;
      dist = d;
    }
  }
  const aim =
    dist < 65
      ? near.p.clone().add(new V(0, 1.3 * near.g.scale.y, 0))
      : player.localToWorld(new V(0, 2.4, -65));
  const local = player.worldToLocal(aim.clone()).sub(turret.position);
  turret.rotation.set(
    Math.atan2(local.y, hypot(local.x, local.z)),
    Math.atan2(-local.x, -local.z),
    0,
    "YXZ",
  );
  for (const gun of muzzles) gun.position.z = max(0, gun.position.z - dt * 1.6);
  if (keys.has("Space") && time > shot) {
    shot = time + 0.15 - (level() - 1) * 0.012;
    fire(pos, aim, false);
    if (dist < 65) {
      if (--near.hp === 0) {
        for (let j = 0; j < 40; j++)
          particle(near.p, j % 2 ? 0xff6314 : 0x39343b, 0.25 + rand(), 8, 0.85);
        near.g.visible = false;
        sound(145, 0.65, 0.14);
        if (near === boss) {
          free = true;
          warning.visible = false;
          impact = 0;
          reward(500, 1000, 100);
          pause("Valley secured");
        } else if (near.maxHP) {
          near.charge = null;
          reward(150, 300, 50);
          beginWave(wave + 1);
        } else {
          reward(25, 50, 25);
          flash("RAIDER DOWN");
          kills++;
          if (++cleared === waves[wave].ids.length) summonBoss();
        }
      }
    } else if (near && time > messageEnd && !flight) {
      flash("CLOSE TO 65 M");
    }
  }
  for (let j = effects.length - 1; j >= 0; j--) {
    const fx = effects[j];
    if (fx.v) {
      fx.m.position.addScaledVector(fx.v, dt);
      fx.v.y -= 12 * dt;
    }
    if ((fx.life -= dt) <= 0) {
      scene.remove(fx.m);
      effects.splice(j, 1);
    }
  }
  const back = 8 + min(4, pos.y * 0.5);
  camera.position.set(
    pos.x + sin(yaw) * back,
    3.8 + pos.y,
    pos.z + cos(yaw) * back,
  );
  camera.rotation.set(-0.19, yaw, 0, "YXZ");
  camera.updateMatrixWorld();
  sky.position.copy(camera.position);
  hud(near, dist);
}

const radar = $("radar").getContext("2d"),
  nav = $("nav").getContext("2d");
function hud(near, d) {
  $("hud").style.boxShadow = effects.some(
    (f) => f.m.material.color.getHex() === 0xff391e,
  )
    ? "inset 0 0 90px #ff321899"
    : "";
  $("speed").textContent = String(Math.round(abs(velocity) * 3.6)).padStart(
    3,
    "0",
  );
  const { leader, ids } = waves[wave];
  $("objective").textContent = free
    ? "Valley secured"
    : leader.hp
      ? "Defeat " + leader.name
      : "Wave " + (wave + 1) + " / 3  •  Raiders";
  $("score").textContent = free
    ? "✓"
    : leader.hp
      ? leader === boss
        ? "BOSS"
        : "MINI"
      : cleared + " / " + ids.length;
  $("health").textContent = armor;
  $("stats").textContent =
    "GUN LV " + level() + "   •   " + xp + " XP   •   $" + cash;
  $("reward").hidden = time >= rewardEnd;
  $("boss").hidden = !leader.hp;
  $("bossHP").style.width = (100 * leader.hp) / leader.maxHP + "%";
  const alert = impact
    ? "MOVE!    IMPACT IN " + (impact - time).toFixed(1) + " s"
    : bull.charge
      ? "DODGE THE CHARGE!"
      : viper.hp && viper.burst
        ? "BURST FIRE!"
        : "";
  $("bossName").textContent =
    alert ||
    leader.name.toUpperCase() + "    " + leader.hp + " / " + leader.maxHP;
  $("boss").classList.toggle("danger", !!alert);
  $("hp").style.width = armor + "%";
  $("boost").style.width = fuel + "%";
  $("zone").textContent =
    pos.z < -200
      ? "RED CANYON"
      : pos.z > 200
        ? "SOUTH RIDGE"
        : abs(pos.x) > 160
          ? "THE BADLANDS"
          : "DUST VALLEY";
  $("flash").hidden = time > messageEnd && !flight;
  if (flight)
    $("flash").textContent =
      (flight.spin ? "BARREL ROLL" : "AIRTIME") +
      "  " +
      flight.elapsed.toFixed(1) +
      " s";
  $("best").textContent = best
    ? "BEST JUMP  " + best + " m"
    : "BOOST ON RAMPS TO ROLL";
  $("target").hidden = !near || !near.hp;
  if (near) {
    const v = near.p.clone();
    v.y = 3.4 * near.g.scale.y;
    v.project(camera);
    $("distance").textContent = Math.round(d) + " m";
    $("target").style.left = clamp(50 + 50 * v.x, 8, 92) + "%";
    $("target").style.top = clamp(50 - 50 * v.y, 30, 56) + "%";
    $("target").hidden = v.z > 1 || !near.hp;
  }
  const r = radar;
  r.clearRect(0, 0, 340, 340);
  r.fillStyle = "#19222cd9";
  r.fillRect(0, 0, 340, 340);
  r.save();
  r.translate(170, 170);
  r.rotate(yaw);
  r.scale(0.85, 0.85);
  r.translate(-pos.x, -pos.z);
  r.fillStyle = "#ffffff48";
  for (const x of roads) r.fillRect(x - 5, -800, 10, 1600);
  for (const z of cross) r.fillRect(-800, z - 5, 1600, 10);
  r.fillStyle = "#51ffff";
  for (const { x, z } of ramps) r.fillRect(x - 7, z - 7, 14, 14);
  for (const e of enemies)
    if (e.hp) {
      const v = e.p.clone().sub(pos).clampLength(0, 175).add(pos);
      r.fillStyle = e.maxHP ? "#ff3161" : e === near ? "#ffbf2a" : "#ff5844";
      r.beginPath();
      r.arc(v.x, v.z, e.maxHP ? 17 : 9, 0, tau);
      r.fill();
    }
  r.restore();
  r.fillStyle = "white";
  r.beginPath();
  r.moveTo(170, 148);
  r.lineTo(185, 185);
  r.lineTo(170, 179);
  r.lineTo(155, 185);
  r.fill();
  r.font = "bold 24px Arial";
  r.textAlign = "center";
  r.fillText("N", 170 + sin(yaw) * 147, 178 - cos(yaw) * 147);
  nav.clearRect(0, 0, 720, 104);
  nav.fillStyle = "white";
  nav.textAlign = "center";
  nav.font = "bold 27px Arial";
  for (let j = -10; j <= 10; j++) {
    const n = j + Math.round((-yaw * 32) / tau),
      x = 360 + (n + (yaw * 32) / tau) * 46;
    nav.globalAlpha = clamp(1 - abs(x - 360) / 390, 0, 1);
    if (n % 4 === 0)
      nav.fillText(
        ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][(((n / 4) % 8) + 8) % 8],
        x,
        34,
      );
    else nav.fillRect(x, 18, 3, 14);
  }
  nav.globalAlpha = 1;
  nav.fillStyle = "#ffc53e";
  nav.beginPath();
  nav.moveTo(348, 48);
  nav.lineTo(372, 48);
  nav.lineTo(360, 64);
  nav.fill();
}
start();
let last = performance.now();
function frame(now) {
  const dt = min(0.08, (now - last) / 1000);
  last = now;
  if (!paused) {
    drive(dt);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
frame(last);
