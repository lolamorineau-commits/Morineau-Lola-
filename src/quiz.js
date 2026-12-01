// Pre-qualification quiz → WhatsApp with a pre-filled message that already contains the answers.
// Criteria come from Lola's own qualification rules (launched, earning, urgent, motivated, committed).
import { CONFIG } from './config.js';
import { ICON } from './icons.js';

const Q = [
  {
    id: 'stage',
    q: 'Où en est ton activité aujourd’hui ?',
    opts: [
      { l: 'J’y pense, je ne suis pas encore lancée', v: 'pas encore lancée', no: true },
      { l: 'Lancée, mes premières clientes arrivent', v: 'lancée, premières clientes' },
      { l: 'Je vis déjà (un peu) de mon activité', v: 'je vis déjà de mon activité' },
      { l: 'Ça tourne bien, je veux passer un cap', v: 'ça tourne, je veux passer un cap' },
    ],
  },
  {
    id: 'revenue',
    q: 'En moyenne, tu génères combien par mois ?',
    hint: 'Ça reste entre nous, je suis pas l’URSSAF 😉',
    opts: [
      { l: 'Moins de 500 €', v: 'moins de 500 €', no: true },
      { l: '500 à 1 000 €', v: '500 à 1 000 €' },
      { l: '1 000 à 3 000 €', v: '1 000 à 3 000 €' },
      { l: 'Plus de 3 000 €', v: 'plus de 3 000 €' },
    ],
  },
  {
    id: 'block',
    q: 'Qu’est-ce qui te bloque le plus ?',
    opts: [
      { l: 'Je ne sais pas quoi dire, mon positionnement est flou', v: 'positionnement flou' },
      { l: 'J’ose pas vraiment me montrer', v: 'oser me montrer' },
      { l: 'J’ai de la visibilité mais ça ne vend pas', v: 'ma visibilité ne vend pas' },
      { l: 'Je veux vendre plus, et plus cher', v: 'vendre plus et plus cher' },
    ],
  },
  {
    id: 'urgency',
    q: 'Développer ton personal branding, c’est…',
    opts: [
      { l: 'Urgent, je veux que ça bouge maintenant', v: 'urgent, maintenant' },
      { l: 'Important, dans les 3 prochains mois', v: 'dans les 3 prochains mois' },
      { l: 'Un jour, quand j’aurai le temps', v: 'un jour', no: true },
    ],
  },
  {
    id: 'commit',
    q: 'Et toi, tu es plutôt…',
    opts: [
      { l: 'Prête à m’impliquer à fond, avec quelqu’un d’exigeant', v: 'prête à m’impliquer' },
      { l: 'À la recherche de quelqu’un qui fait tout à ma place', v: 'faire à ma place', no: true },
    ],
  },
  { id: 'motivation', q: 'Ta motivation, sur 10 ?', hint: 'Sois honnête, je le saurai 😂', scale: true },
  { id: 'prenom', q: 'Dernière chose : ton prénom ?', hint: 'Pour que Lola sache à qui elle parle.', input: true },
];

export class Quiz {
  constructor(root, { onWhatsApp, onClose } = {}) {
    this.root = root;
    this.onWhatsApp = onWhatsApp;
    this.onClose = onClose;
    root.innerHTML = `
      <div class="quiz-card" role="document">
        <header class="quiz-head">
          <span class="quiz-step"></span>
          <span class="quiz-bar"><i></i></span>
          <button class="quiz-x" aria-label="Fermer">${ICON.close}</button>
        </header>
        <div class="quiz-body" aria-live="polite"></div>
      </div>`;
    this.body = root.querySelector('.quiz-body');
    this.bar = root.querySelector('.quiz-bar i');
    this.stepEl = root.querySelector('.quiz-step');
    root.querySelector('.quiz-x').addEventListener('click', () => this.close());
    root.addEventListener('click', (e) => e.target === root && this.close());
    addEventListener('keydown', (e) => e.key === 'Escape' && !root.hidden && this.close());
  }

  open() {
    this.answers = {};
    this.flags = [];
    this.i = 0;
    this.root.hidden = false;
    requestAnimationFrame(() => this.root.classList.add('on'));
    this._render();
  }

  close() {
    this.root.classList.remove('on');
    setTimeout(() => (this.root.hidden = true), 350);
    this.onClose && this.onClose();
  }

  _render(dir = 1) {
    const step = Q[this.i];
    this.stepEl.textContent = `${this.i + 1} / ${Q.length}`;
    this.bar.style.transform = `scaleX(${(this.i + 1) / (Q.length + 1)})`;
    let html = `<h3 id="quiz-q">${step.q}</h3>${step.hint ? `<p class="quiz-hint">${step.hint}</p>` : ''}`;
    if (step.scale) {
      html += `<div class="quiz-scale">${Array.from({ length: 10 }, (_, k) => `<button style="--k:${k}" data-v="${k + 1}">${k + 1}</button>`).join('')}</div>`;
    } else if (step.input) {
      html += `<form class="quiz-input"><input name="prenom" autocomplete="given-name" maxlength="40" placeholder="Ton prénom"><button class="btn-primary" type="submit">Voir mon résultat ${ICON.sparkle}</button></form>`;
    } else {
      html += `<div class="quiz-opts">${step.opts
        .map((o, k) => `<button data-k="${k}"><span class="quiz-letter">${'ABCD'[k]}</span><span>${o.l}</span></button>`)
        .join('')}</div>`;
    }
    const pane = document.createElement('div');
    pane.className = 'quiz-pane';
    pane.innerHTML = html;
    // keep at most one outgoing pane: anything older is removed now, not when its animation ends
    const panes = [...this.body.children];
    panes.slice(0, -1).forEach((el) => el.remove());
    const old = panes[panes.length - 1];
    if (old) {
      old.style.pointerEvents = 'none';
      old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-40 * dir}px)` }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
    }
    this.body.appendChild(pane);
    pane.animate([{ opacity: 0, transform: `translateX(${40 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, delay: old ? 120 : 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });

    pane.querySelectorAll('.quiz-opts button').forEach((b) =>
      b.addEventListener('click', () => {
        const o = step.opts[+b.dataset.k];
        b.classList.add('picked');
        this.answers[step.id] = o.v;
        if (o.no) this.flags.push(step.id);
        setTimeout(() => this._next(), 260);
      })
    );
    pane.querySelectorAll('.quiz-scale button').forEach((b) =>
      b.addEventListener('click', () => {
        b.classList.add('picked');
        const v = +b.dataset.v;
        this.answers.motivation = v;
        if (v < 7) this.flags.push('motivation');
        setTimeout(() => this._next(), 260);
      })
    );
    const form = pane.querySelector('form');
    if (form) {
      const input = form.querySelector('input');
      setTimeout(() => input.focus({ preventScroll: true }), 350);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.answers.prenom = input.value.trim();
        this._result();
      });
    }
    const first = pane.querySelector('button');
    if (first && !form) setTimeout(() => first.focus({ preventScroll: true }), 350);
  }

  _next() {
    this.i++;
    if (this.i < Q.length) this._render(1);
    else this._result();
  }

  _result() {
    this.bar.style.transform = 'scaleX(1)';
    this.stepEl.textContent = 'Résultat';
    const ok = this.flags.length === 0;
    const pane = document.createElement('div');
    pane.className = 'quiz-pane quiz-result';
    if (ok) {
      const msg = CONFIG.whatsappMessage(this.answers);
      const href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      const name = this.answers.prenom ? `${this.answers.prenom}, tu` : 'Tu';
      pane.innerHTML = `
        <span class="badge-ok">${ICON.check} Profil validé</span>
        <h3>${name} es exactement le profil avec qui j’adore bosser.</h3>
        <p>Ton message est déjà prêt avec tes réponses. Tu n’as plus qu’à l’envoyer pour réserver ton premier appel avec moi.</p>
        <a class="btn-wa" href="${href}" target="_blank" rel="noopener">${ICON.whatsapp}<span>Écrire à Lola sur WhatsApp</span></a>
        <details class="quiz-preview"><summary>Voir le message pré-rempli</summary><pre></pre></details>`;
      pane.querySelector('pre').textContent = msg;
      pane.querySelector('.btn-wa').addEventListener('click', (e) => this.onWhatsApp && this.onWhatsApp(e.currentTarget));
    } else {
      pane.innerHTML = `
        <span class="badge-no">Pas encore le bon timing</span>
        <h3>Merci pour ta franchise, vraiment 🙏</h3>
        <p>Mon accompagnement est pensé pour des entrepreneures déjà lancées, motivées et prêtes à s’impliquer maintenant. Ce n’est pas le bon moment pour toi, et c’est ok.</p>
        <p>Continue de créer. Quand ton activité décolle, reviens refaire le test : je serai là.</p>
        <button class="btn-ghost" data-restart>${ICON.replay} Refaire le test</button>`;
      pane.querySelector('[data-restart]').addEventListener('click', () => this.open());
    }
    this.body.replaceChildren(pane);
    pane.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.2,1.2)' });
    this.qualified = ok;
  }
}
