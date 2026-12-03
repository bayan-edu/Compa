# Compa — The Luminous Sprite (v1.3.0)

Zero-dependency, Shadow-DOM-isolated interactive e-learning companion built **Bayan-first** (`bayanclass.com`) and **100% SCORM 1.2 / WordPress safe** (`int-elearning.com`).

## Highlights

- **~14 KB brotli total** — preserves Bayan's ~160 KB brotli boot budget.
- **Zero WASM, zero WebGL, zero `fetch()`** — immune to Nginx 1.14.0 MIME limits on `int-elearning.com` and opaque-origin `sandbox="allow-scripts"` iframes in Bayan `sims/`.
- **4 Motion Styles:** `playful` (6–11), `calm` (12–18), `energetic` (gamified quiz/streak), and `minimal` (low-distraction focus).
- **19 Canonical States:**
  - **Core (01–11):** `01_parked`, `02_idle`, `03_directing`, `04_thinking`, `05_mastery`, `06_gentle_nudge`, `07_listening`, `08_insight`, `09_loading`, `10_welcome`, `11_speaking`.
  - **Encouragement (12–16):** `12_thumbs_up` (flying 3x thumbs-up stream), `13_giving_like` (floating hearts), `14_giving_star` (Bayan `star_fx.js` gold star), `15_applause` (chest-meeting wing clap + spark + confetti), `16_high_five` (radial burst).
  - **Educational Negative Feedback (17–19):** `17_try_again` (gentle head-shake + retry arrow `↻`), `18_misconception` (Bayan plum `dx_codes` diagnostic magnifying lens), `19_oops` (lighthearted cheek-shrug + drop).

## API Examples

```js
compa.setMotionStyle('playful'); // 'playful' | 'calm' | 'energetic' | 'minimal'

// Positive reinforcement
compa.encourage('thumbs_up', 'أحسنت! خطوة ممتازة 👍', { dir: 'rtl', durationMs: 3000, returnTo: '02_idle' });

// Supportive, growth-oriented negative feedback
compa.feedback('try_again', 'ليست هذه الإجابة بعد — جرّب مرةً أخرى!', { dir: 'rtl' });
compa.feedback('misconception', 'وقفة تشخيصية: تحقّق من زمن الفعل.', { dir: 'rtl', tone: 'dx' });
compa.feedback('oops', 'عفواً! خطوة صغيرة سقطت سهواً.', { dir: 'rtl' });
```
