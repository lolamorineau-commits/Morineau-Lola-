// GPU-drawn, CPU-simulated fireworks in screen pixels (y up). Heart, ring, peony, willow & glitter shells.
import * as THREE from 'three';
import { rand, pick } from './util.js';

const PALETTES = [
  ['#ff2e88', '#ff7ab6', '#ffd27a'],
  ['#a98bff', '#5cffc8', '#ffffff'],
  ['#ff9a6b', '#fff3ea', '#ff2e88'],
  ['#ffd27a', '#fff1b8', '#ffb627'],
  ['#ff2e88', '#a98bff', '#5cffc8', '#ffd27a'],
].map((p) => p.map((c) => new THREE.Color(c)));

const TYPES = ['peony', 'heart', 'ring', 'willow', 'glitter', 'double', 'heart', 'peony'];
const TRAIL = 4; // each spark is drawn with 3 fading ghosts behind it: glowing streaks

export class Fireworks {
  constructor(max = 9000) {
    this.max = max;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 2);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.base = new Float32Array(max); // base size
    this.drag = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.kind = new Uint8Array(max); // 0 dead, 1 spark, 2 rocket, 3 glitter, 4 willow
    this.cursor = 0;
    this.alive = 0;
    this.queue = [];
    this.clock = 0;
    // render buffers (spark + its trail ghosts)
    this.rPos = new Float32Array(max * TRAIL * 3);
    this.rCol = new Float32Array(max * TRAIL * 3);
    this.rSize = new Float32Array(max * TRAIL);
    this.rAlpha = new Float32Array(max * TRAIL);

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.rPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.rCol, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.rSize, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.rAlpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uDpr: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        uniform float uDpr; varying vec3 vColor; varying float vAlpha;
        void main(){
          vColor = aColor; vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aAlpha > 0.001 ? aSize * uDpr : 0.0;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor; varying float vAlpha;
        void main(){
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float core = exp(-d * d * 5.0);
          vec3 c = mix(vColor, vec3(1.0), core * 0.55);
          gl_FragColor = vec4(c, core * vAlpha);
        }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.scene.add(this.points);
  }

  resize(w, h, dpr) {
    this.W = w;
    this.H = h;
    this.camera.right = w;
    this.camera.top = h;
    this.camera.updateProjectionMatrix();
    this.mat.uniforms.uDpr.value = dpr;
  }

  get active() {
    return this.alive > 0 || this.queue.length > 0;
  }

  spawn(x, y, vx, vy, color, size, life, kind = 1, drag = 0.97, grav = 1) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    if (this.kind[i] === 0) this.alive++;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = 0;
    this.vel[i * 2] = vx;
    this.vel[i * 2 + 1] = vy;
    this.col[i * 3] = color.r;
    this.col[i * 3 + 1] = color.g;
    this.col[i * 3 + 2] = color.b;
    this.base[i] = size;
    this.size[i] = size;
    this.alpha[i] = 1;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.kind[i] = kind;
    this.drag[i] = drag;
    this.grav[i] = grav;
    return i;
  }

  /** Launch a shell from the bottom of the screen towards (x, y) in DOM coords (y down). */
  launch(x, y, type = pick(TYPES), palette = pick(PALETTES), delay = 0) {
    this.queue.push({ at: this.clock + delay, x, y, type, palette, rocket: true });
  }

  /** Immediate explosion at DOM coords. */
  burst(x, y, type = pick(TYPES), palette = pick(PALETTES), delay = 0, scale = 1) {
    this.queue.push({ at: this.clock + delay, x, y, type, palette, rocket: false, scale });
  }

  /** A full show: an instant opening salvo, then n shells spread over `duration` seconds. */
  show(duration = 3.5, n = 14) {
    const W = this.W, H = this.H;
    [[0.5, 0.3, 'heart'], [0.22, 0.38, 'peony'], [0.78, 0.36, 'double'], [0.36, 0.2, 'glitter'], [0.64, 0.22, 'ring']].forEach(([fx, fy, type], j) =>
      this.burst(W * fx, H * fy, type, PALETTES[j % PALETTES.length], j * 0.12, j ? 0.9 : 1.15)
    );
    for (let k = 0; k < n; k++) {
      const d = (k / n) * duration + rand(0, 0.25);
      this.launch(rand(W * 0.12, W * 0.88), rand(H * 0.12, H * 0.45), undefined, undefined, d);
    }
    // grand finale: simultaneous hearts
    [0.25, 0.5, 0.75].forEach((fx, j) =>
      this.launch(W * fx, H * rand(0.2, 0.32), 'heart', PALETTES[j % PALETTES.length], duration + 0.1 + j * 0.08)
    );
  }

  _explode(x, yUp, type, palette, scale = 1) {
    const m = Math.min(this.W, this.H);
    const S = m * 0.46 * scale;
    // sparks sized for the screen: never tiny on phones, never blobby on desktops
    const sz = Math.min(9, Math.max(5.5, m / 105)) * Math.sqrt(scale);
    const c = () => pick(palette);
    // bloom: a short, soft flash at the heart of every burst
    this.spawn(x, yUp, 0, 0, palette[0].clone().lerp(new THREE.Color('#fff'), 0.45), Math.min(220, S * 0.75), 0.32, 1, 1, 0);
    this.spawn(x, yUp, 0, 0, new THREE.Color('#fff'), Math.min(90, S * 0.28), 0.18, 1, 1, 0);
    switch (type) {
      case 'heart': {
        const n = 180;
        const col = palette[0];
        for (let k = 0; k < n; k++) {
          const t = (k / n) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3) / 17;
          const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
          const s = S * rand(0.96, 1.04);
          this.spawn(x, yUp, hx * s, hy * s, k % 9 === 0 ? palette[1] : col, sz * 1.1, rand(1.3, 1.7), 3, 0.955, 0.25);
        }
        for (let k = 0; k < 40; k++) {
          const a = rand(0, Math.PI * 2);
          const s = rand(0.1, 0.4) * S;
          this.spawn(x, yUp, Math.cos(a) * s, Math.sin(a) * s, palette[2] || palette[1], sz * 0.8, rand(0.8, 1.3), 1, 0.95, 0.4);
        }
        break;
      }
      case 'ring': {
        const n = 140;
        const tilt = rand(0.35, 0.9);
        const rot = rand(0, Math.PI);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          let vx = Math.cos(a), vy = Math.sin(a) * tilt;
          const cx = vx * Math.cos(rot) - vy * Math.sin(rot);
          const cy = vx * Math.sin(rot) + vy * Math.cos(rot);
          const s = S * rand(0.95, 1.05);
          this.spawn(x, yUp, cx * s, cy * s, c(), sz, rand(1.2, 1.6), 1, 0.96, 0.5);
        }
        break;
      }
      case 'willow': {
        const gold = new THREE.Color('#ffd27a');
        for (let k = 0; k < 130; k++) {
          const a = rand(0, Math.PI * 2);
          const z = rand(-1, 1);
          const r = Math.sqrt(1 - z * z);
          const s = S * rand(0.55, 0.85);
          this.spawn(x, yUp, Math.cos(a) * r * s, Math.sin(a) * r * s, gold, sz * 0.95, rand(2.2, 2.9), 4, 0.94, 0.55);
        }
        break;
      }
      case 'glitter': {
        for (let k = 0; k < 210; k++) {
          const a = rand(0, Math.PI * 2);
          const z = rand(-1, 1);
          const r = Math.sqrt(1 - z * z);
          const s = S * rand(0.6, 1.0);
          this.spawn(x, yUp, Math.cos(a) * r * s, Math.sin(a) * r * s, c(), sz * 0.85, rand(1.4, 2.0), 3, 0.955, 0.6);
        }
        break;
      }
      case 'double': {
        this._explode(x, yUp, 'peony', palette, scale);
        const inner = PALETTES[(PALETTES.indexOf(palette) + 1) % PALETTES.length];
        this._explode(x, yUp, 'ring', inner, scale * 0.5);
        break;
      }
      default: {
        // peony
        for (let k = 0; k < 230; k++) {
          const a = rand(0, Math.PI * 2);
          const z = rand(-1, 1);
          const r = Math.sqrt(1 - z * z);
          const s = S * rand(0.85, 1.05);
          this.spawn(x, yUp, Math.cos(a) * r * s, Math.sin(a) * r * s, c(), sz, rand(1.1, 1.6), 1, 0.96, 0.55);
        }
      }
    }
  }

  update(dt) {
    this.clock += dt;
    const H = this.H;
    // scheduled shells
    for (let q = this.queue.length - 1; q >= 0; q--) {
      const s = this.queue[q];
      if (s.at > this.clock) continue;
      this.queue.splice(q, 1);
      if (s.rocket) {
        const yUp = H - s.y;
        const g = H * 0.9;
        const h = Math.max(60, yUp + 20);
        const vy = Math.sqrt(2 * g * h);
        const i = this.spawn(s.x + rand(-30, 30), -20, rand(-20, 20), vy, new THREE.Color('#fff1d6'), 5, 4, 2, 1, 1);
        this.rocketData = this.rocketData || new Map();
        this.rocketData.set(i, s);
      } else {
        this._explode(s.x, H - s.y, s.type, s.palette, s.scale || 1);
      }
    }

    const g = H * 0.9;
    const f = dt * 60;
    for (let i = 0; i < this.max; i++) {
      const k = this.kind[i];
      if (!k) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        this.kind[i] = 0;
        this.alpha[i] = 0;
        this.alive--;
        continue;
      }
      const d = Math.pow(this.drag[i], f);
      this.vel[i * 2] *= d;
      this.vel[i * 2 + 1] = this.vel[i * 2 + 1] * d - g * this.grav[i] * dt;
      this.pos[i * 3] += this.vel[i * 2] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 2 + 1] * dt;
      const lr = this.life[i] / this.maxLife[i];

      if (k === 2) {
        // rocket: trail + explode at apex
        if (Math.random() < 0.9)
          this.spawn(this.pos[i * 3] + rand(-1.5, 1.5), this.pos[i * 3 + 1] - 4, rand(-15, 15), rand(-40, -10),
            new THREE.Color('#ffc46b'), 3, rand(0.25, 0.5), 1, 0.92, 0.2);
        if (this.vel[i * 2 + 1] <= 40) {
          const s = this.rocketData && this.rocketData.get(i);
          this.kind[i] = 0;
          this.alpha[i] = 0;
          this.alive--;
          if (s) {
            this.rocketData.delete(i);
            this._explode(this.pos[i * 3], this.pos[i * 3 + 1], s.type, s.palette);
          }
        }
        continue;
      }
      let a = Math.pow(lr, 0.85);
      if (k === 3) a *= Math.random() < 0.35 ? 0.15 : 1; // glitter twinkle
      if (k === 4 && Math.random() < 0.08)
        this.spawn(this.pos[i * 3], this.pos[i * 3 + 1], 0, -20, new THREE.Color('#ffb627'), this.base[i] * 0.5, 0.6, 1, 0.9, 0.3);
      this.alpha[i] = a;
      this.size[i] = this.base[i] * (0.55 + 0.45 * lr);
    }
    // write sparks + trail ghosts (positions stepped back along the velocity)
    const rp = this.rPos, rc = this.rCol, rs = this.rSize, ra = this.rAlpha;
    for (let i = 0; i < this.max; i++) {
      const a = this.kind[i] ? this.alpha[i] : 0;
      const x = this.pos[i * 3], y = this.pos[i * 3 + 1];
      const vx = this.vel[i * 2], vy = this.vel[i * 2 + 1];
      for (let j = 0; j < TRAIL; j++) {
        const o = i * TRAIL + j;
        const back = j * 0.016;
        rp[o * 3] = x - vx * back;
        rp[o * 3 + 1] = y - vy * back;
        rc[o * 3] = this.col[i * 3];
        rc[o * 3 + 1] = this.col[i * 3 + 1];
        rc[o * 3 + 2] = this.col[i * 3 + 2];
        rs[o] = this.size[i] * (1 - j * 0.2);
        ra[o] = a * (j ? 0.55 / j : 1);
      }
    }
    const attr = this.geo.attributes;
    attr.position.needsUpdate = true;
    attr.aColor.needsUpdate = true;
    attr.aSize.needsUpdate = true;
    attr.aAlpha.needsUpdate = true;
  }

  render(renderer) {
    if (!this.active) return;
    renderer.render(this.scene, this.camera);
  }
}
