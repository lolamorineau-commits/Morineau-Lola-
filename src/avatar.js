// The user's 3D avatar: a procedural toon creator whose head is their own selfie, wrapped in a story ring.
// Rendered in its own small WebGL canvas, then blitted into every phone screen (2D drawImage).
import * as THREE from 'three';
import { makeEnvironment } from './stage.js';
import { lerp, smooth, easeInOutCubic } from './util.js';

const BPM = 124;

function lathe() {
  const pts = [
    [0.001, -0.36], [0.42, -0.36], [0.45, -0.31], [0.38, -0.12], [0.27, 0.1], [0.25, 0.2],
    [0.31, 0.38], [0.35, 0.5], [0.31, 0.6], [0.17, 0.68], [0.001, 0.7],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 48);
}

function ringColors(geo) {
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const stops = ['#ffd27a', '#ff9a3d', '#ff2e88', '#c13bff', '#7b3cff'].map((c) => new THREE.Color(c));
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const a = (Math.atan2(pos.getY(i), pos.getX(i)) / Math.PI + 1) / 2; // 0..1
    const t = (1 - a) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(t));
    c.copy(stops[k]).lerp(stops[k + 1], t - k);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(20,0,30,0.55)');
  g.addColorStop(1, 'rgba(20,0,30,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function sparkleTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const s = (r, k, col) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(64, 64 - r);
    x.quadraticCurveTo(64 + r * k, 64 - r * k, 64 + r, 64);
    x.quadraticCurveTo(64 + r * k, 64 + r * k, 64, 64 + r);
    x.quadraticCurveTo(64 - r * k, 64 + r * k, 64 - r, 64);
    x.quadraticCurveTo(64 - r * k, 64 - r * k, 64, 64 - r);
    x.fill();
  };
  s(60, 0.16, '#ffd27a');
  s(26, 0.3, '#ffffff');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// pose = flat object of joint values
const REST = {
  y: 0, ry: 0, sway: 0, twist: 0, lean: 0, tilt: 0, nod: 0,
  aLr: 0.18, aLf: 0, aLe: 0.25, aRr: 0.18, aRf: 0, aRe: 0.25,
  lL: 0, lR: 0, kL: 0, kR: 0, sq: 1,
};
const KEYS = Object.keys(REST);

const MOVES = {
  hype(b) {
    const d = 0.5 + 0.5 * Math.cos(2 * Math.PI * b);
    return {
      y: -0.09 * d, kL: 0.5 * d, kR: 0.5 * d, lL: 0.28 * d, lR: 0.28 * d,
      aLr: 2.35 + 0.4 * Math.sin(2 * Math.PI * b), aRr: 2.35 + 0.4 * Math.sin(2 * Math.PI * b + Math.PI),
      aLe: 0.45 + 0.35 * Math.sin(2 * Math.PI * b), aRe: 0.45 + 0.35 * Math.sin(2 * Math.PI * b + Math.PI),
      nod: 0.12 * d, tilt: 0.16 * Math.sin(Math.PI * b), twist: 0.22 * Math.sin(Math.PI * b), sq: 1 - 0.04 * d,
    };
  },
  spin(b) {
    const u = easeInOutCubic(Math.min(1, b / 2));
    return {
      ry: Math.PI * 2 * u, y: 0.08 * Math.sin(Math.PI * Math.min(1, b / 2)),
      aLr: 1.45, aRr: 1.45, aLe: 0.1, aRe: 0.1, aLf: -0.2, aRf: -0.2, tilt: 0.25, lean: -0.08,
      lL: 0.1, kL: 0.3,
    };
  },
  jump(b) {
    const crouch = b < 0.45 ? Math.sin((Math.PI * b) / 0.45) : 0;
    const u = (b - 0.45) / 1.0;
    const air = u > 0 && u < 1 ? 4 * u * (1 - u) : 0;
    const land = b > 1.45 ? Math.sin((Math.PI * Math.min(1, (b - 1.45) / 0.45))) : 0;
    return {
      y: -0.16 * crouch + 0.62 * air - 0.1 * land,
      kL: 0.7 * crouch + 0.95 * air + 0.5 * land, kR: 0.7 * crouch + 0.95 * air + 0.5 * land,
      lL: 0.5 * crouch + 0.7 * air + 0.3 * land, lR: 0.5 * crouch + 0.7 * air + 0.3 * land,
      aLr: lerp(0.7, 2.85, air + land * 0.3), aRr: lerp(0.7, 2.85, air + land * 0.3),
      aLe: 0.2, aRe: 0.2, nod: -0.18 * air + 0.1 * crouch, sq: 1 - 0.1 * land - 0.06 * crouch + 0.06 * air,
    };
  },
  shimmy(b) {
    const s = Math.sin(2 * Math.PI * b);
    return {
      sway: 0.16 * s, twist: 0.28 * Math.sin(2 * Math.PI * b + Math.PI / 2), y: -0.04 * Math.abs(s),
      aLr: 1.05, aRr: 1.05, aLf: 0.9, aRf: 0.9,
      aLe: 1.6 + 0.35 * Math.sin(4 * Math.PI * b), aRe: 1.6 + 0.35 * Math.sin(4 * Math.PI * b + Math.PI),
      tilt: -0.14 * s, kL: 0.25 * (1 + s), kR: 0.25 * (1 - s), lL: 0.15 * (1 + s), lR: 0.15 * (1 - s),
    };
  },
  roof(b) {
    const s = Math.sin(4 * Math.PI * b);
    const d = 0.5 + 0.5 * Math.cos(2 * Math.PI * b);
    return {
      aLr: 2.75, aRr: 2.75, aLe: 0.7 + 0.55 * s, aRe: 0.7 + 0.55 * s, aLf: 0.2, aRf: 0.2,
      y: -0.07 * d, kL: 0.4 * d, kR: 0.4 * d, lL: 0.22 * d, lR: 0.22 * d, nod: 0.14 * d, lean: -0.06,
    };
  },
};
// 16-beat choreography
const ROUTINE = [
  ['hype', 4], ['spin', 2], ['jump', 2], ['shimmy', 4], ['roof', 2], ['jump', 2],
];
const LOOP = ROUTINE.reduce((a, [, n]) => a + n, 0);

export class Avatar {
  constructor({ lowPower = false } = {}) {
    this.w = lowPower ? 400 : 560;
    this.h = Math.round(this.w * 1.25);
    this.canvas = document.createElement('canvas');
    const r = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(this.w, this.h, false);
    r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer = r;
    this.scene = new THREE.Scene();
    this.scene.environment = makeEnvironment(r);
    this.camera = new THREE.PerspectiveCamera(30, this.w / this.h, 0.1, 60);
    this.camera.position.set(0, 1.5, 7.3);
    this.camera.lookAt(0, 1.38, 0);
    this.scene.add(new THREE.HemisphereLight(0xfff0f6, 0x3a1450, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2.5, 4, 5);
    this.scene.add(key);
    const rimA = new THREE.PointLight(0xff2e88, 25, 8);
    rimA.position.set(-2.2, 2.4, -1);
    const rimB = new THREE.PointLight(0xa98bff, 25, 8);
    rimB.position.set(2.2, 1.2, -1);
    this.scene.add(rimA, rimB);
    this.t = 0;
    this._build();
  }

  _build() {
    const skin = new THREE.MeshPhysicalMaterial({ color: 0xe7b394, roughness: 0.55, sheen: 0.4 });
    const top = new THREE.MeshPhysicalMaterial({
      color: 0xff2e88, roughness: 0.42, clearcoat: 0.35, sheen: 1, sheenColor: new THREE.Color(0xffc2dc), sheenRoughness: 0.5,
    });
    const pants = new THREE.MeshPhysicalMaterial({ color: 0x2b1640, roughness: 0.5, clearcoat: 0.2 });
    const shoe = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.6 });
    const sole = new THREE.MeshPhysicalMaterial({ color: 0xff2e88, roughness: 0.4 });
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xffc85a, metalness: 1, roughness: 0.22 });
    this.skinMat = skin;

    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.y = 1.02;
    root.add(hips);

    // torso
    const torso = new THREE.Group();
    hips.add(torso);
    torso.add(new THREE.Mesh(lathe(), top));
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.025, 10, 48), gold);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.1;
    torso.add(belt);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 20), skin);
    neck.position.y = 0.74;
    torso.add(neck);

    // head = selfie disc + story ring
    const head = new THREE.Group();
    head.position.y = 0.8;
    torso.add(head);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 0.13, 64, 1).rotateX(Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: 0x2a1238, roughness: 0.4, clearcoat: 0.6 })
    );
    disc.position.y = 0.5;
    head.add(disc);
    this.faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.47, 64), this.faceMat);
    face.position.set(0, 0.5, 0.068);
    head.add(face);
    const ring = new THREE.Mesh(
      ringColors(new THREE.TorusGeometry(0.515, 0.045, 16, 96)),
      new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.3, clearcoat: 1, emissive: 0x330011 })
    );
    ring.position.set(0, 0.5, 0.02);
    head.add(ring);
    this.ring = ring;

    // arms
    const arm = (side) => {
      const sh = new THREE.Group();
      sh.position.set(0.31 * side, 0.56, 0);
      torso.add(sh);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), top);
      sh.add(ball);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.26, 6, 14), top);
      upper.position.y = -0.2;
      sh.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.38;
      sh.add(elbow);
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.26, 6, 14), skin);
      fore.position.y = -0.17;
      elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), skin);
      hand.position.y = -0.37;
      hand.scale.set(1, 1.1, 0.85);
      elbow.add(hand);
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 24), gold);
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.3;
      elbow.add(bangle);
      return { sh, elbow, side };
    };
    this.armL = arm(-1);
    this.armR = arm(1);

    // legs
    const leg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(0.14 * side, -0.18, 0);
      hips.add(hip);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.32, 6, 14), pants);
      thigh.position.y = -0.2;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.32, 6, 14), pants);
      shin.position.y = -0.2;
      knee.add(shin);
      const foot = new THREE.Group();
      foot.position.set(0, -0.42, 0.06);
      knee.add(foot);
      const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 14).rotateX(Math.PI / 2), shoe);
      foot.add(s1);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.34), sole);
      s2.position.y = -0.07;
      foot.add(s2);
      return { hip, knee };
    };
    this.legL = leg(-1);
    this.legR = leg(1);

    // set: floor glow, soft shadow, ring light
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.9, 48),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.005;
    this.scene.add(shadow);
    this.shadow = shadow;
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.12, 96),
      new THREE.MeshBasicMaterial({ color: 0xff2e88, transparent: true, opacity: 0.7, side: THREE.DoubleSide, toneMapped: false })
    );
    floorRing.rotation.x = -Math.PI / 2;
    this.scene.add(floorRing);
    this.floorRing = floorRing;
    const rl = new THREE.Group();
    rl.position.set(0, 1.9, -1.8);
    rl.add(new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.075, 16, 120),
      new THREE.MeshBasicMaterial({ color: 0xffe6f1, toneMapped: false })
    ));
    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.22, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xff7ab6, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false })
    );
    rl.add(glowRing);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), gold);
    pole.position.y = -1.65;
    rl.add(pole);
    this.scene.add(rl);
    this.ringLight = rl;

    // sparkles popping on the beat
    const st = sparkleTexture();
    this.sparkles = Array.from({ length: 7 }, (_, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false }));
      const a = (i / 7) * Math.PI * 2;
      s.userData = { a, r: 0.95 + (i % 3) * 0.18, y: 2.3 + Math.sin(i * 2.1) * 0.5, ph: i * 0.37 };
      this.scene.add(s);
      return s;
    });

    this.root = root;
    this.hips = hips;
    this.torso = torso;
    this.head = head;
    this.scene.add(root);
  }

  setFace(selfie) {
    const tex = new THREE.CanvasTexture(selfie.circle);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.faceMat.map = tex;
    this.faceMat.needsUpdate = true;
    this.skinMat.color.set(selfie.skin);
  }

  _pose(beat) {
    const b = ((beat % LOOP) + LOOP) % LOOP;
    let acc = 0;
    let idx = 0;
    for (; idx < ROUTINE.length; idx++) {
      if (b < acc + ROUTINE[idx][1]) break;
      acc += ROUTINE[idx][1];
    }
    const [name, len] = ROUTINE[idx];
    const local = b - acc;
    const cur = { ...REST, ...MOVES[name](local) };
    // blend into the next move during the last 0.3 beat
    const blend = smooth(Math.max(0, (local - (len - 0.3)) / 0.3));
    if (blend > 0) {
      const next = { ...REST, ...MOVES[ROUTINE[(idx + 1) % ROUTINE.length][0]](0) };
      KEYS.forEach((k) => {
        if (k === 'ry') return; // spin ends at 2π ≡ 0
        cur[k] = lerp(cur[k], next[k], blend);
      });
    }
    return cur;
  }

  render(dt) {
    this.t += dt;
    const beat = (this.t * BPM) / 60;
    const p = this._pose(beat);
    const r = this.root;
    r.position.y = p.y;
    r.rotation.y = p.ry + Math.sin(this.t * 0.6) * 0.12;
    r.scale.set(1 / Math.sqrt(p.sq), p.sq, 1 / Math.sqrt(p.sq));
    this.hips.rotation.z = p.sway;
    this.torso.rotation.set(p.lean, p.twist, -p.sway * 0.6);
    this.head.rotation.set(p.nod, -p.twist * 0.5, p.tilt);
    const setArm = (a, raise, fwd, elbow) => {
      a.sh.rotation.set(-fwd, 0, a.side * raise);
      a.elbow.rotation.set(-elbow, 0, 0);
    };
    setArm(this.armL, p.aLr, p.aLf, p.aLe);
    setArm(this.armR, p.aRr, p.aRf, p.aRe);
    this.legL.hip.rotation.x = -p.lL;
    this.legR.hip.rotation.x = -p.lR;
    this.legL.knee.rotation.x = p.kL;
    this.legR.knee.rotation.x = p.kR;
    this.shadow.scale.setScalar(1 - Math.min(0.5, Math.max(0, p.y)) * 0.8);
    this.ring.rotation.z += dt * 0.8;
    const pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * beat);
    this.floorRing.material.opacity = 0.35 + 0.5 * pulse;
    this.floorRing.scale.setScalar(1 + 0.08 * pulse);
    this.ringLight.rotation.z = Math.sin(this.t * 0.5) * 0.05;
    this.sparkles.forEach((s) => {
      const u = s.userData;
      const k = ((beat * 0.5 + u.ph) % 1);
      const pop = Math.sin(Math.PI * Math.min(1, k * 1.6));
      s.position.set(Math.cos(u.a + this.t * 0.4) * u.r, u.y + k * 0.3, Math.sin(u.a + this.t * 0.4) * 0.4 + 0.3);
      s.scale.setScalar(0.32 * pop);
      s.material.opacity = pop;
    });
    this.renderer.render(this.scene, this.camera);
  }
}
