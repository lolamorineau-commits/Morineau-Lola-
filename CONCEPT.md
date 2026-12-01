# « Traverse l'écran »: landing page concept for Lola Morineau

> **One line:** the visitor's own selfie gets swallowed by a phone, dives through the screen, and comes out the other side as a creator the whole internet is cheering for. Then Lola offers to make it real.

Lola's promise is *« Je ne transforme pas seulement ton contenu. Je transforme la femme qui le crée. »*
So the page doesn't *tell* visitors they could be visible. It **shows them, with their own face**, in about 20 seconds.

Audience: French-speaking women entrepreneurs, coaches and experts who are already launched. All page copy is in French, uses *tu*, and borrows Lola's tone (direct, warm, a bit of humour: *« je suis pas l'URSSAF 😉 »*).

---

## The journey

| Act | Time | What happens | Feeling |
|---|---|---|---|
| **0 · Hero** | idle | A rose-gold 3D phone floats in a halo of orbit rings and dust. Its screen is a living portal (a swirl shader). Glossy 3D hearts, bubbles, stars and play buttons orbit it. Main CTA: a pulsing iridescent circle, *« Dépose ton selfie »*. Drag a file over the page and the portal speeds up. | Curiosity |
| **1 · Absorption** | 0 → 2.8 s | The selfie sits in the circle, then **dissolves into ~17 000 particles sampled from its pixels**. They lift toward the viewer and spiral into the phone. At the same time **the page itself gets swallowed**: every headline word, the nav and the buttons fly into the portal. The phone turns to face you, glides to the centre and grows, and the face rebuilds on its screen. | "It's taking *me*" |
| **2 · Through the window** | 2.8 → 3.6 s | The camera dives straight into the glass. FOV warps from 35° to 72°, then a white flash. | Rush |
| **3 · The tunnel** | 3.6 → 6.1 s | Inside the phone: a hyperspace tunnel of hearts, likes, followers, crowns, flames and comment bubbles, with light streaks and glowing hoops to fly through. The face particles race alongside on the walls, then reassemble ahead, huge. | Speed, momentum |
| **4 · Fusion** | 6.1 → 6.7 s | A phone spins in from the end of the tunnel. The face collapses onto its screen. **Impact:** flash, triple shockwave, camera shake, and the particles plus ~190 confetti icons explode outward, toward and past the viewer, over the page. | Explosion |
| **5 · Viral** | 6.7 → ~17 s | The 3D avatar appears in a phone: a toon creator **whose head is the visitor's face**, framed by a story ring, dancing in front of a ring light (hype pumps, spins, jumps, shimmies, raise-the-roof). Screens: **Instagram Reels → TikTok For You → YouTube**, then all three fanned out. Followers, likes and comments roll up live. Fan comments stream in, notifications drop, hearts float off the like button, "+3 214 abonnés" pills pop around the phone. | Ecstasy |
| **6 · Fireworks** | ~17 → 19 s | A full fireworks show over everything: peony, ring, willow and glitter shells, plus **heart-shaped bursts** as the finale. | Celebration |
| **7 · The pulsating window** | 19 s + | The feed dims. A glass card with a rotating iridescent border **beats like a heart**: *« Prête à le vivre pour de vrai ? »*, with one big button: *« Je réserve mon 1er appel »*. | Desire → action |
| **8 · Pre-qualification** | ~30 s | 7 tap-only questions, then a result. Qualified visitors get a pulsing green **WhatsApp** button with the message already written. Tapping it sets off another round of fireworks. | Commitment |

A **« Passer »** button skips straight to the finale at any time. *« Revoir l'animation »* replays it with the same selfie.

### "Everything goes through the window"
Taken literally, in both directions:
- **In:** the selfie, the headline words, the nav, the buttons, the 3D icons, the orbit rings and the camera all go *into* the phone.
- **Out:** at the fusion, confetti and particles burst *out* of the screen toward the visitor, over the page. The stage canvas sits on top of the DOM, so effects really fly over the interface.

---

## Original assets: all generated in code, nothing downloaded

| Asset | How |
|---|---|
| Rose-gold iridescent phone | Rounded-box geometry, physical material with iridescence and clearcoat |
| Portal screen | Custom GLSL: domain-warped noise swirl in Lola's palette, plus the face once it lands |
| Studio reflections | An environment map painted on a canvas (pink, lilac, peach and gold softboxes), turned into PMREM |
| 3D icons (heart, bubble, star, plus, play) | Extruded custom shapes, candy clearcoat materials |
| Selfie particle system | Pixels sampled from the photo; every position is computed in one vertex shader (Bézier flight, spirals, tunnel flow, collapse, explosion) |
| Tunnel | Instanced sprites from a hand-drawn 16-icon atlas, instanced light streaks, glowing hoops, an animated backdrop shader |
| 16-icon illustration atlas | Heart, comment, play, sparkle, +1, follower, flame, crown, bell, thumb, eye, bolt, likes pill, star-eyes, paper plane, ribbon, all drawn with canvas paths |
| Dancing avatar | Procedural rig (lathe-turned dress, capsule limbs, sneakers, gold belt and bangles). The head is the selfie on a disc inside a gradient story ring. Skin tone is sampled from the selfie. 16-beat choreography at 124 BPM with blending between moves |
| Fireworks | CPU-simulated, GPU-drawn shells: peony, ring, heart, willow, glitter, double |
| Demo avatar | An original illustrated face for visitors without a selfie |
| Phone UIs | HTML/CSS mock-ups with recognisable renditions of the Instagram, TikTok and YouTube glyphs (SVG) |

---

## Pre-qualification (Lola only wants the right clients)

| # | Question | Disqualifying answer |
|---|---|---|
| 1 | Où en est ton activité ? | *pas encore lancée* |
| 2 | Tu génères combien par mois ? | *moins de 500 €* |
| 3 | Ton plus gros blocage ? | none (context for the call) |
| 4 | Ton personal branding, c'est… | *un jour, quand j'aurai le temps* |
| 5 | Tu es plutôt… | *quelqu'un qui fait tout à ma place* |
| 6 | Motivation /10 | below 7 |
| 7 | Prénom | optional |

- **Qualified:** WhatsApp opens with a pre-filled message that already contains her answers. Lola starts the conversation knowing the visitor's stage, revenue, blocker, urgency and motivation.
- **Not qualified:** a kind, honest message in Lola's voice (*« ce n'est pas le bon moment pour toi, et c'est ok »*) and an option to retake the test later. No WhatsApp button.
- The quiz never asks how much someone can invest. It asks about revenue, the same way Lola's own DM script does.

---

## Guardrails

- **Privacy:** the selfie never leaves the device. Cropping, sampling and 3D all happen in the browser. The page says so next to the upload button.
- **No promises:** the numbers are labelled as a simulation in three places (feed footer, CTA, footer). This matches Lola's rule of never making a numerical promise.
- **Platforms:** the screens are clearly a simulation, and the footer says the site isn't affiliated with Instagram, TikTok or YouTube. If the page is used in **paid ads**, check Meta's and TikTok's ad policies on showing their interface first.

## 60 fps strategy

- One transparent WebGL canvas over the DOM. Particles are animated entirely on the GPU in a single draw call.
- The avatar renders once per frame in a small separate canvas and is copied into each phone screen.
- **Adaptive quality:** if the average frame time goes over ~24 ms, the page drops the pixel ratio and particle count, and enlarges the dots so the image stays full.
- DOM motion uses only `transform` and `opacity` (compositor-only). Hidden layers aren't drawn, and the scene stops rendering when the hero scrolls out of view.
- `prefers-reduced-motion` gets a calm crossfade straight to the result.
- Ships as **one self-contained file**: about 650 KB, mostly three.js (~170 KB gzipped).

## Next upgrades worth building

1. **Shareable clip:** record 6 s of the dancing avatar (MediaRecorder on the canvas) as a 9:16 video the visitor can post to her story, tagging Lola. This creates a viral loop.
2. **Sound design:** whoosh, impact and a crowd cheer, starting on the upload tap, with a mute toggle.
3. **Real 3D head:** MediaPipe Face Landmarker to turn the selfie into a textured face mesh instead of the disc.
4. **Analytics:** events for upload, end of the cinematic, quiz start, qualified and WhatsApp click, to measure each step of the funnel.
5. **CRM:** send the quiz answers to the lead-management tool so the lead arrives pre-tagged.
