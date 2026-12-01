// Selfie pipeline — everything happens locally in the browser, nothing is uploaded.
import { shuffle } from './util.js';

const SIZE = 512;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image illisible'));
    img.src = src;
  });
}

/**
 * Decode the photo WITHOUT a blob: URL. Blob URLs are blocked by Safari on pages opened from a file,
 * by sandboxed previews and by strict Content-Security-Policies, which made uploads fail silently.
 */
async function decodePhoto(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      /* older engines reject the option or the format: fall back to a data: URL */
    }
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error || new Error('Lecture du fichier impossible'));
    r.readAsDataURL(file);
  });
  return loadImage(dataUrl);
}

async function detectFace(img) {
  // Progressive enhancement: the Shape Detection API exists on some Chromium builds.
  if (!('FaceDetector' in window)) return null;
  try {
    const fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
    const faces = await fd.detect(img);
    return faces && faces[0] ? faces[0].boundingBox : null;
  } catch {
    return null;
  }
}

/** Square crop centred on the face (or on the upper-middle of the photo, where selfies put it). */
async function cropSquare(img) {
  const W = img.naturalWidth || img.width;
  const H = img.naturalHeight || img.height;
  const box = await detectFace(img);
  let cx, cy, size;
  if (box) {
    size = Math.max(box.width, box.height) * 2.05;
    cx = box.x + box.width / 2;
    cy = box.y + box.height * 0.46;
  } else {
    size = Math.min(W, H) * (H > W ? 0.92 : 0.86);
    cx = W / 2;
    cy = H > W ? H * 0.44 : H / 2;
  }
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2a1238';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size, 0, 0, SIZE, SIZE);
  return c;
}

function circleMask(square) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d');
  ctx.drawImage(square, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  const g = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.47, SIZE / 2, SIZE / 2, SIZE * 0.5);
  g.addColorStop(0, '#000');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SIZE, SIZE);
  return c;
}

function estimateSkin(data) {
  // Average of the cheek / nose area, ignoring very dark or blown-out pixels.
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = SIZE * 0.5; y < SIZE * 0.68; y += 4) {
    for (let x = SIZE * 0.36; x < SIZE * 0.64; x += 4) {
      const i = ((y | 0) * SIZE + (x | 0)) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2];
      const l = (R + G + B) / 3;
      if (l < 45 || l > 245 || R < B) continue;
      r += R; g += G; b += B; n++;
    }
  }
  if (n < 20) return '#e7b394';
  const h = (v) => Math.round(v / n).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/**
 * Sample the circular face into a particle cloud.
 * Returns typed arrays in a shuffled order so any prefix is a uniform subset (used for adaptive quality).
 */
function sample(square, grid) {
  const ctx = square.getContext('2d', { willReadFrequently: true });
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const pts = [];
  for (let j = 0; j < grid; j++) {
    for (let i = 0; i < grid; i++) {
      const u = (i + 0.5) / grid - 0.5;
      const v = 0.5 - (j + 0.5) / grid;
      if (u * u + v * v > 0.25) continue;
      const px = Math.min(SIZE - 1, ((u + 0.5) * SIZE) | 0);
      const py = Math.min(SIZE - 1, ((0.5 - v) * SIZE) | 0);
      const k = (py * SIZE + px) * 4;
      pts.push([u, v, data[k] / 255, data[k + 1] / 255, data[k + 2] / 255]);
    }
  }
  shuffle(pts);
  const count = pts.length;
  const uv = new Float32Array(count * 2);
  const color = new Float32Array(count * 3);
  pts.forEach((p, n) => {
    uv[n * 2] = p[0];
    uv[n * 2 + 1] = p[1];
    color[n * 3] = p[2];
    color[n * 3 + 1] = p[3];
    color[n * 3 + 2] = p[4];
  });
  return { count, uv, color, grid, skin: estimateSkin(data) };
}

export async function processSelfie(fileOrCanvas, grid) {
  let square;
  if (fileOrCanvas instanceof HTMLCanvasElement) {
    square = fileOrCanvas;
  } else {
    const img = await decodePhoto(fileOrCanvas);
    try {
      square = await cropSquare(img);
    } finally {
      if (typeof img.close === 'function') img.close();
    }
  }
  const circle = circleMask(square);
  const samples = sample(square, grid);
  return {
    square,
    circle,
    samples,
    skin: samples.skin,
    url: square.toDataURL('image/jpeg', 0.88),
  };
}

/** Original illustration used by « mode démo » — a joyful creator, drawn from scratch. */
export function demoFace() {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const x = c.getContext('2d');
  const S = SIZE;

  // backdrop
  const bg = x.createRadialGradient(S * 0.5, S * 0.38, 20, S * 0.5, S * 0.5, S * 0.72);
  bg.addColorStop(0, '#ffd9c2');
  bg.addColorStop(0.55, '#ff8fb8');
  bg.addColorStop(1, '#7b3cff');
  x.fillStyle = bg;
  x.fillRect(0, 0, S, S);

  // hair (back volume)
  x.fillStyle = '#3a1a2e';
  x.beginPath();
  x.ellipse(S * 0.5, S * 0.5, S * 0.33, S * 0.38, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(S * 0.18, S * 0.5);
  x.quadraticCurveTo(S * 0.12, S * 0.86, S * 0.3, S * 0.98);
  x.lineTo(S * 0.7, S * 0.98);
  x.quadraticCurveTo(S * 0.88, S * 0.86, S * 0.82, S * 0.5);
  x.fill();

  // neck + shoulders
  x.fillStyle = '#e2a07f';
  x.fillRect(S * 0.43, S * 0.66, S * 0.14, S * 0.14);
  const top = x.createLinearGradient(0, S * 0.78, 0, S);
  top.addColorStop(0, '#ff2e88');
  top.addColorStop(1, '#c2006a');
  x.fillStyle = top;
  x.beginPath();
  x.moveTo(S * 0.16, S);
  x.quadraticCurveTo(S * 0.2, S * 0.8, S * 0.5, S * 0.79);
  x.quadraticCurveTo(S * 0.8, S * 0.8, S * 0.84, S);
  x.fill();

  // face
  const skin = x.createRadialGradient(S * 0.46, S * 0.44, 10, S * 0.5, S * 0.5, S * 0.26);
  skin.addColorStop(0, '#ffd6bd');
  skin.addColorStop(1, '#eab091');
  x.fillStyle = skin;
  x.beginPath();
  x.ellipse(S * 0.5, S * 0.5, S * 0.2, S * 0.245, 0, 0, Math.PI * 2);
  x.fill();

  // ears + gold hoops
  x.fillStyle = '#e8a988';
  [0.3, 0.7].forEach((ex) => {
    x.beginPath();
    x.ellipse(S * ex, S * 0.52, S * 0.03, S * 0.045, 0, 0, Math.PI * 2);
    x.fill();
  });
  x.strokeStyle = '#ffd27a';
  x.lineWidth = S * 0.012;
  [0.295, 0.705].forEach((ex) => {
    x.beginPath();
    x.arc(S * ex, S * 0.6, S * 0.028, 0, Math.PI * 2);
    x.stroke();
  });

  // fringe
  x.fillStyle = '#3a1a2e';
  x.beginPath();
  x.moveTo(S * 0.28, S * 0.46);
  x.quadraticCurveTo(S * 0.3, S * 0.2, S * 0.52, S * 0.22);
  x.quadraticCurveTo(S * 0.74, S * 0.22, S * 0.72, S * 0.46);
  x.quadraticCurveTo(S * 0.62, S * 0.3, S * 0.44, S * 0.36);
  x.quadraticCurveTo(S * 0.34, S * 0.38, S * 0.28, S * 0.46);
  x.fill();

  // happy closed eyes
  x.strokeStyle = '#2a1020';
  x.lineCap = 'round';
  x.lineWidth = S * 0.016;
  [0.42, 0.58].forEach((ex) => {
    x.beginPath();
    x.arc(S * ex, S * 0.5, S * 0.035, Math.PI * 1.12, Math.PI * 1.88);
    x.stroke();
  });
  // brows
  x.lineWidth = S * 0.012;
  [0.42, 0.58].forEach((ex, i) => {
    x.beginPath();
    x.moveTo(S * (ex - 0.04), S * (0.415 + (i ? 0 : 0.004)));
    x.quadraticCurveTo(S * ex, S * 0.395, S * (ex + 0.04), S * (0.415 + (i ? 0.004 : 0)));
    x.stroke();
  });
  // blush
  x.fillStyle = 'rgba(255,90,130,0.35)';
  [0.38, 0.62].forEach((ex) => {
    x.beginPath();
    x.ellipse(S * ex, S * 0.575, S * 0.04, S * 0.022, 0, 0, Math.PI * 2);
    x.fill();
  });
  // big laugh
  x.fillStyle = '#5a0f2a';
  x.beginPath();
  x.moveTo(S * 0.43, S * 0.6);
  x.quadraticCurveTo(S * 0.5, S * 0.7, S * 0.57, S * 0.6);
  x.closePath();
  x.fill();
  x.fillStyle = '#fff';
  x.beginPath();
  x.moveTo(S * 0.44, S * 0.603);
  x.lineTo(S * 0.56, S * 0.603);
  x.lineTo(S * 0.55, S * 0.617);
  x.lineTo(S * 0.45, S * 0.617);
  x.fill();
  x.fillStyle = '#ff6f8f';
  x.beginPath();
  x.ellipse(S * 0.5, S * 0.645, S * 0.03, S * 0.014, 0, 0, Math.PI * 2);
  x.fill();

  // sparkles
  const spark = (sx, sy, r) => {
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(sx, sy - r);
    x.quadraticCurveTo(sx, sy, sx + r, sy);
    x.quadraticCurveTo(sx, sy, sx, sy + r);
    x.quadraticCurveTo(sx, sy, sx - r, sy);
    x.quadraticCurveTo(sx, sy, sx, sy - r);
    x.fill();
  };
  spark(S * 0.8, S * 0.22, S * 0.04);
  spark(S * 0.2, S * 0.3, S * 0.025);
  spark(S * 0.86, S * 0.4, S * 0.02);
  return c;
}
