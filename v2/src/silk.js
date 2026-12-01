// Draped crimson satin, drawn by one fragment shader on a fixed full-screen canvas.
// Raw WebGL (no library). Rendered at reduced resolution: satin is soft, so it stays sharp enough
// and costs almost nothing. Pauses when hidden; one still frame under prefers-reduced-motion.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLight;
uniform vec3 uDeep, uBase, uLift, uSheen;

float field(vec2 p, float t){
  // long folds running along the drape, bent by a slow wave: hangs like satin
  float w = 0.85 * sin(p.y * 0.55 + t * 0.15) + 0.45 * sin(p.y * 1.10 - t * 0.11 + p.x * 0.30);
  float x = p.x + w;
  float v = 0.55 * sin(x * 1.70 + t * 0.10);
  v += 0.28 * sin(x * 3.10 - p.y * 0.40 + t * 0.13 + 1.3);
  v += 0.12 * sin(x * 5.30 + p.y * 0.90 - t * 0.17);
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y) * 2.6;
  p = mat2(0.82, -0.57, 0.57, 0.82) * p;
  float t = uTime;
  float e = 0.012;
  float h = field(p, t);
  float hx = field(p + vec2(e, 0.0), t);
  float hy = field(p + vec2(0.0, e), t);
  vec3 n = normalize(vec3((h - hx) / e * 0.55, (h - hy) / e * 0.55, 1.0));
  vec3 L = normalize(vec3(uLight, 0.8));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float dif = clamp(dot(n, L), 0.0, 1.0);
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 46.0);
  float graze = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.4);
  float fold = smoothstep(-1.05, 1.0, h);

  vec3 col = mix(uDeep, uBase, smoothstep(0.15, 0.92, dif));
  col = mix(col, uLift, smoothstep(0.80, 1.0, dif) * 0.6);
  float lobe = pow(clamp(dot(n, H), 0.0, 1.0), 9.0);
  col += uSheen * (spec * 0.85 + lobe * 0.22);
  col += uBase * graze * 0.25;
  col *= 0.42 + 0.58 * fold;

  float vig = smoothstep(1.30, 0.20, length((uv - vec2(0.62, 0.55)) * vec2(1.15, 1.0)));
  col *= mix(0.22, 1.0, vig);

  float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (d - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function silk(canvas, { reduced = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) {
    canvas.classList.add('no-gl');
    return { setActive() {} };
  }
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.classList.add('no-gl');
    return { setActive() {} };
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes');
  const uTime = u('uTime');
  const uLight = u('uLight');
  gl.uniform3fv(u('uDeep'), hex('#140306'));
  gl.uniform3fv(u('uBase'), hex('#7e0b1b'));
  gl.uniform3fv(u('uLift'), hex('#b3192d'));
  gl.uniform3fv(u('uSheen'), hex('#d8483c'));

  let w = 0;
  let h = 0;
  const resize = () => {
    const scale = Math.min(devicePixelRatio || 1, 2) * 0.55;
    w = Math.max(2, Math.round(canvas.clientWidth * scale));
    h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
  };

  // light follows the pointer, eased
  const target = { x: -0.35, y: 0.55 };
  const light = { ...target };
  addEventListener(
    'pointermove',
    (e) => {
      target.x = -0.6 + (e.clientX / innerWidth) * 0.7;
      target.y = 0.75 - (e.clientY / innerHeight) * 0.45;
    },
    { passive: true }
  );

  let active = true;
  let raf = 0;
  let t0 = performance.now() - 8000;
  const draw = (now) => {
    light.x += (target.x - light.x) * 0.04;
    light.y += (target.y - light.y) * 0.04;
    gl.uniform1f(uTime, reduced ? 9.0 : (now - t0) / 1000);
    gl.uniform2f(uLight, light.x, light.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now) => {
    raf = 0;
    if (!active || document.hidden) return;
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (reduced) return draw(performance.now());
    if (!raf && active && !document.hidden) raf = requestAnimationFrame(loop);
  };

  resize();
  draw(performance.now());
  canvas.classList.add('on');
  addEventListener('resize', () => {
    resize();
    draw(performance.now());
  });
  document.addEventListener('visibilitychange', kick);
  kick();

  return {
    setActive(v) {
      active = v;
      kick();
    },
  };
}
