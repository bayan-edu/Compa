# Compa — The Luminous Sprite (v1.2.0)

Zero-dependency, Shadow-DOM-isolated interactive e-learning companion built **Bayan-first** (`bayanclass.com`) and **100% SCORM 1.2 / WordPress safe** (`int-elearning.com`).

## Highlights

- **~12 KB brotli total** — preserves Bayan's ~160 KB brotli boot budget.
- **Zero WASM, zero WebGL, zero `fetch()`** — immune to Nginx 1.14.0 MIME limits on `int-elearning.com` and opaque-origin `sandbox="allow-scripts"` iframes in Bayan `sims/`.
- **4 Motion Styles:** `playful` (6–11), `calm` (12–18), `energetic` (gamified quiz/streak), and `minimal` (low-distraction focus).
- **16 Canonical States:**
  - **Core (01–11):** `01_parked`, `02_idle`, `03_directing`, `04_thinking` (chin-ponder + gaze scan + rising thought trail), `05_mastery`, `06_gentle_nudge`, `07_listening`, `08_insight`, `09_loading`, `10_welcome`, `11_speaking` (live 5-bar visor equalizer + conversational wing arcs).
  - **Encouragement Gestures (12–16):** `12_thumbs_up`, `13_giving_like` (floating hearts), `14_giving_star` (Bayan `star_fx.js` golden star), `15_applause` (clapping wings + confetti), `16_high_five` (radial burst).

## Quick Start

```bash
npm run build
npm test
```

## API Examples

```js
// Set motion style dynamically
compa.setMotionStyle('energetic'); // 'playful' | 'calm' | 'energetic' | 'minimal'

// One-shot encouragement with optional auto-return
compa.encourage('star', 'نجمة ذهبية مستحقّة ⭐', {
  tone: 'ok',
  dir: 'rtl',
  durationMs: 3200,
  returnTo: '02_idle',
});

// Or via Bayan LMS event bus / sandboxed sims/ postMessage
window.dispatchEvent(new CustomEvent('bayan:companion', {
  detail: { encourage: 'thumbs_up', text: 'أحسنت!', dir: 'rtl', motionStyle: 'playful' },
}));
```
