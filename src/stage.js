// The 3D stage: portal phone, selfie particles, dive tunnel, merge & explosion. One WebGL canvas,
// transparent, laid OVER the DOM (pointer-events: none) so effects can fly over the page.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { iconAtlas, glowCanvas } from './sprites.js';
import { Fireworks } from './fireworks.js';
import {
  clamp, lerp, seg, smooth, rand, easeInOutCubic, easeInCubic, easeOutCubic, easeOutExpo, easeOutBack,
} from './util.js';

const CAMZ = 10;
const FOV = 35;
const PHONE_H = 2.05;
const SCREEN_W = 0.9;
const SCREEN_H = 1.95;
const FACE_D = 0.74; // face diameter on the screen (local units)
const FACE_OFF = new THREE.Vector2(0, 0.08);
const TUNNEL_FACE_Z = -46;
const TUNNEL_CAM_END = -40;

// Cinematic schedule (seconds after the selfie is dropped)
export const T = {
  handoff: 0.28,
  absorb: [0.3, 2.75],
  center: [1.4, 2.85],
  dive: [2.85, 3.6],
  flash1: 3.5,
  tunnel: [3.6, 6.1],
  mergeFly: [5.55, 6.3],
  collapse: [6.2, 6.6],
  explode: 6.6,
  reveal: 6.62,
  end: 8.2,
};

// ───────────────────────── shapes for the custom 3D icons ─────────────────────────
function heartShape(s = 1) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.36 * s);
  sh.bezierCurveTo(-0.62 * s, 0.04 * s, -0.36 * s, 0.58 * s, 0, 0.22 * s);
  sh.bezierCurveTo(0.36 * s, 0.58 * s, 0.62 * s, 0.04 * s, 0, -0.36 * s);
  return sh;
}
function roundRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function starShape(R = 0.5, r = 0.22, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
    const rr = i % 2 ? r : R;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  return s;
}
function bubbleShape() {
  const s = new THREE.Shape();
  const w = 0.9, h = 0.62, r = 0.26, x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + 0.3, y);
  s.lineTo(x + 0.12, y - 0.2);
  s.lineTo(x + 0.46, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function plusShape() {
  const s = new THREE.Shape();
  const a = 0.14, b = 0.42;
  s.moveTo(-a, b); s.lineTo(a, b); s.lineTo(a, a); s.lineTo(b, a); s.lineTo(b, -a); s.lineTo(a, -a);
  s.lineTo(a, -b); s.lineTo(-a, -b); s.lineTo(-a, -a); s.lineTo(-b, -a); s.lineTo(-b, a); s.lineTo(-a, a);
  s.closePath();
  return s;
}
function extrude(shape, depth = 0.16, bevel = 0.06) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 5, curveSegments: 24,
  });
  g.center();
  return g;
}

/** A soft studio environment painted from scratch — gives the metals and glossy icons their reflections. */
export function makeEnvironment(renderer) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#2a0f3d');
  bg.addColorStop(0.5, '#140720');
  bg.addColorStop(1, '#07030c');
  x.fillStyle = bg;
  x.fillRect(0, 0, 1024, 512);
  const blob = (cx, cy, rx, ry, col, a = 1) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = a;
    x.fillStyle = g;
    x.save();
    x.translate(cx, cy);
    x.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    x.translate(-cx, -cy);
    x.fillRect(cx - Math.max(rx, ry), cy - Math.max(rx, ry), Math.max(rx, ry) * 2, Math.max(rx, ry) * 2);
    x.restore();
    x.globalAlpha = 1;
  };
  blob(250, 150, 220, 90, '#ff4f9e');
  blob(760, 190, 200, 120, '#a98bff');
  blob(520, 60, 300, 40, '#ffffff', 0.9);
  blob(520, 430, 360, 90, '#ff9a6b', 0.7);
  blob(950, 300, 120, 160, '#ffd27a', 0.6);
  blob(60, 320, 120, 140, '#5cffc8', 0.35);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromEquirectangular(tex).texture;
  tex.dispose();
  pm.dispose();
  return env;
}

const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

export class Stage {
  constructor(canvas, { lowPower = false } = {}) {
    this.canvas = canvas;
    this.lowPower = lowPower;
    const renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: !lowPower, powerPreference: 'high-performance', premultipliedAlpha: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    this.renderer = renderer;
    this.dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 220);
    this.camera.position.set(0, 0, CAMZ);
    this.scene.environment = makeEnvironment(renderer);

    this.scene.add(new THREE.HemisphereLight(0xffd9ec, 0x2a0a3a, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 6);
    this.scene.add(key);
    const rimA = new THREE.PointLight(0xff2e88, 30, 12);
    rimA.position.set(-3, 1.5, 1.5);
    const rimB = new THREE.PointLight(0xa98bff, 30, 12);
    rimB.position.set(3, -1.5, 1.2);
    this.scene.add(rimA, rimB);

    this.atlas = new THREE.CanvasTexture(iconAtlas().canvas);
    this.atlas.colorSpace = THREE.SRGBColorSpace;
    this.atlas.anisotropy = 4;
    this.glow = new THREE.CanvasTexture(glowCanvas());

    this.pointer = new THREE.Vector2();
    this.pointerS = new THREE.Vector2();
    this.hover = 0;
    this.hoverS = 0;
    this.time = 0;
    this.mode = 'hero';
    this.cineT = -1;
    this.frameTimes = [];
    this.degraded = false;

    this._buildBackdrop();
    this._buildPhone();
    this._buildHalo();
    this._buildFloaters();
    this._buildTunnel();
    this._buildShockwave();
    this._buildConfetti();
    this.fireworks = new Fireworks(lowPower ? 5000 : 9000);

    this.anchor = null;
    this.heroPose = { pos: new THREE.Vector3(), scale: 1 };
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => {
      this.pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    }, { passive: true });
  }

  // ─────────────────────────────── builders ───────────────────────────────
  _buildBackdrop() {
    // full-screen clip-space quad: the inside of the "window" once we've dived through
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uAspect: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE_GLSL}
        uniform float uTime, uAlpha, uAspect; varying vec2 vUv;
        void main(){
          vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
          float r = length(p);
          float a = atan(p.y, p.x);
          float sw = fbm(vec2(a * 2.0 + uTime * 0.3, 1.0 / (r + 0.08) + uTime * 1.6));
          vec3 deep = vec3(0.04, 0.01, 0.07);
          vec3 vio = vec3(0.32, 0.10, 0.55);
          vec3 rose = vec3(1.0, 0.18, 0.53);
          vec3 col = mix(vio, deep, smoothstep(0.0, 0.75, r));
          col += rose * sw * 0.35 * smoothstep(0.9, 0.1, r);
          col += vec3(1.0, 0.85, 0.7) * exp(-r * r * 30.0) * 0.6;
          gl_FragColor = vec4(col * uAlpha, uAlpha);
        }`,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
    q.frustumCulled = false;
    q.renderOrder = -100;
    this.backdrop = q;
    this.scene.add(q);
  }

  _buildPhone() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(1.0, PHONE_H, 0.11, 6, 0.13),
      new THREE.MeshPhysicalMaterial({
        color: 0xf3b8a6, metalness: 1, roughness: 0.26, clearcoat: 0.7, clearcoatRoughness: 0.15,
        iridescence: 0.5, iridescenceIOR: 1.7, envMapIntensity: 1.3,
      })
    );
    g.add(body);
    const glass = new THREE.Mesh(
      new THREE.ShapeGeometry(roundRectShape(0.965, 2.015, 0.12), 12),
      new THREE.MeshPhysicalMaterial({ color: 0x050208, roughness: 0.06, metalness: 0.2, clearcoat: 1, envMapIntensity: 1.6 })
    );
    glass.position.z = 0.0552;
    g.add(glass);

    const screenMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uGlow: { value: 0.35 }, uFaceMix: { value: 0 }, uWhite: { value: 0 },
        uFace: { value: null }, uHasFace: { value: 0 }, uSize: { value: new THREE.Vector2(SCREEN_W, SCREEN_H) },
        uFaceD: { value: FACE_D }, uFaceOff: { value: FACE_OFF },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE_GLSL}
        uniform float uTime, uGlow, uFaceMix, uWhite, uHasFace, uFaceD; uniform vec2 uSize, uFaceOff;
        uniform sampler2D uFace; varying vec2 vUv;
        float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        void main(){
          vec2 p = (vUv - 0.5) * uSize;
          float d = sdRR(p, uSize * 0.5, 0.1);
          float mask = 1.0 - smoothstep(-0.004, 0.004, d);
          vec2 c = p - uFaceOff;
          float r = length(c);
          float a = atan(c.y, c.x);
          float sw = a + uTime * 0.55 + (1.6 + uGlow * 2.0) / (r + 0.3);
          vec2 q = vec2(cos(sw), sin(sw)) * r;
          float n = fbm(q * 2.4 + vec2(uTime * 0.15, -uTime * 0.1));
          float n2 = fbm(q * 4.2 - n * 1.6 + uTime * 0.22);
          vec3 col = vec3(0.07, 0.02, 0.11);
          col = mix(col, vec3(1.0, 0.18, 0.53), smoothstep(0.38, 0.78, n));
          col = mix(col, vec3(0.66, 0.55, 1.0), smoothstep(0.45, 0.85, n2) * 0.8);
          col = mix(col, vec3(1.0, 0.6, 0.42), smoothstep(0.62, 0.95, n * n2 * 1.7) * 0.6);
          float core = exp(-r * r * 14.0);
          col += vec3(1.0, 0.86, 0.7) * core * (0.25 + uGlow * 1.3);
          col += vec3(1.0, 0.3, 0.6) * smoothstep(-0.07, 0.0, d) * 0.9;
          col *= 0.5 + uGlow * 0.75;
          vec2 fuv = c / uFaceD + 0.5;
          vec4 face = texture2D(uFace, fuv);
          float inside = step(0.0, fuv.x) * step(fuv.x, 1.0) * step(0.0, fuv.y) * step(fuv.y, 1.0);
          col = mix(col, face.rgb, face.a * uFaceMix * inside * uHasFace);
          col = mix(col, vec3(1.0, 0.97, 0.95), uWhite);
          gl_FragColor = vec4(col, mask);
        }`,
      transparent: true,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
    screen.position.z = 0.0565;
    g.add(screen);
    const island = new THREE.Mesh(
      new THREE.ShapeGeometry(roundRectShape(0.26, 0.072, 0.036), 8),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    island.position.set(0, 0.9, 0.058);
    g.add(island);
    const btnMat = body.material;
    [[0.505, 0.45, 0.24], [0.505, 0.15, 0.14], [-0.505, 0.35, 0.3]].forEach(([x, y, h]) => {
      const b = new THREE.Mesh(new RoundedBoxGeometry(0.03, h, 0.05, 2, 0.012), btnMat);
      b.position.set(x, y, 0);
      g.add(b);
    });
    this.phone = g;
    this.screen = screen;
    this.screenMat = screenMat;
    this.scene.add(g);
  }

  _buildHalo() {
    const halo = new THREE.Group();
    const ringMat = (c, o) =>
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.0065, 8, 220), ringMat(0xff2e88, 0.9));
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.004, 8, 220), ringMat(0xa98bff, 0.7));
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.003, 8, 220), ringMat(0xffd27a, 0.6));
    r1.rotation.set(1.25, 0.25, 0);
    r2.rotation.set(1.05, -0.45, 0.4);
    r3.rotation.set(1.45, 0.1, -0.3);
    halo.add(r1, r2, r3);
    this.rings = [r1, r2, r3];

    // orbiting dust
    const n = this.lowPower ? 700 : 1400;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const palette = [0xff2e88, 0xa98bff, 0xffd27a, 0xfff3ea].map((c) => new THREE.Color(c));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.pow(Math.random(), 2) * 0.9;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const c = palette[i % 4];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const dust = new THREE.Points(g, new THREE.PointsMaterial({
      size: 0.035, map: this.glow, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: 0.9,
    }));
    dust.rotation.set(1.2, 0.2, 0);
    halo.add(dust);
    this.dust = dust;
    this.halo = halo;
    this.scene.add(halo);
  }

  _buildFloaters() {
    const phys = (color, extra = {}) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2, ...extra });
    const heartG = extrude(heartShape(1), 0.16, 0.07);
    const bubbleG = extrude(bubbleShape(), 0.14, 0.06);
    const starG = extrude(starShape(0.5, 0.24), 0.14, 0.05);
    const plusG = extrude(plusShape(), 0.14, 0.05);
    const playBox = extrude(roundRectShape(0.86, 0.62, 0.2), 0.14, 0.06);
    const triS = new THREE.Shape();
    triS.moveTo(-0.13, 0.17); triS.lineTo(0.2, 0); triS.lineTo(-0.13, -0.17); triS.closePath();
    const triG = extrude(triS, 0.06, 0.03);

    const make = {
      heart: () => new THREE.Mesh(heartG, phys(0xff2e88, { sheen: 1, sheenColor: new THREE.Color(0xffb3d1) })),
      heart2: () => new THREE.Mesh(heartG, phys(0xff7ab6)),
      bubble: () => {
        const grp = new THREE.Group();
        grp.add(new THREE.Mesh(bubbleG, phys(0xf4efff)));
        const dot = new THREE.SphereGeometry(0.065, 16, 12);
        [-0.22, 0, 0.22].forEach((x) => {
          const d = new THREE.Mesh(dot, phys(0x8a5cff));
          d.position.set(x, 0.0, 0.12);
          grp.add(d);
        });
        return grp;
      },
      star: () => new THREE.Mesh(starG, phys(0xffc24d, { metalness: 0.55, roughness: 0.22, emissive: 0x5a3000, emissiveIntensity: 0.6 })),
      plus: () => new THREE.Mesh(plusG, phys(0x5cffc8)),
      play: () => {
        const grp = new THREE.Group();
        grp.add(new THREE.Mesh(playBox, phys(0xff5a6e)));
        const t = new THREE.Mesh(triG, phys(0xffffff));
        t.position.z = 0.1;
        grp.add(t);
        return grp;
      },
    };
    const layout = [
      ['heart', -0.98, 0.78, 0.35, 0.38],
      ['bubble', 0.98, 0.52, 0.2, 0.32],
      ['star', -0.9, -0.62, 0.5, 0.28],
      ['plus', 0.95, -0.8, 0.3, 0.22],
      ['play', 0.72, 1.12, -0.4, 0.28],
      ['heart2', 1.12, -0.12, -0.3, 0.2],
      ['star', -1.12, 0.08, -0.2, 0.17],
      ['heart', -0.5, -1.18, 0.6, 0.2],
    ];
    this.floaters = layout.map(([k, x, y, z, s], i) => {
      const m = make[k]();
      m.userData = { home: new THREE.Vector3(x, y, z), s, phase: i * 1.7, spin: rand(0.3, 0.7) * (i % 2 ? 1 : -1) };
      m.scale.setScalar(s);
      this.scene.add(m);
      return m;
    });
  }

  _buildTunnel() {
    const tunnel = new THREE.Group();
    tunnel.visible = false;
    const count = this.lowPower ? 170 : 280;
    const geo = new THREE.PlaneGeometry(1, 1);
    const aIcon = new Float32Array(count);
    const aSeed = new Float32Array(count);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAtlas: { value: this.atlas }, uTime: { value: 0 }, uCamZ: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aIcon; attribute float aSeed;
        uniform float uTime, uCamZ;
        varying vec2 vUv; varying float vFade;
        void main(){
          float ang = uTime * (0.6 + aSeed) * (mod(aIcon, 2.0) < 1.0 ? 1.0 : -1.0) + aSeed * 6.28;
          float pulse = 1.0 + 0.12 * sin(uTime * 6.0 + aSeed * 20.0);
          vec2 p = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * position.xy * pulse;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 0.0, 1.0);
          float dist = uCamZ - wp.z;
          vFade = smoothstep(46.0, 22.0, dist) * smoothstep(0.2, 2.5, dist);
          float cx = mod(aIcon, 4.0), cy = floor(aIcon / 4.0);
          vUv = vec2((cx + uv.x) / 4.0, 1.0 - (cy + 1.0 - uv.y) / 4.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform sampler2D uAtlas; varying vec2 vUv; varying float vFade;
        void main(){ vec4 c = texture2D(uAtlas, vUv); if (c.a < 0.02) discard; gl_FragColor = vec4(c.rgb * (1.0 + (1.0 - vFade) * 0.4), c.a * vFade); }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sprites = new THREE.InstancedMesh(geo, mat, count);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = rand(1.3, 4.4);
      const z = -rand(1.5, 62);
      const s = rand(0.35, 0.9);
      m4.compose(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z), q, new THREE.Vector3(s, s, s));
      sprites.setMatrixAt(i, m4);
      aIcon[i] = (Math.random() * 16) | 0;
      aSeed[i] = Math.random();
    }
    geo.setAttribute('aIcon', new THREE.InstancedBufferAttribute(aIcon, 1));
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 1));
    sprites.frustumCulled = false;
    tunnel.add(sprites);
    this.tunnelMat = mat;

    // speed streaks — thin quads lying along the tunnel walls
    const sCount = this.lowPower ? 260 : 520;
    const sGeo = new THREE.PlaneGeometry(1, 1);
    const sMat = new THREE.ShaderMaterial({
      uniforms: { uCamZ: { value: 0 } },
      vertexShader: `
        attribute vec3 aCol; varying vec2 vUv; varying vec3 vCol; varying float vFade; uniform float uCamZ;
        void main(){ vUv = uv; vCol = aCol; vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          float dist = uCamZ - wp.z; vFade = smoothstep(50.0, 20.0, dist) * smoothstep(0.0, 3.0, dist);
          gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `
        varying vec2 vUv; varying vec3 vCol; varying float vFade;
        void main(){ float a = smoothstep(0.0, 1.0, vUv.y) * (1.0 - abs(vUv.x - 0.5) * 2.0); gl_FragColor = vec4(vCol * a * vFade, a * vFade); }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    });
    const streaks = new THREE.InstancedMesh(sGeo, sMat, sCount);
    const aCol = new Float32Array(sCount * 3);
    const cols = [0xff2e88, 0xa98bff, 0xffd27a, 0xffffff, 0x5cffc8].map((c) => new THREE.Color(c));
    for (let i = 0; i < sCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = rand(1.6, 7);
      const len = rand(1.2, 4.5);
      const t = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
      const zA = new THREE.Vector3(0, 0, 1);
      const n = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      m4.makeBasis(t.multiplyScalar(rand(0.015, 0.045)), zA.multiplyScalar(len), n);
      m4.setPosition(Math.cos(a) * r, Math.sin(a) * r, -rand(0, 70));
      streaks.setMatrixAt(i, m4);
      const c = cols[i % cols.length];
      aCol.set([c.r, c.g, c.b], i * 3);
    }
    sGeo.setAttribute('aCol', new THREE.InstancedBufferAttribute(aCol, 3));
    streaks.frustumCulled = false;
    tunnel.add(streaks);
    this.streakMat = sMat;

    // hoops to fly through
    const hoopCols = [0xff2e88, 0xa98bff, 0xffd27a];
    this.hoops = [];
    for (let k = 0; k < 7; k++) {
      const h = new THREE.Mesh(
        new THREE.TorusGeometry(2.3 + (k % 2) * 0.4, 0.03, 8, 160),
        new THREE.MeshBasicMaterial({ color: hoopCols[k % 3], transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      h.position.z = -5 - k * 5.6;
      tunnel.add(h);
      this.hoops.push(h);
    }
    this.tunnel = tunnel;
    this.scene.add(tunnel);
  }

  _buildShockwave() {
    const mk = (color) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.94, 1, 128),
        new THREE.ShaderMaterial({
          uniforms: { uA: { value: 0 }, uC: { value: new THREE.Color(color) } },
          vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
          fragmentShader: `uniform float uA; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC * uA, uA); }`,
          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        })
      );
      m.visible = false;
      this.scene.add(m);
      return m;
    };
    this.shock = [mk(0xffffff), mk(0xff2e88), mk(0xa98bff)];
  }

  _buildConfetti() {
    const n = this.lowPower ? 110 : 190;
    const geo = new THREE.PlaneGeometry(1, 1);
    const aIcon = new Float32Array(n);
    const aAlpha = new Float32Array(n);
    for (let i = 0; i < n; i++) aIcon[i] = i % 16;
    geo.setAttribute('aIcon', new THREE.InstancedBufferAttribute(aIcon, 1));
    const alphaAttr = new THREE.InstancedBufferAttribute(aAlpha, 1);
    alphaAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAlpha', alphaAttr);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAtlas: { value: this.atlas } },
      vertexShader: `
        attribute float aIcon; attribute float aAlpha; varying vec2 vUv; varying float vA;
        void main(){ float cx = mod(aIcon, 4.0), cy = floor(aIcon / 4.0);
          vUv = vec2((cx + uv.x) / 4.0, 1.0 - (cy + 1.0 - uv.y) / 4.0); vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uAtlas; varying vec2 vUv; varying float vA;
        void main(){ vec4 c = texture2D(uAtlas, vUv); if (c.a * vA < 0.02) discard; gl_FragColor = vec4(c.rgb, c.a * vA); }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    mesh.frustumCulled = false;
    mesh.visible = false;
    this.scene.add(mesh);
    this.confetti = {
      mesh, n, alphaAttr,
      p: Array.from({ length: n }, () => ({ pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: 0, vr: 0, s: 1, life: 0, max: 1 })),
      active: false,
    };
  }

  // ─────────────────────────────── selfie ───────────────────────────────
  setSelfie(selfie) {
    const { samples } = selfie;
    const faceTex = new THREE.CanvasTexture(selfie.circle);
    faceTex.colorSpace = THREE.SRGBColorSpace;
    this.screenMat.uniforms.uFace.value = faceTex;
    this.screenMat.uniforms.uHasFace.value = 1;

    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
    }
    const n = samples.count;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aUv', new THREE.BufferAttribute(samples.uv, 2));
    g.setAttribute('aColor', new THREE.BufferAttribute(samples.color, 3));
    const rnd = new Float32Array(n * 4);
    for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random();
    g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
    const grid = samples.grid;
    this.pUniforms = {
      uP1: { value: 0 }, uP2: { value: 0 }, uP3: { value: 0 }, uP4: { value: 0 },
      uProj: { value: 1 }, uGrid: { value: grid }, uSizeMul: { value: 1.35 },
      uStartC: { value: new THREE.Vector3() }, uStartS: { value: 1 },
      uScreenMat: { value: new THREE.Matrix4() }, uMergeMat: { value: new THREE.Matrix4() },
      uFaceD: { value: FACE_D }, uFaceOff: { value: FACE_OFF },
      uScreenScale: { value: 1 }, uMergeScale: { value: 1 },
      uFaceC: { value: new THREE.Vector3(0, 0, TUNNEL_FACE_Z) }, uFaceS: { value: 3.4 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.pUniforms,
      vertexShader: /* glsl */ `
        attribute vec2 aUv; attribute vec3 aColor; attribute vec4 aRand;
        uniform float uP1, uP2, uP3, uP4, uProj, uGrid, uSizeMul, uStartS, uFaceD, uFaceS, uScreenScale, uMergeScale;
        uniform vec3 uStartC, uFaceC; uniform vec2 uFaceOff; uniform mat4 uScreenMat, uMergeMat;
        varying vec3 vColor; varying float vAlpha; varying float vGlow;
        vec3 bez(vec3 a, vec3 b, vec3 c, vec3 d, float t){ float s = 1.0 - t; return s*s*s*a + 3.0*s*s*t*b + 3.0*s*t*t*c + t*t*t*d; }
        float eio(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }
        void main(){
          vec3 start = uStartC + vec3(aUv * uStartS, 0.0);
          vec3 scr = (uScreenMat * vec4(aUv * uFaceD + uFaceOff, 0.004, 1.0)).xyz;
          vec3 face = uFaceC + vec3(aUv * uFaceS, 0.0);
          vec3 mrg = (uMergeMat * vec4(aUv * uFaceD + uFaceOff, 0.004, 1.0)).xyz;
          float spStart = uStartS / uGrid, spScreen = uFaceD * uScreenScale / uGrid;
          float spFace = uFaceS / uGrid, spMerge = uFaceD * uMergeScale / uGrid;
          float r = length(aUv) * 2.0;
          vec3 p; float glow = 0.0; float alpha = 1.0; float sp;
          if (uP2 <= 0.0) {
            float delay = (1.0 - r) * 0.26 + aRand.x * 0.2;
            float t = clamp((uP1 - delay) / 0.54, 0.0, 1.0);
            float e = eio(t);
            vec3 dir = normalize(vec3(aRand.y - 0.5, aRand.z - 0.5, 0.7));
            vec3 c1 = start + vec3(aUv * 1.8, 1.6) + dir * 1.3;
            vec3 c2 = scr + vec3(0.0, 0.0, 2.4) + vec3(aRand.w - 0.5, aRand.y - 0.5, 0.0) * 1.8;
            p = bez(start, c1, c2, scr, e);
            float ang = e * 6.2831 * (1.1 + aRand.w) + aRand.x * 6.2831;
            float rad = sin(3.14159 * e) * (0.3 + aRand.y * 0.9);
            p.xy += vec2(cos(ang), sin(ang)) * rad;
            glow = sin(3.14159 * t);
            sp = mix(spStart, spScreen, e);
          } else if (uP3 <= 0.0) {
            float s = uP2;
            float ez = 1.0 - pow(1.0 - s, 4.0);
            float t = clamp((s - aRand.x * 0.22) / 0.78, 0.0, 1.0);
            float e = eio(t);
            p.xy = mix(scr.xy, face.xy, e);
            p.z = mix(scr.z, face.z, ez) - aRand.w * 7.0 * sin(3.14159 * ez);
            float ang = e * 12.566 * (0.5 + aRand.y) + aRand.z * 6.2831;
            float rad = sin(3.14159 * e) * (1.2 + aRand.w * 2.0);
            p.xy += vec2(cos(ang), sin(ang)) * rad;
            glow = sin(3.14159 * t);
            sp = mix(spScreen, spFace, e);
          } else if (uP4 <= 0.0) {
            float t = clamp((uP3 - aRand.x * 0.3) / 0.7, 0.0, 1.0);
            float e = t * t * (3.0 - 2.0 * t);
            p = mix(face, mrg, e);
            glow = sin(3.14159 * e) * 0.8;
            sp = mix(spFace, spMerge, e);
          } else {
            float t = uP4;
            vec3 dir = normalize(vec3(aUv * 2.2 + (aRand.yz - 0.5) * 1.6, aRand.w * 1.6 + 0.2));
            float speed = 2.0 + aRand.x * 10.0;
            p = mrg + dir * speed * (1.0 - pow(1.0 - t, 3.0));
            p.y -= t * t * 2.5;
            alpha = 1.0 - smoothstep(0.3, 1.0, t);
            glow = 1.0;
            sp = spMerge * 1.4;
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.0, sp * uSizeMul * (1.0 + glow * 0.7) * uProj / -mv.z);
          vColor = aColor; vAlpha = alpha; vGlow = glow;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor; varying float vAlpha; varying float vGlow;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.5 - 0.1 - vGlow * 0.3, d);
          vec3 col = vColor * (1.0 + vGlow * 0.7) + vec3(1.0, 0.35, 0.65) * vGlow * 0.3 * (1.0 - d * 2.0);
          gl_FragColor = vec4(col, soft * vAlpha);
        }`,
      transparent: true,
      depthWrite: false,
    });
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    pts.visible = false;
    pts.renderOrder = 5;
    this.particles = pts;
    this.particleCount = n;
    this.scene.add(pts);
    if (this.degraded) g.setDrawRange(0, Math.floor(n * 0.6));
  }

  // ─────────────────────────────── layout ───────────────────────────────
  setAnchor(el) {
    this.anchor = el;
    this._layoutHero();
  }

  /** world units per CSS pixel on the z=0 plane, for the resting camera */
  get k() {
    return (2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / innerHeight;
  }

  domToWorld(x, y) {
    const k = this.k;
    return new THREE.Vector3((x - innerWidth / 2) * k, (innerHeight / 2 - y) * k, 0);
  }

  _layoutHero() {
    if (!this.anchor) return;
    const r = this.anchor.getBoundingClientRect();
    this.heroOffscreen = r.bottom < -60 || r.top > innerHeight + 60;
    const c = this.domToWorld(r.left + r.width / 2, r.top + r.height / 2);
    this.heroPose.pos.copy(c);
    this.heroPose.scale = ((r.height * this.k) / PHONE_H) * 0.9;
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.backdrop.material.uniforms.uAspect.value = w / h;
    this.fireworks.resize(w, h, this.dpr);
    this._layoutHero();
  }

  /** phone scale once it glides to the centre: ~58% of the viewport height, never wider than 62% */
  centerScale() {
    const visH = 2 * CAMZ * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const visW = visH * this.camera.aspect;
    return Math.min((visH * 0.58) / PHONE_H, (visW * 0.62) / 1.0);
  }

  setHover(v) {
    this.hover = v ? 1 : 0;
  }

  // ─────────────────────────────── cinematic ───────────────────────────────
  startCinematic(startRect) {
    const c = this.domToWorld(startRect.left + startRect.width / 2, startRect.top + startRect.height / 2);
    this.pUniforms.uStartC.value.copy(c);
    this.pUniforms.uStartS.value = startRect.width * this.k;
    this.mode = 'cine';
    this.cineT = 0;
    this.phoneFrom = { pos: this.phone.position.clone(), rot: this.phone.rotation.clone(), scale: this.phone.scale.x };
    this.floaters.forEach((f) => (f.userData.from = f.position.clone()));
    this.shakeT = -1;
  }

  /** Jump straight to the end state (skip button) */
  finishCinematic() {
    this.mode = 'feed';
    this.cineT = -1;
    this.particles && (this.particles.visible = false);
    this.tunnel.visible = false;
    this.phone.visible = false;
    this.halo.visible = false;
    this.floaters.forEach((f) => (f.visible = false));
    this.backdrop.material.uniforms.uAlpha.value = 0;
    this.shock.forEach((s) => (s.visible = false));
    this.camera.position.set(0, 0, CAMZ);
    this.camera.fov = FOV;
    this.camera.updateProjectionMatrix();
  }

  /** Back to the landing state (« revoir ») */
  resetHero() {
    this.mode = 'hero';
    this.cineT = -1;
    this.phone.visible = true;
    this.halo.visible = true;
    this.floaters.forEach((f) => (f.visible = true));
    this.camera.position.set(0, 0, CAMZ);
    this.camera.fov = FOV;
    this.camera.updateProjectionMatrix();
    this.screenMat.uniforms.uWhite.value = 0;
    this.screenMat.uniforms.uFaceMix.value = 0;
    this.particles && (this.particles.visible = false);
    this.confetti.mesh.visible = false;
    this.confetti.active = false;
  }

  _burstConfetti(center) {
    const C = this.confetti;
    C.active = true;
    C.mesh.visible = true;
    C.p.forEach((p) => {
      p.pos.copy(center).add(new THREE.Vector3(rand(-0.6, 0.6), rand(-1, 1), rand(-0.2, 0.2)));
      const a = Math.random() * Math.PI * 2;
      const sp = rand(4, 15);
      p.vel.set(Math.cos(a) * sp, Math.sin(a) * sp + 2.5, rand(3, 16));
      p.rot = rand(0, 6.28);
      p.vr = rand(-6, 6);
      p.s = rand(0.35, 0.8);
      p.max = rand(1.3, 2.4);
      p.life = p.max;
    });
  }

  _updateConfetti(dt) {
    const C = this.confetti;
    if (!C.active) return;
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    let alive = 0;
    C.p.forEach((p, i) => {
      p.life -= dt;
      if (p.life > 0) alive++;
      p.vel.multiplyScalar(Math.pow(0.965, dt * 60));
      p.vel.y -= 9 * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.rot += p.vr * dt;
      e.set(p.rot * 0.3, p.rot * 0.5, p.rot);
      q.setFromEuler(e);
      s.setScalar(p.s);
      m4.compose(p.pos, q, s);
      C.mesh.setMatrixAt(i, m4);
      C.alphaAttr.array[i] = Math.max(0, Math.min(1, (p.life / p.max) * 1.6));
    });
    C.mesh.instanceMatrix.needsUpdate = true;
    C.alphaAttr.needsUpdate = true;
    if (!alive) {
      C.active = false;
      C.mesh.visible = false;
    }
  }

  _cinematic(t, dt) {
    const U = this.pUniforms;
    const cam = this.camera;
    const phone = this.phone;
    const sm = this.screenMat.uniforms;

    // particles
    this.particles.visible = t >= T.handoff && t < T.end;
    U.uP1.value = seg(t, T.absorb[0], T.absorb[1]);
    U.uP2.value = t >= T.tunnel[0] ? seg(t, T.tunnel[0], T.tunnel[1]) + 1e-5 : 0;
    U.uP3.value = t >= T.collapse[0] ? seg(t, T.collapse[0], T.collapse[1]) + 1e-5 : 0;
    U.uP4.value = t >= T.explode ? seg(t, T.explode, T.explode + 1.4) + 1e-5 : 0;

    // phone: face the viewer, glide to centre, glow up
    const f = this.phoneFrom;
    if (t < T.flash1 + 0.12) {
      phone.visible = true;
      const c = easeInOutCubic(seg(t, T.center[0], T.center[1]));
      const r = easeInOutCubic(seg(t, 0.1, T.center[1]));
      phone.position.lerpVectors(f.pos, new THREE.Vector3(0, 0, 0), c);
      phone.rotation.set(lerp(f.rot.x, 0, r), lerp(f.rot.y, 0, r) + Math.sin(t * 9) * 0.02 * (1 - r), lerp(f.rot.z, 0, r));
      phone.scale.setScalar(lerp(f.scale, this.centerScale(), c));
      sm.uGlow.value = 0.35 + seg(t, 0.3, 2.6) * 1.1;
      sm.uFaceMix.value = seg(t, 2.35, 2.85);
      sm.uWhite.value = Math.pow(seg(t, T.dive[0] + 0.25, T.flash1), 2);
    } else if (t < T.mergeFly[0]) {
      phone.visible = false;
    } else if (t < T.explode + 0.02) {
      // the phone comes back from the far end of the tunnel to merge with the face
      phone.visible = true;
      const m = easeOutCubic(seg(t, T.mergeFly[0], T.mergeFly[1]));
      phone.position.set(0, 0, lerp(-115, TUNNEL_FACE_Z - 0.7, m));
      phone.rotation.set(0, lerp(-Math.PI * 3, 0, m), lerp(0.6, 0, m));
      phone.scale.setScalar(3.1);
      sm.uWhite.value = 0;
      sm.uFaceMix.value = 0;
      sm.uGlow.value = 0.6 + seg(t, T.collapse[0], T.explode) * 1.4;
    } else {
      phone.visible = false;
    }
    phone.updateMatrixWorld(true);
    this.screen.updateMatrixWorld(true);
    if (t < T.flash1 + 0.12) {
      U.uScreenMat.value.copy(this.screen.matrixWorld);
      U.uScreenScale.value = phone.scale.x;
    }
    U.uMergeMat.value.copy(this.screen.matrixWorld);
    U.uMergeScale.value = 3.1;

    // halo & floaters get sucked into the screen
    const suck = easeInCubic(seg(t, 0.4, 2.5));
    this.halo.visible = suck < 0.999;
    this.halo.scale.setScalar(phone.scale.x * (1 - suck));
    this.halo.position.copy(phone.position);
    this.floaters.forEach((m, i) => {
      const u = m.userData;
      const s = easeInCubic(seg(t, 0.55 + i * 0.12, 1.75 + i * 0.12));
      m.visible = s < 0.995;
      const target = phone.position.clone().add(new THREE.Vector3(0, FACE_OFF.y, 0.1));
      const ang = s * 7 + u.phase;
      const rad = (1 - s) * 0.8 * Math.sin(s * Math.PI);
      m.position.lerpVectors(u.from, target, s).add(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, 0));
      m.scale.setScalar(u.s * phone.scale.x * (1 - s));
      m.rotation.z += dt * (2 + s * 14) * Math.sign(u.spin);
    });

    // camera: dive through the window, then race down the tunnel
    if (t < T.dive[0]) {
      cam.position.set(0, 0, CAMZ);
      cam.fov = FOV;
    } else if (t < T.tunnel[0]) {
      const d = easeInCubic(seg(t, T.dive[0], T.dive[1]));
      cam.position.set(0, 0, lerp(CAMZ, 0.15, d));
      cam.fov = lerp(FOV, 72, d);
    } else {
      const d = easeOutCubic(seg(t, T.tunnel[0], T.tunnel[1]));
      cam.position.set(Math.sin(t * 1.7) * 0.25 * (1 - d), Math.cos(t * 1.3) * 0.2 * (1 - d), lerp(0.15, TUNNEL_CAM_END, d));
      cam.fov = lerp(72, 62, d);
      cam.rotation.z = Math.sin(t * 0.9) * 0.08 * (1 - d);
    }
    if (this.shakeT >= 0) {
      const k = Math.max(0, 1 - (t - this.shakeT) / 0.7);
      cam.position.x += (Math.random() - 0.5) * 0.35 * k * k;
      cam.position.y += (Math.random() - 0.5) * 0.35 * k * k;
    }
    cam.updateProjectionMatrix();

    // backdrop: the inside of the window
    const bIn = seg(t, T.dive[0] + 0.1, T.flash1);
    const bOut = 1 - seg(t, T.reveal + 0.05, T.reveal + 0.8);
    this.backdrop.material.uniforms.uAlpha.value = Math.min(bIn, bOut);

    // tunnel
    this.tunnel.visible = t >= T.flash1 - 0.05 && t < T.reveal;
    this.tunnelMat.uniforms.uCamZ.value = cam.position.z;
    this.streakMat.uniforms.uCamZ.value = cam.position.z;
    this.hoops.forEach((h, i) => {
      h.rotation.z = t * (i % 2 ? 0.8 : -0.8);
      const dist = cam.position.z - h.position.z;
      h.material.opacity = 0.85 * smooth(clamp(dist / 3)) * smooth(clamp((40 - dist) / 15));
    });

    // merge: shockwave + confetti + shake
    if (t >= T.explode && !this._exploded) {
      this._exploded = true;
      this.shakeT = t;
      const c = new THREE.Vector3(0, 0, TUNNEL_FACE_Z - 0.4);
      this._burstConfetti(c);
      this.shock.forEach((s, i) => {
        s.visible = true;
        s.position.copy(c);
        s.userData.t0 = t + i * 0.08;
      });
    }
    this.shock.forEach((s, i) => {
      if (!s.visible) return;
      const k = seg(t, s.userData.t0, s.userData.t0 + 0.9);
      s.scale.setScalar(0.3 + easeOutExpo(k) * (7 + i * 2.5));
      s.material.uniforms.uA.value = (1 - k) * (k > 0 ? 1 : 0) * 0.9;
      if (k >= 1) s.visible = false;
    });

    if (t >= T.end) {
      this.finishCinematic();
      this._exploded = false;
    }
  }

  _hero(dt) {
    const p = this.phone;
    this.pointerS.lerp(this.pointer, 1 - Math.pow(0.001, dt));
    this.hoverS = lerp(this.hoverS, this.hover, 1 - Math.pow(0.002, dt));
    const t = this.time;
    const hp = this.heroPose;
    p.visible = true;
    p.position.set(hp.pos.x, hp.pos.y + Math.sin(t * 1.1) * 0.06 * hp.scale, 0);
    p.scale.setScalar(hp.scale * (1 + this.hoverS * 0.06));
    p.rotation.set(
      0.08 - this.pointerS.y * 0.18 + Math.sin(t * 0.7) * 0.03,
      -0.32 + this.pointerS.x * 0.35 + Math.sin(t * 0.5) * 0.06,
      0.04 + Math.sin(t * 0.6) * 0.02
    );
    this.screenMat.uniforms.uGlow.value = 0.35 + this.hoverS * 0.7;
    this.halo.position.copy(p.position);
    this.halo.scale.setScalar(hp.scale);
    this.floaters.forEach((m) => {
      const u = m.userData;
      m.visible = true;
      m.position.set(
        hp.pos.x + (u.home.x + Math.sin(t * 0.8 + u.phase) * 0.06) * hp.scale,
        hp.pos.y + (u.home.y + Math.sin(t * 1.1 + u.phase) * 0.1) * hp.scale,
        u.home.z * hp.scale
      );
      m.scale.setScalar(u.s * hp.scale * (1 + this.hoverS * 0.15));
      m.rotation.set(Math.sin(t * 0.9 + u.phase) * 0.35, t * u.spin + this.pointerS.x * 0.4, Math.sin(t * 0.7 + u.phase) * 0.2);
    });
  }

  // ─────────────────────────────── loop ───────────────────────────────
  /** returns true when something was drawn */
  update(dt) {
    this.time += dt;
    const sm = this.screenMat.uniforms;
    sm.uTime.value = this.time;
    this.backdrop.material.uniforms.uTime.value = this.time;
    this.tunnelMat.uniforms.uTime.value = this.time;
    const ringSpeed = 1 + this.hoverS * 3 + (this.mode === 'cine' ? 4 : 0);
    this.rings.forEach((r, i) => (r.rotation.z += dt * (0.25 + i * 0.12) * (i % 2 ? -1 : 1) * ringSpeed));
    this.dust.rotation.y += dt * 0.15 * ringSpeed;

    if (this.mode === 'hero') {
      this._layoutHero();
      this._hero(dt);
    }
    else if (this.mode === 'cine') {
      this.cineT += dt;
      this._cinematic(this.cineT, dt);
    }
    if (this.pUniforms) {
      this.pUniforms.uProj.value =
        (this.renderer.getDrawingBufferSize(new THREE.Vector2()).y) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    }
    this._updateConfetti(dt);
    this.fireworks.update(dt);

    const drawScene =
      !this.hideScene && (this.mode === 'cine' || this.confetti.active || (this.mode === 'hero' && !this.heroOffscreen));
    this.renderer.clear();
    if (drawScene) this.renderer.render(this.scene, this.camera);
    this.fireworks.render(this.renderer);
    this._watchPerf(dt);
  }

  _watchPerf(dt) {
    if (this.degraded) return;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 50) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 1 / 42) {
      // keep the motion fluid on modest phones: fewer pixels, fewer particles
      this.degraded = true;
      this.dpr = Math.min(this.dpr, 1.25);
      this.resize();
      if (this.particles) {
        this.particles.geometry.setDrawRange(0, Math.floor(this.particleCount * 0.6));
        this.pUniforms.uSizeMul.value = 1.7;
      }
    }
  }
}
