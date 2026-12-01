// V2 « Prends ta place » : page à regarder avant l'appel de vente.
// Hero (soie rouge WebGL) → vidéo + mot-clé → mon histoire → résultats clientes → preuves → mentorat → confirmation par mot-clé → WhatsApp.
import { CONFIG } from './config.js';
import { silk } from './silk.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/[\s ]/g, ' ');
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
};

// ── personalised greeting: lien envoyé par Lola avec ?prenom=Julie ──
const params = new URLSearchParams(location.search);
let prenomParam = (params.get('prenom') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
if (prenomParam) {
  prenomParam = prenomParam.charAt(0).toUpperCase() + prenomParam.slice(1);
  $('#hello').textContent = `${prenomParam}, avant notre appel`;
  $('#gate [name=prenom]').value = prenomParam;
}

// ── stats d'autorité ──
$('#stats').innerHTML = CONFIG.stats
  .map(
    (s, i) => `<div class="stat rv" style="--d:${(0.75 + i * 0.12).toFixed(2)}s">
      <dt><span class="pre">${esc(s.prefix)}</span><span data-count="${+s.value}">${fmt(s.value)}</span><span class="suf">${esc(s.suffix)}</span></dt>
      <dd>${esc(s.label)}</dd></div>`
  )
  .join('');

// ── vidéo ──
function videoEmbed(v) {
  const src = String(v.src).trim();
  if (v.type === 'vimeo') {
    const m = src.match(/(?:vimeo\.com\/(?:video\/)?)?(\d+)(?:\/([a-z0-9]+))?/i);
    if (!m) return null;
    const hash = m[2] ? `&h=${m[2]}` : '';
    return { url: `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0&dnt=1${hash}`, thumb: '' };
  }
  const m = src.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || src.match(/^([\w-]{11})$/);
  if (!m) return null;
  return {
    url: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
    thumb: `https://i.ytimg.com/vi/${m[1]}/maxresdefault.jpg`,
  };
}

function renderVideo() {
  const v = CONFIG.video || {};
  const el = $('#player');
  el.style.setProperty('--ratio', v.ratio || '16/9');
  if (v.ratio === '9/16') el.classList.add('vertical');

  if (!v.src) {
    el.innerHTML = `<div class="player-soon"><div><span class="play">${ICON.play}</span><p>La vidéo arrive ici.</p><small>Lola · avant notre appel</small></div></div>`;
    return;
  }
  if (v.type === 'file') {
    el.innerHTML = `<video controls playsinline preload="metadata"${v.poster ? ` poster="${esc(v.poster)}"` : ''}><source src="${esc(v.src)}"></video>`;
    return;
  }
  const embed = videoEmbed(v);
  if (!embed) return;
  const poster = v.poster || embed.thumb;
  el.innerHTML = `<button class="facade" type="button" aria-label="Lancer la vidéo">${poster ? `<img src="${esc(poster)}" alt="" loading="lazy">` : ''}<span class="play">${ICON.play}</span></button>`;
  $('.facade', el).addEventListener('click', () => {
    el.innerHTML = `<iframe src="${esc(embed.url)}" title="Vidéo de Lola Morineau" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
  });
}
renderVideo();

// ── portrait ──
const portrait = $('#portrait');
portrait.innerHTML = CONFIG.portrait
  ? `<img src="${esc(CONFIG.portrait)}" alt="Lola Morineau" loading="lazy"><figcaption><span>Lola Morineau</span><span>Libre</span></figcaption>`
  : `<div class="portrait-ph"><span>L</span></div><figcaption><span>Lola Morineau</span><span>Libre</span></figcaption>`;

// ── preuves ──
const proofsEl = $('#proofs');
const lightbox = $('#lightbox');
if (CONFIG.proofs.length) {
  proofsEl.innerHTML = CONFIG.proofs
    .map(
      (p, i) => `<figure class="proof rv" style="--d:${((i % 4) * 0.08).toFixed(2)}s">
        <button class="proof-btn" type="button" data-i="${i}" aria-label="Agrandir : ${esc(p.caption || 'capture')}"><img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy"></button>
        ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`
    )
    .join('');
  proofsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.proof-btn');
    if (!b) return;
    const p = CONFIG.proofs[+b.dataset.i];
    $('img', lightbox).src = p.src;
    $('img', lightbox).alt = p.caption || '';
    $('p', lightbox).textContent = p.caption || '';
    lightbox.showModal();
  });
  $('.lightbox-x', lightbox).addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => e.target === lightbox && lightbox.close());
} else {
  const ph = ['Première cliente · +70 000 vues', 'Valentine · 3 000 € en un mois', 'Message cliente', 'Statistiques'];
  proofsEl.innerHTML = ph
    .map((c, i) => `<figure class="proof rv" style="--d:${(i * 0.08).toFixed(2)}s"><div class="proof-ph"><span>Capture à venir</span></div><figcaption>${esc(c)}</figcaption></figure>`)
    .join('');
}

// ── reveal + compteurs ──
function countUp(el) {
  const target = +el.dataset.count;
  if (reduced) return (el.textContent = fmt(target));
  const dur = 2000;
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / dur);
    el.textContent = fmt(target * easeOutExpo(k));
    if (k < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0';
  requestAnimationFrame(tick);
}

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(countUp);
      io.unobserve(e.target);
    }
  },
  { rootMargin: '0px 0px -12% 0px', threshold: 0.01 }
);

const hero = $('#top');
const heroEls = $$('.rv, .lines', hero);
$$('.rv, .lines').forEach((el) => !hero.contains(el) && io.observe(el));

// hero: on attend les polices pour que le titre arrive d'un bloc
const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
fontsReady.then(() =>
  requestAnimationFrame(() => {
    heroEls.forEach((el) => el.classList.add('in'));
    setTimeout(() => $$('[data-count]', hero).forEach(countUp), 650);
  })
);

// ── nav ──
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── soie : ne tourne que quand le hero ou la section finale sont visibles ──
const s = silk($('#silk'), { reduced });
const visible = new Set();
const silkIO = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
  s.setActive(visible.size > 0);
});
silkIO.observe(hero);
silkIO.observe($('#appel'));

// ── confirmation par mot-clé ──
const gate = $('#gate');
const err = $('#gate-err');
const kwInput = gate.elements.keyword;
const norm = (v) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/gi, '').toUpperCase();

function fail(message, withLink) {
  err.textContent = message;
  if (withLink) {
    err.append(' ');
    const a = document.createElement('a');
    a.href = '#video';
    a.textContent = 'Revoir la vidéo';
    err.append(a);
  }
  kwInput.closest('.field').classList.add('bad');
  kwInput.setAttribute('aria-invalid', 'true');
  gate.classList.remove('shake');
  void gate.offsetWidth;
  if (!reduced) gate.classList.add('shake');
  kwInput.focus();
}

kwInput.addEventListener('input', () => {
  err.textContent = '';
  kwInput.closest('.field').classList.remove('bad');
  kwInput.removeAttribute('aria-invalid');
});

gate.addEventListener('submit', (e) => {
  e.preventDefault();
  const typed = norm(kwInput.value);
  if (!typed) return fail('Entre le mot-clé que tu as entendu dans la vidéo.');
  if (typed !== norm(CONFIG.keyword)) return fail('Ce n’est pas le bon mot-clé. Il est dans la vidéo : regarde-la jusqu’au bout.', true);

  const prenom = gate.elements.prenom.value.trim().slice(0, 40);
  const msg = CONFIG.whatsappMessage({ prenom, keyword: CONFIG.keyword.toUpperCase() });
  const open = $('.gate-open', gate);
  $('.gate-title', open).textContent = prenom ? `C’est noté, ${prenom}.` : 'C’est noté.';
  $('#wa').href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  $('pre', open).textContent = msg;
  $('.gate-lock', gate).hidden = true;
  open.hidden = false;
  open.classList.add('enter');
  $('#wa').focus({ preventScroll: true });
});

// debug: __lolaV2.unlock() remplit le mot-clé et valide
window.__lolaV2 = {
  unlock() {
    kwInput.value = CONFIG.keyword;
    gate.requestSubmit();
  },
};
