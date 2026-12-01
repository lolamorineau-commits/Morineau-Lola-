# Traverse l'écran · Lola Morineau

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
npm run build    # writes dist/index.html, one self-contained file
```

## Deploy

`dist/index.html` is the whole site (HTML, CSS, JS and three.js inlined). Upload that one file anywhere: Netlify Drop, Vercel, any web host. Fonts load from Google Fonts. Everything else is in the file.

**GitHub Pages (free, already set up):** the build also writes `docs/index.html`. In the repository go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, pick the branch and the **/docs** folder, then **Save**. The site appears at `https://lolamorineau-commits.github.io/Morineau-Lola-/` about a minute later.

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
