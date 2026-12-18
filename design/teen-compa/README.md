# Teen Compa — Character Design

Design proposal for the teen / older-learner edition of Compa's two characters.
Approved direction (2026-12-18): flat geometric, strong and gender-neutral Noro,
square Smogblot, Noro's leaves identical in simplicity to the Bayan logo leaves.

![Noro and Smogblot, teen design](images/noro-smogblot-teen.webp)

## Characters

### Noro — the light companion

- Strong, upright, gender-neutral silhouette: angular ivory body, broad squared
  shoulders, flat chest plate, trapezoid deep-navy visor, neutral dot eyes.
- No feminine cues (no teardrop/dress body, no narrow waist, no hood/veil),
  no leaves sprouting from the head, no orbit ring.
- Two side leaves, exactly the Bayan logo leaves: one flat almond/lens
  silhouette, solid flat colour, no fold line, no vein, no facets, no
  gradient. Teal `#47CCC9` on the left, gold `#F1C967` on the right.
  Leaf height-to-width ratio about 2.4:1, measured from the logo file.
- The leaves' main job is pointing. See the pointing system below.
- Noro stays light in every context, including dark UI.

### Smogblot — the dark villain

- Square/blocky rectangular monolith: flat top, straight vertical sides,
  charcoal-slate body, black horizontal visor slit, narrow amber eyes,
  thin rust crack lines, tattered dark wings, grey fog at the base.
- Symbolises ignorance, confusion and carelessness. Imposing, never horror,
  never shaming the learner.
- Smogblot stays dark in every context. Light/dark polarity is fixed.

## Colours (measured from the Bayan logo)

| Role | Hex |
| --- | --- |
| Bayan navy | `#0D3B76` |
| Teal leaf (left) | `#47CCC9` |
| Gold leaf (right) | `#F1C967` |
| Noro body | ivory white |
| Smogblot body | charcoal slate `#1C2027`–`#555E6B` |
| Smogblot eyes | amber `#F2A83B` |
| Smogblot cracks | rust `#7A5438` |

![Logo leaf and pointing system](images/logo-leaf-pointing-system.png)

## Pointing system (two levels, one leaf)

The leaf never stretches, morphs or changes shape. Only the light changes.

1. **Video / marketing:** gold leaf raised, thin light beam from its tip to
   the target, gaze following the tip.
2. **Inside lessons / platform:** leaves rest at the sides; gaze turns to the
   element and a soft spotlight/highlight appears on the element itself.

No dot or diamond target markers. No stretching leaf.

## States

Teen edition keeps the existing engines and state names; it reduces
childish behaviours (snoring comedy, slapstick, sulking, confetti, hearts)
in favour of calm, peer-coach reactions.

### Noro (maps onto the existing 24 states)

| Teen state | Behaviour | Existing states |
| --- | --- | --- |
| idle | calm breathing, occasional blink | idle |
| directing | gold leaf raised, light beam to target | directing, pointing |
| thinking | gaze up, leaf taps slowly | thinking |
| hint | leaf points, spotlight on element | hint |
| misconception | beam untangles / highlights the error cause | feedback |
| celebrate | upright, both leaves raised, brief glow | celebrate, proud |
| encourage | nod, leaf wave | encourage |
| sleep / rest | eyes dim, slow breathing | sleep |
| listening | head tilt toward learner | listening |

### Smogblot (maps onto the existing 12 states)

| Teen state | Behaviour | Existing states |
| --- | --- | --- |
| lurk | fog, half-hidden, watching | 02_lurk |
| blocking | square block, wings spread | 03_blocking |
| fog_cast | fog spreads over the question | 06_fog_cast |
| temptation | leans in, offers the wrong impulse (rare, never insulting) | 04_taunt |
| annoyed | recoils from light | 08_annoyed |
| hit | crack glows, shrinks slightly | 10_hit |
| defeated | fog thins, retreats | 11_defeated |
| banished | dissolves into thin fog | 12_banished |

Rules: silence during timed tests; a struggling learner sees less Smogblot,
not more; reduce/disable option for both characters; respect
`prefers-reduced-motion`.

## Voice roles

- Landing/marketing video: a composed, natural teacher voice introduces the
  characters and their roles; the characters act silently.
- Noro is a companion/guide, not a replacement teacher: pointing,
  diagnosing mistakes, encouraging. Character voice, if used inside the
  platform, is short lines only, with a calmer, clearer guide mode for
  in-lesson direction.
- Smogblot is mostly silent; rare temptation line only, answered by Noro.

## Animation code

Reference implementation of the poses and movements (standalone, no build):

- [`animation/demo.html`](animation/demo.html) — both characters as inline
  SVG with state buttons.
- [`animation/compa-teen.css`](animation/compa-teen.css) — keyframes for
  idle, directing, thinking, celebrate, lurk, blocking, hit, defeated.
- [`animation/compa-teen.js`](animation/compa-teen.js) — `setTeenState()`
  helper mapping teen states to CSS classes, reduced-motion aware.

These files are a design reference for the rig, not a replacement for the
existing engines in `src/` and `games/assets/`.

## Do / don't

- Do keep Noro light and Smogblot dark; do keep the logo-leaf shape exact.
- Do test at 72 / 48 / 32 px; both silhouettes must read at 48 px.
- Don't add head leaves, orbit rings, crystal/faceted leaves, anime styling,
  dot/diamond targets, or invented platform screens in marketing material.
