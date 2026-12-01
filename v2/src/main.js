// V2 « Prends ta place » : page à regarder avant le premier appel.
// Hero (titre + preuve sociale) → résultats clientes → mon histoire (avant / après) → dernière étape : vidéo, mot-clé, WhatsApp.
import { CONFIG } from './config.js';
import { silk } from './silk.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NNBSP = ' ';
const fmtNum = (n, dec = 0) =>
  n.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/[\s ]/g, NNBSP);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';

// ── lien personnalisé envoyé par Lola : …/v2/?prenom=Julie ──
let prenom = new URLSearchParams(location.search).get('prenom') || '';
prenom = prenom.trim().replace(/\s+/g, ' ').slice(0, 40);
if (prenom) {
  prenom = prenom.charAt(0).toUpperCase() + prenom.slice(1);
  $('#hello').textContent = `${prenom}, avant notre appel`;
}

// ── preuve sociale, juste sous le titre ──
$('#stats').innerHTML = CONFIG.stats
  .map(
    (s, i) => `<div class="stat rv" style="--d:${(0.5 + i * 0.12).toFixed(2)}s">
      <dt><span class="pre">${esc(s.prefix)}</span><span data-count="${+s.value}">${fmtNum(+s.value)}</span><span class="suf">${esc(s.suffix)}</span></dt>
      <dd>${esc(s.label)}</dd></div>`
  )
  .join('');

// ── le mot-clé, en cases à deviner ──
$('#cipher').innerHTML = [...CONFIG.keyword].map((_, i) => `<span style="--i:${i}">?</span>`).join('');

// ── vidéo : lien YouTube / Vimeo / Google Drive, fichier, ou assets/video.mp4 déposé à côté de la page ──
function videoSource(raw) {
  const src = String(raw || '').trim();
  if (!src) return null;
  let m;
  if ((m = src.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([\w-]+)/))) {
    return { kind: 'iframe', url: `https://drive.google.com/file/d/${m[1]}/preview` };
  }
  if (/vimeo\.com/.test(src) || /^\d{6,}$/.test(src)) {
    m = src.match(/(\d{6,})(?:\/([a-z0-9]{6,}))?/i);
    if (!m) return null;
    return { kind: 'facade', url: `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0&dnt=1${m[2] ? `&h=${m[2]}` : ''}` };
  }
  if ((m = src.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || src.match(/^([\w-]{11})$/))) {
    return {
      kind: 'facade',
      url: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
      thumb: `https://i.ytimg.com/vi/${m[1]}/maxresdefault.jpg`,
    };
  }
  return { kind: 'file', url: src };
}

function showVideo(source) {
  const v = CONFIG.video || {};
  const el = $('#player');
  if (!source) {
    el.innerHTML = `<div class="player-soon"><div><span class="play">${PLAY}</span><p>La vidéo arrive ici.</p><small>Lola · avant notre appel</small></div></div>`;
    return;
  }
  if (source.kind === 'file') {
    el.innerHTML = `<video controls playsinline preload="metadata"${v.poster ? ` poster="${esc(v.poster)}"` : ''}><source src="${esc(source.url)}"></video>`;
    return;
  }
  if (source.kind === 'iframe') {
    el.innerHTML = `<iframe src="${esc(source.url)}" title="Vidéo de Lola Morineau" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>`;
    return;
  }
  const poster = v.poster || source.thumb;
  el.innerHTML = `<button class="facade" type="button" aria-label="Lancer la vidéo">${poster ? `<img src="${esc(poster)}" alt="" loading="lazy">` : ''}<span class="play">${PLAY}</span></button>`;
  $('.facade', el).addEventListener('click', () => {
    el.innerHTML = `<iframe src="${esc(source.url)}" title="Vidéo de Lola Morineau" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
  });
}

(function renderVideo() {
  const v = CONFIG.video || {};
  const el = $('#player');
  el.style.setProperty('--ratio', v.ratio || '16/9');
  if (v.ratio === '9/16') el.classList.add('vertical');
  const source = videoSource(v.src);
  if (source) return showVideo(source);
  showVideo(null);
  // emplacement « déposer la vidéo » : un fichier assets/video.mp4 à côté de la page suffit
  fetch('assets/video.mp4', { method: 'HEAD' })
    .then((r) => r.ok && showVideo({ kind: 'file', url: 'assets/video.mp4' }))
    .catch(() => {});
})();

// ── mon histoire : photos avant / après (emplacements tant qu'elles ne sont pas là) ──
const PHOTOS = { 'ph-before': ['before', 'Moi, avant, seule dans ma chambre'], 'ph-child': ['child', 'Moi, petite'] };
for (const [id, [key, alt]] of Object.entries(PHOTOS)) {
  const fig = $('#' + id);
  const src = (CONFIG.story || {})[key];
  fig.innerHTML = src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
    : `<div class="ph-empty"><span>${esc(fig.dataset.label)}</span><small>à venir</small></div>`;
  if (key === 'child') fig.insertAdjacentHTML('beforeend', '<figcaption>Moi, petite.</figcaption>');
}

// ── le Reel « aujourd'hui » : en boucle, sans le son, seulement quand il est à l'écran ──
const clip = $('#clip');
if (clip && !reduced) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? clip.play().catch(() => {}) : clip.pause()), { threshold: 0.25 }).observe(clip);
}

// ── preuves : agrandir au clic, + celles ajoutées dans config.proofs ──
const lightbox = $('#lightbox');
if (CONFIG.proofs.length) {
  $('#proofs').innerHTML = CONFIG.proofs
    .map(
      (p, i) => `<figure class="proof rv" style="--d:${((i % 4) * 0.08).toFixed(2)}s">
        <button class="shot-frame" type="button" data-zoom data-caption="${esc(p.caption || '')}"><img src="${esc(p.src)}" alt="${esc(p.caption || 'Capture d’un résultat')}" loading="lazy"></button>
        ${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`
    )
    .join('');
  $('#more-proofs').hidden = false;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-zoom]');
  if (!b) return;
  const img = $('img', b);
  $('img', lightbox).src = b.dataset.src || img.currentSrc || img.src;
  $('img', lightbox).alt = img ? img.alt : b.dataset.caption || '';
  $('p', lightbox).textContent = b.dataset.caption || '';
  lightbox.showModal();
});
$('.lightbox-x', lightbox).addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (e) => e.target === lightbox && lightbox.close());

// ── apparitions + compteurs ──
function countUp(el) {
  const target = +el.dataset.count;
  const dec = +(el.dataset.dec || 0);
  if (reduced) return (el.textContent = fmtNum(target, dec));
  const t0 = performance.now();
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / 2000);
    el.textContent = fmtNum(target * easeOutExpo(k), dec);
    if (k < 1) requestAnimationFrame(tick);
  };
  el.textContent = fmtNum(0, dec);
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

// hero : on attend les polices pour que le titre arrive d'un bloc
const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
fontsReady.then(() =>
  requestAnimationFrame(() => {
    heroEls.forEach((el) => el.classList.add('in'));
    setTimeout(() => $$('[data-count]', hero).forEach(countUp), 500);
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
silkIO.observe($('#video'));

// ── envoi du mot-clé ──
const gate = $('#gate');
const err = $('#gate-err');
const kwInput = gate.elements.keyword;
const norm = (v) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/gi, '').toUpperCase();

function fail(message, withLink) {
  err.textContent = message;
  if (withLink) {
    err.append(' ');
    const a = document.createElement('a');
    a.href = '#player';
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

  // mot-clé juste : WhatsApp s'ouvre directement, message déjà écrit
  const msg = CONFIG.whatsappMessage({ prenom, keyword: CONFIG.keyword.toUpperCase() });
  const href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  const open = $('.gate-open', gate);
  if (prenom) $('.gate-done', open).firstChild.textContent = `Parfait, ${prenom}. `;
  $('#wa').href = href;
  $('pre', open).textContent = msg;
  $('.gate-lock', gate).hidden = true;
  open.hidden = false;
  open.classList.add('enter');
  window.open(href, '_blank', 'noopener');
});

// debug : __lolaV2.unlock() remplit le mot-clé et valide
window.__lolaV2 = {
  unlock() {
    kwInput.value = CONFIG.keyword;
    gate.requestSubmit();
  },
};
