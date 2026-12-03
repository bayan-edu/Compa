# Compa — The Luminous Sprite

Zero-dependency, Shadow-DOM-isolated interactive e-learning companion built **Bayan-first** (`bayanclass.com`) and **100% SCORM 1.2 / WordPress safe** (`int-elearning.com`).

## Why Zero-Dependency Inline SVG + Spring Physics

- **~4–5 KB brotli total** — preserves Bayan's ~160 KB brotli boot budget.
- **Zero WASM, zero WebGL, zero `fetch()`** — immune to Nginx 1.14.0 MIME limits on `int-elearning.com` and opaque-origin `sandbox="allow-scripts"` iframes in Bayan `sims/`.
- **Shadow DOM style isolation** — WordPress themes (Astra, Ultimate Member, Quiz Maker) cannot bleed into the companion.
- **Motion-designer rig fidelity:**
  - Exact 1:1 traced BAYAN dual-leaf geometry (`#40B4B4` turquoise + `#D4B46C` gold) with 3D-shaded ceramic body and dark-navy glass visor.
  - Continuous spring-damped state blending across all **10 states** (`01_parked` → `10_welcome`) with smooth mid-flight interruption.
  - True **`+60ms` leaf follow-through lag**, dual-slot `leaves_in_front` z-order swaps, **2.5D visor/eye gaze parallax**, **3.2–5.4s random blinking**, live **`AUDIO_ENV`** modulation, **Young (6–11) vs. Teen (12–18)** physics tuning, and **`prefers-reduced-motion`** fallback.

## Quick Start

```bash
npm run build
npm test
```

Open `demo/index.html` in any browser to test all 10 states, Light/Dark themes, RTL Arabic/LTR English speech bubbles, cursor gaze tracking, audio modulation, and Bayan LMS scenario presets.

## Integration

### 1. Bayan LMS (`bayanclass.com` — Native ES Module)

Copy `dist/compa.esm.js` into `js/compa.js`:

```js
import { bindBayanEvents } from '/js/compa.js';

const sprite = document.createElement('luminous-sprite');
sprite.setAttribute('state', '02_idle');
sprite.setAttribute('age-tier', 'young'); // or 'teen'
document.body.appendChild(sprite);

bindBayanEvents(sprite);

// Trigger from quiz.js / dx_codes / reading_ai.js / star_fx.js:
window.dispatchEvent(new CustomEvent('bayan:companion', {
  detail: {
    state: '06_gentle_nudge',
    tone: 'dx',
    dir: 'rtl',
    text: 'قريبٌ جدّاً — راجع الخطوة الثانية في القاعدة.',
  },
}));
```

### 2. SCORM 1.2 Packages & WordPress (`int-elearning.com`) or Bayan `sims/*.html`

Include the single self-contained file `dist/compa.scorm.js`:

```html
<script src="./compa.scorm.js"></script>
<luminous-sprite id="compa" state="10_welcome" size="180"></luminous-sprite>
<script>
  const compa = document.getElementById('compa');
  compa.say('Almost there — look at the second step.', { tone: 'neutral' });
  compa.setState('06_gentle_nudge');
</script>
```

Inside a sandboxed `sims/*.html` iframe, you can also drive the parent Bayan companion via:

```js
window.parent.postMessage({ bayanCompa: { state: '05_mastery', tone: 'ok', text: 'أحسنت!' } }, '*');
```

## States

| ID | Alias | Eyes | Leaves in Front | Spark |
| :--- | :--- | :--- | :--- | :--- |
| `01_parked` | `parked` | `sleep` | Yes | — |
| `02_idle` | `idle` | `normal` | No | — |
| `03_directing` | `directing` | `normal` | Yes | — |
| `04_thinking` | `thinking` | `normal` | No | `[48, -64]` |
| `05_mastery` | `mastery` | `happy` | No | — |
| `06_gentle_nudge` | `nudge` | `nudge` | No | — |
| `07_listening` | `listening` | `wide` | No | — |
| `08_insight` | `insight` | `wide` | No | `[0, -96]` |
| `09_loading` | `loading` | `loading` | No | — |
| `10_welcome` | `welcome` | `happy` | No | — |
