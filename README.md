# Compa — The Luminous Sprite (v1.7.0)

Zero-dependency, Shadow-DOM-isolated interactive e-learning companion built **Bayan-first** (`bayanclass.com`) and **100% SCORM 1.2 / WordPress safe** (`int-elearning.com`).

## Highlights

- **~18.7 KB brotli total** — zero WASM, zero WebGL, zero `fetch()`.
- **24 Canonical States:**
  - **Core (`01`–`11`):** `01_parked`, `02_idle`, `03_directing`, `04_thinking` (chin-ponder + gaze scan + rising thought trail), `05_mastery`, `06_gentle_nudge`, `07_listening`, `08_insight`, `09_loading`, `10_welcome`, `11_speaking` (live 5-bar visor equalizer).
  - **Encouragement (`12`–`16`):** Flying `12_thumbs_up`, floating-hearts `13_giving_like`, enlarged Bayan gold `14_giving_star`, upbeat tilted-leaf `15_applause`, and `16_high_five`.
  - **Supportive Negative Feedback (`17`–`19`):** `17_try_again`, `18_misconception` (Bayan plum `dx_codes` diagnostic lens), `19_oops`.
  - **Enhanced Acrobatics & Movements (`20`–`24`):** `20_spinning` (silky 3D horizontal Y-axis spin), `21_head_shake_no` (2.5D foreshortened head-turn), `22_cartwheel` (360° parabolic roll), `23_flying` (aerodynamic soaring flight + slipstream), `24_vertical_spin` (3D X-axis vertical pitch somersault).
- **4 Motion Styles:** `playful`, `calm`, `energetic`, `minimal` (+ `prefers-reduced-motion` and Light/Dark theme sync).
- **Locomotion Engine (`moveTo`):** `glide`, `dart`, `float`, `blink`, and `auto` smart routing.
- **Included Demos & Games:**
  - `demo/index.html` — **Compa Motion Studio** (Lesson Stage Playground + Close-Up Studio).
  - `games/past-participle-quest.html` — **Luminous Quest: Past Participle Diamonds** (3-level playable educational game).

## Quick Start

```bash
npm run build
npm test
```
