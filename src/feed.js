// The « after »: the user's avatar goes viral on three simulated phone screens.
import { ICON } from './icons.js';
import { CONFIG } from './config.js';
import { compact, easeOutExpo, easeOutCubic, rand, pick, isSmallScreen } from './util.js';
import { heartPath } from './sprites.js';

export const FT = { tt: 3.4, yt: 6.6, fan: 9.4, finale: 10.2 };

const FANS = [
  ['julie.coaching', 'Tu m’as convaincue en 3 secondes 😍'],
  ['sarah_mindset', 'Enfin quelqu’un qui dit les choses'],
  ['lea.creatrice', 'Cette énergie !!! 🔥🔥'],
  ['nora.consulting', 'Je partage à toutes mes copines entrepreneures'],
  ['emma.yoga.flow', 'Comment tu fais pour être aussi naturelle ?'],
  ['camille.studio', 'Ton contenu a changé ma façon de voir mon business'],
  ['ines_naturo', 'Tu ouvres quand ton accompagnement ? 🙋‍♀️'],
  ['maya.business', 'La reine du personal branding 👑'],
  ['claire.rh.coach', 'Je viens de te découvrir et je binge tout'],
  ['alice.photo', 'Live demain ?? on veut la suite'],
  ['zoe.strategie', 'Ça c’est une experte 👏👏'],
  ['manon.copy', 'Sauvegardé, partagé, imprimé, encadré 😂'],
  ['lina.dev.biz', 'J’ai pris des notes pendant 2 min non-stop'],
  ['jade.mentor', 'Ton authenticité c’est ta force ✨'],
];
const TOASTS = [
  ['heart', 'julie.coaching et 12 480 autres personnes ont aimé ta vidéo'],
  ['user', '+3 214 nouveaux abonnés en 10 minutes'],
  ['sparkle', 'Ta vidéo est n°1 des tendances 🔥'],
  ['send', 'Nouvelle demande de collaboration 💌'],
  ['comment', 'camille.studio a répondu à ta story'],
];
const PILLS = [
  () => `+${rand(800, 4200).toFixed(0)} abonnés`,
  () => `♥ ${compact(rand(9000, 60000))}`,
  () => '💬 Nouveau commentaire',
  () => 'Tendance n°1 🔥',
  () => `+${(rand(12, 64) | 0)} demandes de collab`,
  () => `Story : ${compact(rand(40000, 120000))} vues`,
  () => '🎉 Palier 100 k débloqué',
  () => `+${(rand(120, 900) | 0)} partages`,
];
const HEART_COLORS = ['#ff2e88', '#ff7ab6', '#ffd27a', '#a98bff', '#5cffc8', '#ff9a6b'];

// counters: [key, from, to, duration(s), slow growth / s]
const COUNTERS = [
  ['ig_followers', 1284, 248312, 9, 37],
  ['ig_likes', 0, 98214, 7, 41],
  ['ig_comments', 0, 3418, 8, 3],
  ['ig_shares', 0, 12904, 8, 5],
  ['ig_viewers', 120, 24810, 6, 11],
  ['tt_followers', 2310, 512460, 9, 61],
  ['tt_likes', 0, 1204500, 8, 210],
  ['tt_comments', 0, 18420, 8, 7],
  ['tt_saves', 0, 64230, 8, 9],
  ['tt_shares', 0, 22140, 8, 6],
  ['yt_views', 0, 1218400, 9, 180],
  ['yt_subs', 3120, 128400, 9, 23],
  ['yt_likes', 0, 98200, 8, 17],
  ['yt_comments', 0, 3420, 8, 2],
];

const initials = (u) => u.replace(/[^a-z]/gi, '').slice(0, 1).toUpperCase();
const hue = (u) => [...u].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

function statusBar() {
  return `<div class="sb"><span>9:41</span><span class="sb-r"><i class="sig"></i><i class="wifi"></i><i class="bat"></i></span></div>`;
}

function igScreen(h) {
  return `
  <div class="screen ig">
    <canvas class="av"></canvas>
    ${statusBar()}
    <div class="ig-top"><b>Reels</b><span class="ig-live">LIVE <span><span data-count="ig_viewers">0</span> 👁</span></span>${ICON.camera}</div>
    <div class="stat-pill"><span class="logo">${ICON.instagram}</span><span class="sp-num" data-count="ig_followers" data-exact>0</span><span class="sp-lbl">abonnés</span><span class="sp-up">${ICON.arrowUp}</span></div>
    <div class="toast"></div>
    <div class="side">
      <span class="act like">${ICON.heartFill}<i data-count="ig_likes">0</i></span>
      <span class="act">${ICON.comment}<i data-count="ig_comments">0</i></span>
      <span class="act">${ICON.send}<i data-count="ig_shares">0</i></span>
      <span class="act">${ICON.more}</span>
      <span class="thumb"><img class="selfie" alt=""></span>
    </div>
    <ul class="comments"></ul>
    <div class="bottom">
      <div class="who"><span class="ring"><img class="selfie" alt=""></span><b>${h}</b><span class="vf">${ICON.verified}</span><span class="follow">Suivre</span></div>
      <p class="cap">Le jour où j’ai arrêté de me cacher ✨ <span>#personalbranding</span></p>
      <p class="audio">${ICON.music}<span>Son original · ${h}</span></p>
    </div>
  </div>`;
}

function ttScreen(h) {
  return `
  <div class="screen tt">
    <canvas class="av"></canvas>
    ${statusBar()}
    <div class="tt-top"><span class="tt-live">LIVE</span><span class="tt-tabs"><span>Abonnements</span><b>Pour toi</b></span>${ICON.search}</div>
    <div class="stat-pill"><span class="logo">${ICON.tiktok}</span><span class="sp-num" data-count="tt_followers" data-exact>0</span><span class="sp-lbl">abonnés</span><span class="sp-up">${ICON.arrowUp}</span></div>
    <div class="toast"></div>
    <div class="side">
      <span class="tt-av"><img class="selfie" alt=""><b>${ICON.plus}</b></span>
      <span class="act like">${ICON.heartFill}<i data-count="tt_likes">0</i></span>
      <span class="act">${ICON.commentFill}<i data-count="tt_comments">0</i></span>
      <span class="act">${ICON.bookmark}<i data-count="tt_saves">0</i></span>
      <span class="act">${ICON.share}<i data-count="tt_shares">0</i></span>
      <span class="disc"><img class="selfie" alt=""></span>
    </div>
    <ul class="comments"></ul>
    <div class="bottom">
      <b>@${h}</b>
      <p class="cap">POV : tu deviens enfin visible 🚀 <span>#pourtoi #personalbranding</span></p>
      <p class="audio">${ICON.music}<span>son original - ${h}</span></p>
    </div>
    <nav class="tt-nav">
      <span>${ICON.home}<i>Accueil</i></span><span>${ICON.users}<i>Amis</i></span>
      <span class="tt-plus"><b>${ICON.plus}</b></span>
      <span>${ICON.inbox}<i>Boîte</i></span><span>${ICON.user}<i>Profil</i></span>
    </nav>
  </div>`;
}

function ytScreen(h, name) {
  const top = pick(FANS);
  return `
  <div class="screen yt">
    ${statusBar()}
    <div class="yt-top"><span class="yt-logo">${ICON.youtube}<b>YouTube</b></span><span class="yt-icons">${ICON.cast}${ICON.bell}${ICON.search}</span></div>
    <div class="yt-player"><canvas class="av"></canvas><div class="yt-bar"><i></i></div><span class="yt-time">2:41 / 8:12</span></div>
    <div class="yt-meta">
      <h4>J’ai traversé l’écran (et tout a changé)</h4>
      <p class="yt-sub-line"><span data-count="yt_views">0</span> vues · il y a 2 h <span class="yt-tag">#1 en tendance</span></p>
      <div class="yt-chan"><img class="selfie" alt=""><div><b>${name} <span class="vf">${ICON.verified}</span></b><span><span data-count="yt_subs" data-exact>0</span> abonnés</span></div><span class="yt-subbtn">Abonné·e ✓</span></div>
      <div class="yt-actions"><span class="pill">${ICON.thumbUp}<i data-count="yt_likes">0</i><em></em>${ICON.thumbDown}</span><span class="pill">${ICON.share}<i>Partager</i></span><span class="pill">${ICON.sparkle}<i>Remix</i></span></div>
      <div class="yt-comments"><b>Commentaires <span data-count="yt_comments">0</span></b>
        <p><span class="fan" style="--h:${hue(top[0])}">${initials(top[0])}</span>${top[1]}</p></div>
      <div class="yt-award"><span class="medal"><b>100k</b></span><div><b>Palier 100 000 abonnés</b><span>débloqué aujourd’hui 🎉</span></div></div>
    </div>
  </div>`;
}

export class Feed {
  constructor(root) {
    this.root = root;
    this.stage = root.querySelector('.feed-stage');
    this.caption = root.querySelector('.feed-caption');
    this.pillsLayer = root.querySelector('.feed-pills');
    const h = CONFIG.handle;
    this.stage.innerHTML = [igScreen(h), ttScreen(h), ytScreen(h, CONFIG.channelName)]
      .map((s, i) => `<div class="phone" data-i="${i}" data-pos="offR"><div class="bezel">${s}<span class="island"></span></div></div>`)
      .join('');
    this.phones = [...this.stage.querySelectorAll('.phone')];
    this.screens = this.phones.map((p) => {
      const cv = p.querySelector('canvas.av');
      return {
        el: p,
        cv,
        ctx: cv.getContext('2d'),
        yt: !!p.querySelector('.yt'),
        hearts: [],
        spawn: 0,
        comments: p.querySelector('.comments'),
        toast: p.querySelector('.toast'),
      };
    });
    this.counterEls = {};
    root.querySelectorAll('[data-count]').forEach((el) => {
      (this.counterEls[el.dataset.count] ||= []).push(el);
    });
    this.heart = heartPath(0, 0, 1);
    this.t = -1;
    this.running = false;
    this._lastCaption = -1;
    this.onFinale = null;
    addEventListener('resize', () => this._sizeCanvases());
  }

  setSelfie(url) {
    this.root.querySelectorAll('img.selfie').forEach((img) => (img.src = url));
  }

  _sizeCanvases() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.screens.forEach((s) => {
      const w = Math.max(2, Math.round(s.cv.clientWidth * dpr));
      const h = Math.max(2, Math.round(s.cv.clientHeight * dpr));
      if (s.cv.width !== w || s.cv.height !== h) {
        s.cv.width = w;
        s.cv.height = h;
      }
    });
  }

  start() {
    this.root.hidden = false;
    this.root.classList.add('on');
    this.t = 0;
    this.running = true;
    this.finaleSent = false;
    this.pillClock = 0;
    this.commentClock = 0;
    this.toastClock = 1.2;
    this._lastCaption = -1;
    this._applyPositions(0);
    requestAnimationFrame(() => this._sizeCanvases());
  }

  jumpToFan() {
    if (!this.running) this.start();
    this.t = Math.max(this.t, FT.fan + 0.01);
    this.finaleSent = true;
    this._applyPositions(this.t);
  }

  stop() {
    this.running = false;
    this.root.classList.remove('on');
    this.root.hidden = true;
    this.phones.forEach((p) => (p.dataset.pos = 'offR'));
    this.screens.forEach((s) => (s.comments ? (s.comments.innerHTML = '') : 0));
  }

  setDim(v) {
    this.root.classList.toggle('dim', v);
  }

  _applyPositions(t) {
    const mobile = isSmallScreen();
    let pos;
    if (t < FT.tt) pos = ['center', 'offR', 'offR'];
    else if (t < FT.yt) pos = [mobile ? 'offL' : 'left', 'center', 'offR'];
    else if (t < FT.fan) pos = ['offL', mobile ? 'offL' : 'left', 'center'];
    else pos = ['left', 'center', 'right'];
    this.phones.forEach((p, i) => {
      if (p.dataset.pos !== pos[i]) p.dataset.pos = pos[i];
    });
    const caps = [
      'Instagram <em>t’adore.</em>',
      'TikTok te <em>pousse partout.</em>',
      'YouTube <em>s’abonne en masse.</em>',
      'Partout. Tout le temps. <em>Toi.</em>',
    ];
    const ci = t < FT.tt ? 0 : t < FT.yt ? 1 : t < FT.fan ? 2 : 3;
    if (ci !== this._lastCaption) {
      this._lastCaption = ci;
      this.caption.classList.remove('in');
      void this.caption.offsetWidth;
      this.caption.innerHTML = caps[ci];
      this.caption.classList.add('in');
    }
  }

  _counters(t) {
    COUNTERS.forEach(([key, from, to, dur, grow]) => {
      const els = this.counterEls[key];
      if (!els) return;
      const v = from + (to - from) * easeOutExpo(Math.min(1, t / dur)) + Math.max(0, t - dur) * grow;
      els.forEach((el) => {
        const txt = el.hasAttribute('data-exact') ? Math.round(v).toLocaleString('fr-FR') : compact(v);
        if (el.textContent !== txt) el.textContent = txt;
      });
    });
  }

  _pill() {
    const center = this.phones.find((p) => p.dataset.pos === 'center');
    if (!center || !this.pillsLayer) return;
    const r = center.getBoundingClientRect();
    const mobile = isSmallScreen();
    const el = document.createElement('span');
    el.className = 'fpill';
    el.textContent = pick(PILLS)();
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = mobile ? r.left + r.width * (0.5 + side * rand(0.18, 0.42)) : r.left + r.width / 2 + side * (r.width * rand(0.62, 0.95));
    const y = r.top + r.height * rand(0.12, 0.85);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.pillsLayer.appendChild(el);
    el.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
        { transform: 'translate(-50%,-60%) scale(1.08)', opacity: 1, offset: 0.18 },
        { transform: 'translate(-50%,-140%) scale(1)', opacity: 1, offset: 0.75 },
        { transform: 'translate(-50%,-190%) scale(.9)', opacity: 0 },
      ],
      { duration: 1900, easing: 'cubic-bezier(.2,.8,.2,1)' }
    ).onfinish = () => el.remove();
  }

  _comment() {
    this.screens.forEach((s) => {
      if (!s.comments || !['center', 'left', 'right'].includes(s.el.dataset.pos)) return;
      s.ci = ((s.ci ?? (Math.random() * FANS.length) | 0) + 1) % FANS.length;
      const [u, txt] = FANS[s.ci];
      const li = document.createElement('li');
      li.innerHTML = `<span class="fan" style="--h:${hue(u)}">${initials(u)}</span><p><b>${u}</b>${txt}</p>`;
      s.comments.appendChild(li);
      while (s.comments.children.length > 4) s.comments.firstElementChild.remove();
    });
  }

  _toast() {
    const s = this.screens.find((x) => x.el.dataset.pos === 'center');
    if (!s || !s.toast) return;
    const [icon, txt] = pick(TOASTS);
    s.toast.innerHTML = `<span class="ti">${ICON[icon] || ''}</span><p><b>${CONFIG.handle}</b>${txt}</p>`;
    s.toast.classList.remove('show');
    void s.toast.offsetWidth;
    s.toast.classList.add('show');
  }

  _drawScreen(s, avatarCanvas, dt) {
    const { ctx, cv } = s;
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    let w, h, x, y;
    if (s.yt) {
      h = H * 1.02;
      w = h * (avatarCanvas.width / avatarCanvas.height);
      x = (W - w) / 2;
      y = H - h;
    } else {
      w = W * 1.04;
      h = w * (avatarCanvas.height / avatarCanvas.width);
      x = (W - w) / 2;
      y = H * 0.5 - h * 0.5 + H * 0.03;
    }
    ctx.drawImage(avatarCanvas, x, y, w, h);

    // floating hearts from the like button
    s.spawn += dt * (s.yt ? 0 : s.el.dataset.pos === 'center' ? 9 : 4);
    while (s.spawn > 1) {
      s.spawn -= 1;
      s.hearts.push({ x: W * rand(0.8, 0.9), y: H * 0.62, vx: rand(-40, 10), vy: rand(-170, -110), s: rand(0.035, 0.06) * W, life: 0, max: rand(1.6, 2.6), c: pick(HEART_COLORS), ph: rand(0, 6) });
    }
    const dpr = W / Math.max(1, cv.clientWidth);
    for (let i = s.hearts.length - 1; i >= 0; i--) {
      const p = s.hearts[i];
      p.life += dt;
      if (p.life > p.max) {
        s.hearts.splice(i, 1);
        continue;
      }
      p.x += (p.vx + Math.sin(p.life * 4 + p.ph) * 40) * dt * dpr;
      p.y += p.vy * dt * dpr;
      const k = p.life / p.max;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.8) * Math.min(1, p.life * 6);
      ctx.translate(p.x, p.y);
      const sc = p.s * (0.6 + Math.min(1, p.life * 5) * 0.4);
      ctx.scale(sc, sc);
      ctx.rotate(Math.sin(p.life * 3 + p.ph) * 0.3);
      ctx.fillStyle = p.c;
      ctx.fill(this.heart);
      ctx.restore();
    }
  }

  update(dt, avatarCanvas) {
    if (!this.running) return;
    this.t += dt;
    const t = this.t;
    this._applyPositions(t);
    this._counters(t);
    const mobile = isSmallScreen();
    this.pillClock -= dt;
    if (this.pillClock <= 0 && t > 0.5) {
      this._pill();
      this.pillClock = mobile ? rand(0.55, 0.9) : rand(0.3, 0.55);
    }
    this.commentClock -= dt;
    if (this.commentClock <= 0) {
      this._comment();
      this.commentClock = rand(0.45, 0.8);
    }
    this.toastClock -= dt;
    if (this.toastClock <= 0) {
      this._toast();
      this.toastClock = rand(2.2, 3);
    }
    this.screens.forEach((s) => {
      if (s.el.dataset.pos === 'offL' || s.el.dataset.pos === 'offR') return;
      this._drawScreen(s, avatarCanvas, dt);
    });
    if (!this.finaleSent && t >= FT.finale) {
      this.finaleSent = true;
      this.onFinale && this.onFinale();
    }
  }
}
