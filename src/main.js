import { Stage, T } from './stage.js';
import { Avatar } from './avatar.js';
import { Feed } from './feed.js';
import { Quiz } from './quiz.js';
import { ICON } from './icons.js';
import { processSelfie, demoFace } from './selfie.js';
import { prefersReducedMotion, isSmallScreen, rand } from './util.js';

const $ = (s) => document.querySelector(s);
const body = document.body;
const lowPower = isSmallScreen() || (navigator.hardwareConcurrency || 8) <= 4;
const reduced = prefersReducedMotion();

// ── icons in static markup ──
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = ICON[el.dataset.icon] || ''));

// ── headline: split words so each one can be swallowed by the portal ──
const headline = $('#headline');
headline.querySelectorAll('[data-split]').forEach((node) => {
  node.innerHTML = node.textContent
    .split(/(\s+)/)
    .map((w) => (w.trim() ? `<span class="w">${w}</span>` : w))
    .join('');
});

// ── 3D stage ──
let stage = null;
try {
  stage = new Stage($('#stage'), { lowPower });
  stage.setAnchor($('#portal'));
  body.classList.add('webgl');
} catch (err) {
  console.warn('WebGL indisponible, version simplifiée', err);
  body.classList.add('no-webgl');
}
let avatar = null;
const feed = new Feed($('#feed'));
const cta = $('#cta');
const flash = $('#flash');
const skipBtn = $('#skip');
const drop = $('#drop');
const dropImg = drop.querySelector('.drop-img');
const fileInput = $('#file');
const dropError = $('#drop-error');

const quiz = new Quiz($('#quiz'), {
  onWhatsApp(btn) {
    const r = btn.getBoundingClientRect();
    if (stage) {
      const fw = stage.fireworks;
      fw.burst(r.left + r.width / 2, r.top + r.height / 2, 'heart', undefined, 0, 0.8);
      for (let k = 0; k < 7; k++) fw.launch(rand(innerWidth * 0.1, innerWidth * 0.9), rand(innerHeight * 0.1, innerHeight * 0.45), undefined, undefined, 0.15 + k * 0.22);
    }
  },
  onClose() {
    if (stage && state.phase === 'hero') stage.hideScene = false;
  },
});

const state = { phase: 'hero', selfie: null, busy: false, events: [], ctaAt: null };

// ── helpers ──
function doFlash(peakIn = 0.16) {
  flash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: peakIn * 1000 / 0.35, easing: 'ease-out' });
}

function suckHero() {
  const portal = $('#portal').getBoundingClientRect();
  const cx = portal.left + portal.width / 2;
  const cy = portal.top + portal.height * 0.47;
  const items = [...document.querySelectorAll('.hero .w, .suck')];
  items.forEach((el) => {
    const r = el.getBoundingClientRect();
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    const delay = 80 + dist * 0.55 + Math.random() * 140;
    const rot = (Math.random() - 0.5) * 220;
    el.animate(
      [
        { transform: 'none', opacity: 1, filter: 'blur(0)' },
        { transform: `translate(${dx * 0.18}px, ${dy * 0.18 - 14}px) scale(1.08) rotate(${rot * 0.1}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.02) rotate(${rot}deg)`, opacity: 0, filter: 'blur(6px)' },
      ],
      { duration: 1050 + Math.random() * 300, delay, easing: 'cubic-bezier(.6,0,.85,.35)', fill: 'forwards' }
    );
  });
}

function restoreHero() {
  document.querySelectorAll('.hero .w, .suck').forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  body.classList.remove('cine', 'post');
  drop.classList.remove('handoff');
}

function schedule(at, fn) {
  state.events.push({ at, fn });
}

// ── the show ──
async function begin(source) {
  if (state.busy) return;
  state.busy = true;
  dropError.hidden = true;
  drop.classList.add('loading');
  try {
    const selfie = await processSelfie(source, lowPower ? 104 : 148);
    state.selfie = selfie;
    dropImg.src = selfie.url;
    drop.classList.add('has-img');
    feed.setSelfie(selfie.url);
    if (stage) {
      stage.setSelfie(selfie);
      try {
        avatar = avatar || new Avatar({ lowPower });
        avatar.setFace(selfie);
      } catch (e) {
        console.warn('avatar indisponible', e);
      }
    }
    await new Promise((r) => setTimeout(r, 380));
    play();
  } catch (e) {
    console.error(e);
    dropError.textContent = 'Cette photo n’a pas pu être lue. Essaie avec une autre (JPG ou PNG), ou une capture d’écran.';
    dropError.hidden = false;
    drop.classList.add('error');
    setTimeout(() => drop.classList.remove('error'), 2400);
  } finally {
    drop.classList.remove('loading');
    state.busy = false;
  }
}

function play() {
  state.ctaAt = null;
  scrollTo({ top: 0, behavior: 'instant' });
  quiz.root.hidden = true;
  cta.hidden = true;
  cta.classList.remove('on');
  feed.stop();
  restoreHero();
  if (!stage || reduced) return playLite();
  stage.hideScene = false;
  state.phase = 'cine';
  state.events = [];
  body.classList.add('cine');
  skipBtn.hidden = false;
  const ring = drop.querySelector('.drop-photo').getBoundingClientRect();
  stage.startCinematic(ring);
  suckHero();
  schedule(T.handoff, () => drop.classList.add('handoff'));
  schedule(T.flash1 - 0.16, () => doFlash(0.16));
  schedule(T.explode - 0.12, () => doFlash(0.12));
  schedule(T.reveal, () => {
    body.classList.add('post');
    feed.start();
  });
}

/** Reduced motion or no WebGL: a calm crossfade into the result. */
function playLite() {
  state.phase = 'feed';
  body.classList.add('cine', 'post');
  feed.start();
  feed.jumpToFan();
  setTimeout(finale, 600);
}

function skip() {
  if (state.phase !== 'cine' && state.phase !== 'feed') return;
  state.events = [];
  if (stage.mode === 'cine') stage.finishCinematic();
  body.classList.add('post');
  drop.classList.add('handoff');
  feed.jumpToFan();
  finale();
}

function finale() {
  if (state.phase === 'cta') return;
  state.phase = 'cta';
  skipBtn.hidden = true;
  if (stage && !reduced) {
    const fw = stage.fireworks;
    fw.show(3.6, isSmallScreen() ? 16 : 22);
    state.ctaAt = fw.clock + 3.2; // fireworks first, then the window (checked in the frame loop)
  } else setTimeout(showCta, 200);
}

function showCta() {
  state.ctaAt = null;
  feed.setDim(true);
  cta.hidden = false;
  requestAnimationFrame(() => cta.classList.add('on'));
}
feed.onFinale = finale;

function openQuiz() {
  if (stage && state.phase === 'hero') stage.hideScene = true;
  quiz.open();
}

// ── input ──
fileInput.addEventListener('change', () => {
  const f = fileInput.files && fileInput.files[0];
  if (f) begin(f);
  fileInput.value = '';
});
drop.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});
let dragDepth = 0;
addEventListener('dragenter', (e) => {
  e.preventDefault();
  if (state.phase !== 'hero') return;
  dragDepth++;
  body.classList.add('dragging');
  stage && stage.setHover(true);
});
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('dragleave', () => {
  if (--dragDepth <= 0) {
    dragDepth = 0;
    body.classList.remove('dragging');
    stage && stage.setHover(false);
  }
});
addEventListener('drop', (e) => {
  e.preventDefault();
  dragDepth = 0;
  body.classList.remove('dragging');
  stage && stage.setHover(false);
  const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
  if (f && state.phase === 'hero') begin(f);
});
drop.addEventListener('pointerenter', () => stage && stage.setHover(true));
drop.addEventListener('pointerleave', () => stage && stage.setHover(false));
$('#demo').addEventListener('click', () => begin(demoFace()));
skipBtn.addEventListener('click', skip);
document.querySelectorAll('[data-open-quiz]').forEach((b) => b.addEventListener('click', openQuiz));
document.querySelectorAll('[data-scroll-top]').forEach((b) =>
  b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => drop.focus({ preventScroll: true }), 500);
  })
);
cta.querySelector('[data-replay]').addEventListener('click', () => {
  if (!state.selfie) return;
  feed.setDim(false);
  if (stage) stage.resetHero();
  state.phase = 'hero';
  restoreHero();
  drop.classList.remove('has-img');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    drop.classList.add('has-img');
    setTimeout(play, 420);
  }));
});
cta.querySelector('[data-cta-quiz]').addEventListener('click', () => quiz.open());

// reveal-on-scroll for the content sections
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('seen'), io.unobserve(e.target))),
  { threshold: 0.18 }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ── main loop ──
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (document.hidden) return requestAnimationFrame(frame);
  if (stage) {
    stage.update(dt);
    if (state.phase === 'cine') {
      const t = stage.cineT;
      for (let i = state.events.length - 1; i >= 0; i--) {
        if (t >= state.events[i].at) {
          state.events[i].fn();
          state.events.splice(i, 1);
        }
      }
      if (stage.mode === 'feed') state.phase = 'feed';
    }
    if (state.ctaAt != null && stage.fireworks.clock >= state.ctaAt) showCta();
  }
  if (feed.running) {
    let src = state.selfie && state.selfie.square;
    if (avatar) {
      avatar.render(dt);
      src = avatar.canvas;
    }
    if (src) feed.update(dt, src);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug hook for automated checks
window.__lola = { state, stage, feed, quiz, begin: () => begin(demoFace()), skip, finale };
