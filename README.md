# Lola Morineau · landing pages

Two versions live in this repo:

| Version | Folder | Built file | Purpose |
|---|---|---|---|
| **V2 · Prends ta place** | `v2/` | `dist/v2/index.html` | Premium page the prospect watches **before the sales call** |
| V1 · Traverse l'écran | `www/` + `src/` | `dist/index.html` | Interactive selfie experience + quiz |

## V2 · Prends ta place (page avant l'appel)

Art direction: black, ivory and one deep red (`#8e0d1e`, between crimson and bordeaux, never bright, never pink). Bodoni Moda + Jost. Flowing red satin (WebGL shader) behind the hero and the final section.

Flow (no mention of a mentorship offer for now: the video itself is the value; one single call to action, the video, placed last so the visitor reads the whole page): hero with the title and the social proof right under it (+40 coachs, +10 M views on YouTube and Instagram, +13 000 followers), no buttons → client results (Valentine first, 1 000 € → 3 000 € a month, with her revenue chart redrawn cleanly from her screenshot; Betty +400 followers in a few weeks; a client's 70 000 views on her 4th post; a coachée's WhatsApp message; +40 coachs) → Lola's story as one before / after block the ideal client can recognise herself in (lost: didn't know where to go, how to get views, how to grow her business, couldn't make money → free, travelling, several thousand € a month), with her real photos, her travel Reel and a small gallery → last step: the hidden-keyword rule (no keyword = no call, no free audit of her situation and of her Instagram account), the video, and the keyword field that opens Lola's personal WhatsApp with the message written.

The client screenshots live in `v2/assets/` (cropped from Instagram stories, story interface removed). Click one on the page to enlarge it. The build embeds them in the HTML, so `dist/v2/index.html` stays a single file.

Everything Lola can change is in **`v2/src/config.js`**:

- `whatsappNumber`: **placeholder right now**.
- `keyword`: `BRAND` (case and accents are ignored).
- `video`: either drop the file, named exactly `video.mp4`, into `assets/` next to the page (it shows up on its own), or paste a YouTube / Vimeo / Google Drive link in `src`. Nothing yet = an elegant "la vidéo arrive ici" frame.
- `story`: the « before » photo (in `v2/assets/`). Empty = an « à venir » slot. The « today » side (her travel Reel, looping and muted, plus six travel photos that enlarge on click) is written directly in `v2/index.html`.
- `proofs`: extra screenshots on top of the ones already in the results. Empty = the « Encore plus de preuves » block is hidden.
- `stats`: the authority numbers.

Personalised link: `…/v2/?prenom=Julie` shows "Julie, avant notre appel" and pre-fills her first name.

```bash
npm run dev:v2   # http://localhost:5174
```

Deploy: upload the whole `dist/v2/` folder (`index.html` + `assets/`). Images are embedded in the HTML, but the « today » Reel (`assets/aujourdhui.mp4`) and a future `video.mp4` are served from `assets/`. The page has `noindex` since it is meant to be sent by link before a call.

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
