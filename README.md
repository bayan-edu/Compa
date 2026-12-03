# Compa — The Luminous Sprite (v1.4.0)

Zero-dependency, Shadow-DOM-isolated interactive e-learning companion built **Bayan-first** (`bayanclass.com`) and **100% SCORM 1.2 / WordPress safe** (`int-elearning.com`).

## Highlights

- **~17 KB brotli total** — zero WASM, zero WebGL, zero `fetch()`.
- **Locomotion Engine (`moveTo`):** Smooth, interruptible GPU-composited movement between UI elements or coordinates with **4 travel styles**:
  - `glide` (signature curved Bézier flight with aerodynamic banking & wing sweep)
  - `dart` (snappy anticipation pullback + hummingbird zip for `03_directing`, `08_insight`, `18_misconception`)
  - `float` (serene zero-gravity drift for docking into `01_parked` reading mode)
  - `blink` (luminous light teleport for long cross-screen jumps & automatic `prefers-reduced-motion` fallback)
- **4 Motion Styles:** `playful`, `calm`, `energetic`, `minimal`.
- **19 Canonical States:** Core (`01`–`11`), Encouragement (`12`–`16`), and Supportive Negative Feedback (`17`–`19`).

## Locomotion API

```js
await compa.moveTo('#option-b', {
  travelStyle: 'auto', // 'auto' | 'glide' | 'dart' | 'float' | 'blink'
  side: 'right',
  arriveState: '18_misconception',
  arriveScale: 0.95,
});
compa.say('Almost there — look at the second step.', { tone: 'dx' });

// Dock quietly into reading corner
await compa.moveTo({ x: 560, y: 420 }, {
  travelStyle: 'float',
  arriveState: '01_parked',
  arriveScale: 0.58,
});
```
