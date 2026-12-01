# Lola Morineau · landing pages

Two versions live in this repo:

| Version | Folder | Built file | Purpose |
|---|---|---|---|
| **V2 · Prends ta place** | `v2/` | `dist/v2/index.html` | Premium page the prospect watches **before the sales call** |
| V1 · Traverse l'écran | `www/` + `src/` | `dist/index.html` | Interactive selfie experience + quiz |

## V2 · Prends ta place (page avant l'appel)

Art direction: black, ivory and one deep red (`#8e0d1e`, between crimson and bordeaux, never bright, never pink). Bodoni Moda + Jost. Flowing red satin (WebGL shader) behind the hero and the final section.

Flow: hero with authority numbers → the video (a keyword is hidden in it) → Lola's own story (0 € → several thousand € a month, free) → client results with the original screenshots (Valentine first, 1 000 € → 3 000 € a month with her revenue chart; Betty +400 followers; Myriam 43,3 K views; first client +70 000 views; a coachée's WhatsApp message) → the mentorship → the visitor types the keyword to confirm the call on WhatsApp (message pre-filled with her first name and the keyword).

The client screenshots live in `v2/assets/` (cropped from Instagram stories, story interface removed). Click one on the page to enlarge it. The build embeds them in the HTML, so `dist/v2/index.html` stays a single file.

Everything Lola can change is in **`v2/src/config.js`**:

- `whatsappNumber`: **placeholder right now**.
- `keyword`: `BRAND` (case and accents are ignored).
- `video`: YouTube / Vimeo link or id, or a file in `v2/assets/`. Empty = an elegant "la vidéo arrive ici" frame.
- `portrait`: put the image in `v2/assets/`. Empty = a red monogram.
- `proofs`: extra screenshots on top of the ones already in the results. Empty = the « Encore plus de preuves » block is hidden.
- `stats`: the authority numbers.

Personalised link: `…/v2/?prenom=Julie` shows "Julie, avant notre appel" and pre-fills her first name.

```bash
npm run dev:v2   # http://localhost:5174
```

Deploy: upload `dist/v2/index.html` (add its `assets/` folder only if you use a video file or extra proofs from `config.js`). The page has `noindex` since it is meant to be sent by link before a call.

---

## V1 · Traverse l'écran

Interactive landing page: the visitor drops a selfie, dives through a 3D phone, comes out as a dancing avatar going viral on Instagram, TikTok and YouTube, then takes a pre-qualification quiz that ends on WhatsApp.

Full creative concept, storyboard and rationale: **[CONCEPT.md](CONCEPT.md)**.

## Before going live

Open `src/config.js` and set:

- `whatsappNumber`: Lola's WhatsApp number in international format, with no `+` and no spaces (e.g. `33612345678`). **It is a placeholder right now.**
- `whatsappMessage`: the pre-filled message (it includes the quiz answers).
- `handle` / `channelName`: the username shown on the simulated screens.

Then rebuild (`npm run build`).

## Run and build

```bash
npm install
```

```bash
npm run dev      # http://localhost:5173 (live bundle of src/ + www/)
```

```bash
npm run build    # writes dist/index.html (V1) and dist/v2/index.html (V2)
```

## Deploy

`dist/index.html` is the whole site (HTML, CSS, JS and three.js inlined). Upload that one file anywhere: Netlify Drop, Vercel, GitHub Pages, any web host. Fonts load from Google Fonts. Everything else is in the file.

## Structure

| File | Role |
|---|---|
| `www/index.html`, `www/style.css` | Markup and art direction (hero, sections, phone UIs, pulsating window, quiz) |
| `src/main.js` | Orchestrates the flow: hero → cinematic → feed → fireworks → CTA → quiz |
| `src/stage.js` | 3D stage: portal phone, selfie particles (GLSL), tunnel, fusion, explosion |
| `src/avatar.js` | Procedural dancing avatar with the visitor's face |
| `src/feed.js` | Simulated Instagram / TikTok / YouTube screens, live counters, comments |
| `src/fireworks.js` | Fireworks engine (heart, ring, peony, willow, glitter shells) |
| `src/quiz.js` | Pre-qualification quiz and WhatsApp link |
| `src/selfie.js` | Local selfie processing (crop, mask, sampling) and the demo avatar |
| `src/sprites.js`, `src/icons.js` | Procedurally drawn illustrations and SVG icons |

Debug hook in the console: `__lola.begin()` runs the experience with the demo avatar, `__lola.skip()` jumps to the end.
