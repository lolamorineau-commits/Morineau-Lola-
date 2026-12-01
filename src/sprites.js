// Procedural illustration atlas — every icon is drawn from scratch with canvas paths.
// 4 × 4 cells of 256 px. Used by the tunnel, the explosion confetti and the hero glow.

export const ICONS = [
  'heart', 'bubble', 'play', 'sparkle',
  'plus1', 'follower', 'flame', 'crown',
  'bell', 'thumb', 'eye', 'bolt',
  'likes', 'starEyes', 'plane', 'ribbon',
];

const CELL = 256;

export function heartPath(cx, cy, s) {
  const p = new Path2D();
  p.moveTo(cx, cy + s * 0.36);
  p.bezierCurveTo(cx - s * 0.62, cy - s * 0.04, cx - s * 0.36, cy - s * 0.58, cx, cy - s * 0.22);
  p.bezierCurveTo(cx + s * 0.36, cy - s * 0.58, cx + s * 0.62, cy - s * 0.04, cx, cy + s * 0.36);
  return p;
}

function roundRect(x, y, w, h, r) {
  const p = new Path2D();
  p.moveTo(x + r, y);
  p.arcTo(x + w, y, x + w, y + h, r);
  p.arcTo(x + w, y + h, x, y + h, r);
  p.arcTo(x, y + h, x, y, r);
  p.arcTo(x, y, x + w, y, r);
  p.closePath();
  return p;
}

function sparklePath(cx, cy, r, k = 0.18) {
  const p = new Path2D();
  p.moveTo(cx, cy - r);
  p.quadraticCurveTo(cx + r * k, cy - r * k, cx + r, cy);
  p.quadraticCurveTo(cx + r * k, cy + r * k, cx, cy + r);
  p.quadraticCurveTo(cx - r * k, cy + r * k, cx - r, cy);
  p.quadraticCurveTo(cx - r * k, cy - r * k, cx, cy - r);
  return p;
}

function grad(x, c0, c1, y0 = 30, y1 = 226) {
  const g = x.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, c0);
  g.addColorStop(1, c1);
  return g;
}

function gloss(x, path) {
  x.save();
  x.clip(path);
  const g = x.createLinearGradient(0, 20, 0, 140);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.beginPath();
  x.ellipse(118, 70, 90, 52, -0.25, 0, Math.PI * 2);
  x.fill();
  x.restore();
}

const DRAW = {
  heart(x) {
    const p = heartPath(128, 138, 210);
    x.fillStyle = grad(x, '#ff7ab6', '#ff1f6d');
    x.fill(p);
    gloss(x, p);
  },
  bubble(x) {
    const p = roundRect(28, 44, 200, 140, 56);
    p.moveTo(70, 176);
    p.lineTo(52, 228);
    p.lineTo(118, 182);
    x.fillStyle = grad(x, '#ffffff', '#e6dcff');
    x.fill(p);
    x.fillStyle = '#8a5cff';
    [88, 128, 168].forEach((cx) => {
      x.beginPath();
      x.arc(cx, 114, 13, 0, Math.PI * 2);
      x.fill();
    });
  },
  play(x) {
    const p = roundRect(28, 52, 200, 152, 46);
    x.fillStyle = grad(x, '#ff6a5c', '#ff2e88');
    x.fill(p);
    gloss(x, p);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(106, 92);
    x.lineTo(166, 128);
    x.lineTo(106, 164);
    x.closePath();
    x.fill();
  },
  sparkle(x) {
    x.fillStyle = grad(x, '#fff6d8', '#ffc04d');
    x.fill(sparklePath(128, 128, 112));
    x.fillStyle = '#fff';
    x.fill(sparklePath(128, 128, 40, 0.3));
  },
  plus1(x) {
    const p = roundRect(18, 70, 220, 116, 58);
    x.fillStyle = grad(x, '#7dffd6', '#18d69a', 70, 186);
    x.fill(p);
    x.fillStyle = '#063d2c';
    x.font = '800 86px system-ui, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('+1', 128, 132);
  },
  follower(x) {
    x.fillStyle = grad(x, '#b69bff', '#7b3cff');
    x.beginPath();
    x.arc(128, 128, 108, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(112, 104, 30, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(112, 172, 54, 34, 0, Math.PI, 0);
    x.fill();
    x.fillRect(166, 112, 44, 12);
    x.fillRect(182, 96, 12, 44);
  },
  flame(x) {
    const p = new Path2D();
    p.moveTo(128, 18);
    p.bezierCurveTo(190, 80, 214, 130, 200, 172);
    p.bezierCurveTo(186, 216, 150, 238, 128, 238);
    p.bezierCurveTo(90, 238, 54, 210, 54, 164);
    p.bezierCurveTo(54, 128, 78, 104, 92, 84);
    p.bezierCurveTo(96, 112, 108, 124, 118, 128);
    p.bezierCurveTo(112, 84, 116, 50, 128, 18);
    x.fillStyle = grad(x, '#ffe07a', '#ff3d6e', 18, 238);
    x.fill(p);
    const q = new Path2D();
    q.moveTo(128, 120);
    q.bezierCurveTo(160, 156, 166, 188, 150, 210);
    q.bezierCurveTo(138, 226, 112, 226, 102, 206);
    q.bezierCurveTo(92, 184, 112, 164, 128, 120);
    x.fillStyle = '#fff4c8';
    x.fill(q);
  },
  crown(x) {
    const p = new Path2D();
    p.moveTo(30, 196);
    p.lineTo(40, 80);
    p.lineTo(90, 132);
    p.lineTo(128, 52);
    p.lineTo(166, 132);
    p.lineTo(216, 80);
    p.lineTo(226, 196);
    p.closePath();
    x.fillStyle = grad(x, '#fff1b8', '#ffb627', 52, 196);
    x.fill(p);
    gloss(x, p);
    x.fillStyle = '#ff2e88';
    [[40, 74], [128, 46], [216, 74]].forEach(([cx, cy]) => {
      x.beginPath();
      x.arc(cx, cy, 16, 0, Math.PI * 2);
      x.fill();
    });
    x.fillStyle = '#ffb627';
    x.fill(roundRect(30, 200, 196, 26, 10));
  },
  bell(x) {
    const p = new Path2D();
    p.moveTo(128, 34);
    p.bezierCurveTo(74, 34, 66, 84, 66, 120);
    p.bezierCurveTo(66, 160, 44, 178, 40, 190);
    p.lineTo(216, 190);
    p.bezierCurveTo(212, 178, 190, 160, 190, 120);
    p.bezierCurveTo(190, 84, 182, 34, 128, 34);
    x.fillStyle = grad(x, '#fff', '#ffd9ec');
    x.fill(p);
    x.beginPath();
    x.arc(128, 204, 22, 0, Math.PI);
    x.fill();
    x.fillStyle = '#ff2e88';
    x.beginPath();
    x.arc(196, 64, 34, 0, Math.PI * 2);
    x.fill();
  },
  thumb(x) {
    const p = new Path2D();
    p.moveTo(48, 118);
    p.lineTo(90, 118);
    p.lineTo(130, 40);
    p.bezierCurveTo(156, 40, 162, 64, 156, 90);
    p.lineTo(148, 112);
    p.lineTo(206, 112);
    p.bezierCurveTo(228, 112, 232, 136, 220, 148);
    p.bezierCurveTo(230, 160, 222, 178, 210, 182);
    p.bezierCurveTo(216, 198, 204, 214, 190, 214);
    p.lineTo(90, 214);
    p.lineTo(48, 214);
    p.closePath();
    x.fillStyle = grad(x, '#c7b4ff', '#7b3cff');
    x.fill(p);
    gloss(x, p);
  },
  eye(x) {
    const p = new Path2D();
    p.moveTo(16, 128);
    p.bezierCurveTo(70, 50, 186, 50, 240, 128);
    p.bezierCurveTo(186, 206, 70, 206, 16, 128);
    x.fillStyle = '#fff';
    x.fill(p);
    x.fillStyle = grad(x, '#ff7ab6', '#7b3cff', 80, 176);
    x.beginPath();
    x.arc(128, 128, 48, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#1a0826';
    x.beginPath();
    x.arc(128, 128, 22, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(142, 114, 10, 0, Math.PI * 2);
    x.fill();
  },
  bolt(x) {
    const p = new Path2D();
    p.moveTo(150, 14);
    p.lineTo(52, 146);
    p.lineTo(120, 146);
    p.lineTo(100, 242);
    p.lineTo(204, 104);
    p.lineTo(134, 104);
    p.closePath();
    x.fillStyle = grad(x, '#fff4b0', '#ffb000', 14, 242);
    x.fill(p);
  },
  likes(x) {
    const p = roundRect(10, 78, 236, 100, 50);
    x.fillStyle = grad(x, '#ff5c9e', '#e0005f', 78, 178);
    x.fill(p);
    x.fillStyle = '#fff';
    x.fill(heartPath(62, 130, 74));
    x.font = '800 58px system-ui, sans-serif';
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.fillText('12k', 102, 130);
  },
  starEyes(x) {
    x.fillStyle = grad(x, '#ffe680', '#ffb000');
    x.beginPath();
    x.arc(128, 128, 110, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#ff2e88';
    x.fill(sparklePath(86, 108, 34, 0.32));
    x.fill(sparklePath(170, 108, 34, 0.32));
    x.fillStyle = '#5a0f2a';
    x.beginPath();
    x.moveTo(70, 150);
    x.quadraticCurveTo(128, 228, 186, 150);
    x.closePath();
    x.fill();
  },
  plane(x) {
    const p = new Path2D();
    p.moveTo(22, 120);
    p.lineTo(234, 30);
    p.lineTo(170, 226);
    p.lineTo(126, 150);
    p.closePath();
    x.fillStyle = grad(x, '#ffffff', '#c9f6ff');
    x.fill(p);
    x.fillStyle = '#7fd8ff';
    x.beginPath();
    x.moveTo(126, 150);
    x.lineTo(234, 30);
    x.lineTo(136, 194);
    x.closePath();
    x.fill();
  },
  ribbon(x) {
    x.strokeStyle = grad(x, '#ffd27a', '#ff2e88');
    x.lineWidth = 34;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(30, 200);
    x.bezierCurveTo(70, 40, 120, 220, 160, 90);
    x.bezierCurveTo(180, 40, 210, 50, 226, 60);
    x.stroke();
  },
};

let cached = null;
export function iconAtlas() {
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CELL * 4;
  const ctx = canvas.getContext('2d');
  ICONS.forEach((name, i) => {
    ctx.save();
    ctx.translate((i % 4) * CELL, ((i / 4) | 0) * CELL);
    ctx.beginPath();
    ctx.rect(0, 0, CELL, CELL);
    ctx.clip();
    // tiny inset so mipmaps don't bleed between cells
    ctx.translate(CELL * 0.04, CELL * 0.04);
    ctx.scale(0.92, 0.92);
    DRAW[name](ctx);
    ctx.restore();
  });
  cached = { canvas, cols: 4, count: ICONS.length };
  return cached;
}

/** Soft round glow texture used for particles */
export function glowCanvas(size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}
