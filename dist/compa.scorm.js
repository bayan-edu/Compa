/* @bayan-edu/compa v1.0.0 — The Luminous Sprite (Zero-Dependency Companion) */
(function(global){
"use strict";
/**
 * The Luminous Sprite — Canonical Rig Specification & State Table (v1.1.0)
 * Derived from The_Luminous_Sprite_Full_Design_Kit (luminous_sprite_rig_spec.json)
 * Upgraded with expressive 04_thinking chin-ponder gesture and 11_speaking state.
 * Exact BAYAN dual-leaf silhouette: #40B4B4 (turquoise) & #D4B46C (gold).
 */

const COLORS = Object.freeze({
  bg: '#F6F7FA',
  surface: '#FFFFFF',
  grid: '#E1E6EE',
  navy: '#184478',
  navy_deep: '#0D2747',
  turquoise: '#40B4B4',
  turquoise_glow: '#5EF2DF',
  gold: '#D4B46C',
  gold_glow: '#F5D076',
  ceramic_light: '#FFFFFF',
  ceramic_mid: '#F2F4F7',
  ceramic_shade: '#DCE2EA',
  muted: '#64748B',
});

const MOTION_PHYSICS = Object.freeze({
  primaryCurve: [0.22, 1.0, 0.36, 1.0],
  leafFollowThroughLagMs: 60,
  blinkIntervalMs: [3200, 5400],
  ageTuning: {
    young: {
      id: 'youngLearners_6_11',
      idleFloatPx: 6,
      springStiffness: 170,
      springDamping: 15, // ~1.08 overshoot feel
      springOvershoot: 1.08,
      masteryBounce: true,
    },
    teen: {
      id: 'teensAndOlder_12_18',
      idleFloatPx: 3,
      springStiffness: 190,
      springDamping: 26, // critically damped, 1.0 overshoot
      springOvershoot: 1.0,
      masteryBounce: false,
    },
  },
  reducedMotionFallback: {
    transition: 'opacity',
    durationMs: 180,
    disableIdleFloat: true,
  },
});

/**
 * 11 canonical states (01_parked through 11_speaking).
 * l_leaf / r_leaf format: [tx, ty, rotDeg, scale]
 */
const STATES = Object.freeze({
  '01_parked': {
    id: '01_parked',
    alias: 'parked',
    label: '01 / PARKED',
    labelAr: '01 / وضع القراءة',
    body_tx: 200,
    body_ty: 214,
    body_rot: 0,
    l_leaf: [-44, 72, -16, 0.88],
    r_leaf: [44, 72, 16, 0.88],
    eyes: 'sleep',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 1.08,
    leaves_in_front: true,
  },
  '02_idle': {
    id: '02_idle',
    alias: 'idle',
    label: '02 / IDLE',
    labelAr: '02 / مستعد',
    body_tx: 200,
    body_ty: 198,
    body_rot: 0,
    l_leaf: [-56, 26, -34, 0.92],
    r_leaf: [56, 26, 34, 0.92],
    eyes: 'normal',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.95,
    leaves_in_front: false,
  },
  '03_directing': {
    id: '03_directing',
    alias: 'directing',
    label: '03 / DIRECTING',
    labelAr: '03 / توجيه',
    body_tx: 196,
    body_ty: 196,
    body_rot: 14,
    l_leaf: [-48, 36, -68, 0.88],
    r_leaf: [54, 18, 72, 0.95],
    eyes: 'normal',
    eye_dx: 10,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.94,
    leaves_in_front: true,
  },
  '04_thinking': {
    id: '04_thinking',
    alias: 'thinking',
    label: '04 / THINKING',
    labelAr: '04 / تفكير',
    body_tx: 196,
    body_ty: 190,
    body_rot: -12,
    // Turquoise leaf rests low behind; Gold leaf tucks up in front of chin in a classic pondering gesture
    l_leaf: [-54, 48, -148, 0.86],
    r_leaf: [36, 74, -42, 0.94],
    eyes: 'thinking',
    eye_dx: 7,
    eye_dy: -6,
    spark: [54, -68],
    spark_mode: 'thought',
    shadow_scale: 0.9,
    leaves_in_front: 'right',
  },
  '05_mastery': {
    id: '05_mastery',
    alias: 'mastery',
    label: '05 / MASTERY',
    labelAr: '05 / إتقان',
    body_tx: 200,
    body_ty: 172,
    body_rot: 0,
    l_leaf: [-58, 12, -24, 1.05],
    r_leaf: [58, 12, 24, 1.05],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.78,
    leaves_in_front: false,
  },
  '06_gentle_nudge': {
    id: '06_gentle_nudge',
    alias: 'nudge',
    label: '06 / GENTLE NUDGE',
    labelAr: '06 / تلميح لطيف',
    body_tx: 200,
    body_ty: 202,
    body_rot: 11,
    l_leaf: [-54, 48, -120, 0.88],
    r_leaf: [54, 48, 120, 0.88],
    eyes: 'nudge',
    eye_dx: 2,
    eye_dy: 2,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.98,
    leaves_in_front: false,
  },
  '07_listening': {
    id: '07_listening',
    alias: 'listening',
    label: '07 / LISTENING',
    labelAr: '07 / استماع',
    body_tx: 200,
    body_ty: 194,
    body_rot: -4,
    l_leaf: [-54, 10, -14, 0.94],
    r_leaf: [54, 10, 14, 0.94],
    eyes: 'wide',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.92,
    leaves_in_front: false,
  },
  '08_insight': {
    id: '08_insight',
    alias: 'insight',
    label: '08 / INSIGHT',
    labelAr: '08 / فكرة وإلهام',
    body_tx: 200,
    body_ty: 178,
    body_rot: 0,
    l_leaf: [-56, 14, -18, 0.98],
    r_leaf: [56, 14, 18, 0.98],
    eyes: 'wide',
    eye_dx: 0,
    eye_dy: -3,
    spark: [0, -96],
    spark_mode: 'insight',
    shadow_scale: 0.82,
    leaves_in_front: false,
  },
  '09_loading': {
    id: '09_loading',
    alias: 'loading',
    label: '09 / LOADING',
    labelAr: '09 / جارٍ التحميل',
    body_tx: 200,
    body_ty: 196,
    body_rot: 0,
    l_leaf: [-60, 22, -46, 0.9],
    r_leaf: [60, 22, 46, 0.9],
    eyes: 'loading',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.94,
    leaves_in_front: false,
  },
  '10_welcome': {
    id: '10_welcome',
    alias: 'welcome',
    label: '10 / WELCOME',
    labelAr: '10 / ترحيب',
    body_tx: 200,
    body_ty: 188,
    body_rot: -6,
    l_leaf: [-54, 34, -42, 0.92],
    r_leaf: [56, -4, 18, 1.0],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.88,
    leaves_in_front: false,
  },
  '11_speaking': {
    id: '11_speaking',
    alias: 'speaking',
    label: '11 / SPEAKING',
    labelAr: '11 / يتحدث',
    body_tx: 200,
    body_ty: 190,
    body_rot: 2,
    // Expressive open conversational presenter posture
    l_leaf: [-56, 16, -28, 0.96],
    r_leaf: [58, 12, 32, 0.98],
    eyes: 'speaking',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    shadow_scale: 0.9,
    leaves_in_front: false,
  },
});

const STATE_LIST = Object.freeze(Object.values(STATES));

const STATE_ALIASES = Object.freeze({
  parked: '01_parked',
  idle: '02_idle',
  directing: '03_directing',
  thinking: '04_thinking',
  mastery: '05_mastery',
  gentle_nudge: '06_gentle_nudge',
  nudge: '06_gentle_nudge',
  listening: '07_listening',
  insight: '08_insight',
  loading: '09_loading',
  welcome: '10_welcome',
  speaking: '11_speaking',
  talking: '11_speaking',
});

function resolveState(name) {
  if (!name) return STATES['02_idle'];
  const key = String(name).trim().toLowerCase();
  if (STATES[key]) return STATES[key];
  if (STATE_ALIASES[key]) return STATES[STATE_ALIASES[key]];
  return STATES['02_idle'];
}

/**
 * The Luminous Sprite — Upgraded 3D-Shaded 7-Layer Inline SVG Rig (v1.1.0)
 *
 * Includes:
 *  - Expressive 'thinking' eyes (curious asymmetrical brow + saccade-ready gaze)
 *  - Expressive 'speaking' eyes + live 5-bar glowing cyan visor voice-waveform
 *  - Dual-mode gold spark accent (3-bubble rising thought trail vs. radiant insight orb)
 *  - Per-leaf front/back z-ordering ('left' | 'right' | true | false)
 *  - Unique instance-scoped <defs> IDs for multi-instance & Shadow DOM safety
 */

// Exact 1:1 traced BAYAN leaf silhouette contour
const BAYAN_LEAF_PATH =
  'M -37.4,-100.0 L -39.0,-87.9 L -39.0,-75.3 L -39.0,-62.6 L -36.3,-50.0 ' +
  'L -31.9,-37.9 L -24.7,-25.3 L -14.8,-12.6 L -0.5,0.0 L 0.5,0.0 L 0.5,-12.6 ' +
  'L -1.1,-25.3 L -3.8,-37.9 L -7.1,-50.0 L -12.1,-62.6 L -18.1,-75.3 ' +
  'L -25.8,-87.9 L -35.2,-100.0 Z';

// Sculptural ceramic teardrop capsule
const BODY_PATH =
  'M 0,-74 C 46,-74 62,-32 54,18 C 46,66 20,96 0,96 C -20,96 -46,66 -54,18 C -62,-32 -46,-74 0,-74 Z';

// Curved recessed dark-navy glass visor
const VISOR_PATH =
  'M 0,-54 C 33,-54 44,-34 42,-8 C 40,12 24,18 0,18 C -24,18 -40,12 -42,-8 C -44,-34 -33,-54 0,-54 Z';

let uidCounter = 0;

function buildSpriteSvg(prefix) {
  const p = prefix || `ls${++uidCounter}`;
  return `
<svg class="ls-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="The Luminous Sprite companion">
  <defs>
    <!-- 3D Ceramic Teardrop Shading -->
    <radialGradient id="${p}-ceramic" cx="35%" cy="24%" r="74%" fx="30%" fy="20%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="46%" stop-color="#F7F8FA"/>
      <stop offset="78%" stop-color="#E4E9F0"/>
      <stop offset="100%" stop-color="#CBD4E1"/>
    </radialGradient>

    <!-- Soft Top-Left Ceramic Specular Rim -->
    <linearGradient id="${p}-ceramic-rim" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.35"/>
    </linearGradient>

    <!-- Deep Curved Dark-Navy Glass Visor -->
    <radialGradient id="${p}-visor" cx="50%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#22528C"/>
      <stop offset="42%" stop-color="#112E54"/>
      <stop offset="82%" stop-color="#0A1E38"/>
      <stop offset="100%" stop-color="#061224"/>
    </radialGradient>

    <!-- Curved Glass Top Specular Reflection -->
    <linearGradient id="${p}-visor-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.36"/>
      <stop offset="60%" stop-color="#93C5FD" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>

    <!-- Subtle Cyan Ambient Bounce Inside Visor -->
    <radialGradient id="${p}-visor-bounce" cx="50%" cy="55%" r="55%">
      <stop offset="0%" stop-color="#5EF2DF" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#5EF2DF" stop-opacity="0"/>
    </radialGradient>

    <!-- Dimensional BAYAN Turquoise Leaf -->
    <linearGradient id="${p}-leaf-l" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#62D4D4"/>
      <stop offset="52%" stop-color="#40B4B4"/>
      <stop offset="100%" stop-color="#2B8A8A"/>
    </linearGradient>

    <!-- Dimensional BAYAN Gold Leaf -->
    <linearGradient id="${p}-leaf-r" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ECD08C"/>
      <stop offset="52%" stop-color="#D4B46C"/>
      <stop offset="100%" stop-color="#A88844"/>
    </linearGradient>

    <!-- Spark Accent Halo -->
    <radialGradient id="${p}-spark-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFF2C2" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#F5D076" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#F5D076" stop-opacity="0"/>
    </radialGradient>

    <!-- Ground Contact Shadow -->
    <radialGradient id="${p}-floor" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#184478" stop-opacity="0.22"/>
      <stop offset="65%" stop-color="#184478" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#184478" stop-opacity="0"/>
    </radialGradient>

    <!-- Emissive Cyan Eye Bloom -->
    <filter id="${p}-eye-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3.6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <!-- Subtle Soft Body Shadow -->
    <filter id="${p}-drop" x="-28%" y="-24%" width="156%" height="156%">
      <feDropShadow dx="0" dy="9" stdDeviation="7.5" flood-color="#184478" flood-opacity="0.16"/>
    </filter>
  </defs>

  <!-- Layer 1: Ground Shadow -->
  <g data-layer="ground-shadow" transform="translate(200,328) scale(0.95,1)">
    <ellipse cx="0" cy="0" rx="60" ry="9.5" fill="url(#${p}-floor)"/>
  </g>

  <!-- Main Animated Rig -->
  <g data-layer="sprite-rig" transform="translate(200,198) rotate(0)" filter="url(#${p}-drop)">
    <!-- Layer 2 (Back Slot): Leaves when behind body -->
    <g data-slot="leaves-back">
      <g data-layer="leaf-left-turquoise" transform="translate(-56,26) rotate(-34) scale(0.92)">
        <path d="${BAYAN_LEAF_PATH}" fill="url(#${p}-leaf-l)" stroke="#2F9696" stroke-opacity="0.25" stroke-width="0.9"/>
      </g>
      <g data-layer="leaf-right-gold" transform="translate(56,26) rotate(34) scale(-0.92,0.92)">
        <path d="${BAYAN_LEAF_PATH}" fill="url(#${p}-leaf-r)" stroke="#A88844" stroke-opacity="0.28" stroke-width="0.9"/>
      </g>
    </g>

    <!-- Layer 3: Ceramic Teardrop Body -->
    <g data-layer="body-ceramic">
      <path d="${BODY_PATH}" fill="url(#${p}-ceramic)" stroke="url(#${p}-ceramic-rim)" stroke-width="1.6"/>
      <ellipse cx="-16" cy="-54" rx="18" ry="8" transform="rotate(-14 -16 -54)" fill="#FFFFFF" opacity="0.72"/>
    </g>

    <!-- Layer 4: Curved Dark-Navy Glass Visor (2.5D parallax) -->
    <g data-layer="visor-glass">
      <path d="${VISOR_PATH}" fill="url(#${p}-visor)" stroke="#08182E" stroke-width="1.4"/>
      <path d="${VISOR_PATH}" fill="url(#${p}-visor-bounce)" data-layer="visor-bounce" opacity="0.65"/>
      <path d="M -31,-36 C -14,-50 14,-50 31,-36 C 25,-26 12,-24 0,-24 C -12,-24 -25,-26 -31,-36 Z" fill="url(#${p}-visor-sheen)"/>
      <path d="M -26,-40 C -11,-48 11,-48 26,-40 C 12,-43 -12,-43 -26,-40 Z" fill="#FFFFFF" opacity="0.32"/>
    </g>

    <!-- Layer 5: Expressive Glowing Cyan Eyes + Live Voice Equalizer -->
    <g data-layer="visor-eyes" transform="translate(0,-18)" filter="url(#${p}-eye-glow)">
      <g data-layer="eyes-blink">
        <!-- Normal Eyes -->
        <g data-eyes="normal">
          <ellipse cx="-17.5" cy="0" rx="7.8" ry="9.5" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="0" rx="7.8" ry="9.5" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-3.2" r="2.2" fill="#E6FFFC" opacity="0.85"/>
          <circle cx="15.5" cy="-3.2" r="2.2" fill="#E6FFFC" opacity="0.85"/>
        </g>

        <!-- Wide / Attentive Eyes (Listening, Insight) -->
        <g data-eyes="wide" opacity="0">
          <ellipse cx="-17.5" cy="0" rx="9.2" ry="11.4" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="0" rx="9.2" ry="11.4" fill="#5EF2DF"/>
          <circle cx="-20" cy="-4" r="2.7" fill="#E6FFFC" opacity="0.9"/>
          <circle cx="15" cy="-4" r="2.7" fill="#E6FFFC" opacity="0.9"/>
        </g>

        <!-- Expressive Thinking Eyes (Curious raised brow + asymmetric ponder squint) -->
        <g data-eyes="thinking" opacity="0">
          <!-- Left eye: slightly squinted ponder -->
          <path d="M -25,-10 Q -17.5,-13 -10,-9" fill="none" stroke="#5EF2DF" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
          <ellipse cx="-17.5" cy="1" rx="7.8" ry="6.4" transform="rotate(-6 -17.5 1)" fill="#5EF2DF"/>
          <circle cx="-15.5" cy="-1.2" r="1.8" fill="#E6FFFC" opacity="0.85"/>
          <!-- Right eye: lifted curious eye with arched brow -->
          <path d="M 10,-13 Q 18,-19 26,-12" fill="none" stroke="#5EF2DF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
          <ellipse cx="17.5" cy="-1.5" rx="8.4" ry="9.8" fill="#5EF2DF"/>
          <circle cx="19.5" cy="-4.5" r="2.3" fill="#E6FFFC" opacity="0.9"/>
        </g>

        <!-- Speaking Eyes (Warm friendly engaged gaze, raised slightly to make room for voice wave) -->
        <g data-eyes="speaking" opacity="0">
          <path d="M -24.5,-2 C -24.5,-11.5 -10.5,-11.5 -10.5,-2 C -10.5,2.5 -13,4.2 -17.5,2.8 C -22,4.2 -24.5,2.5 -24.5,-2 Z" fill="#5EF2DF"/>
          <path d="M 10.5,-2 C 10.5,-11.5 24.5,-11.5 24.5,-2 C 24.5,2.5 22,4.2 17.5,2.8 C 13,4.2 10.5,2.5 10.5,-2 Z" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-5.2" r="2.1" fill="#E6FFFC" opacity="0.88"/>
          <circle cx="15.5" cy="-5.2" r="2.1" fill="#E6FFFC" opacity="0.88"/>
        </g>

        <!-- Happy Arched Eyes (Mastery, Welcome) -->
        <g data-eyes="happy" opacity="0">
          <path d="M -27,5 Q -17.5,-8.5 -8,5" fill="none" stroke="#5EF2DF" stroke-width="5" stroke-linecap="round"/>
          <path d="M 8,5 Q 17.5,-8.5 27,5" fill="none" stroke="#5EF2DF" stroke-width="5" stroke-linecap="round"/>
        </g>

        <!-- Sleep / Parked Eyes -->
        <g data-eyes="sleep" opacity="0">
          <path d="M -26,2 Q -17.5,11 -9,2" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M 9,2 Q 17.5,11 26,2" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round"/>
        </g>

        <!-- Empathetic Gentle Nudge Eyes -->
        <g data-eyes="nudge" opacity="0">
          <path d="M -25,-8 Q -17,-13 -10,-6" fill="none" stroke="#5EF2DF" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
          <ellipse cx="-17.5" cy="2" rx="7.6" ry="7.4" transform="rotate(-10 -17.5 2)" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="1" rx="8.2" ry="9" transform="rotate(6 17.5 1)" fill="#5EF2DF"/>
        </g>

        <!-- Loading 3-Dot Wave -->
        <g data-eyes="loading" opacity="0">
          <circle data-dot="0" cx="-21" cy="1" r="5" fill="#5EF2DF"/>
          <circle data-dot="1" cx="0" cy="1" r="5.6" fill="#5EF2DF"/>
          <circle data-dot="2" cx="21" cy="1" r="5" fill="#5EF2DF"/>
        </g>
      </g>

      <!-- Live 5-Bar Luminous Voice Waveform (visible in 11_speaking or when audioLevel > 0.04) -->
      <g data-layer="voice-wave" transform="translate(0,17)" opacity="0">
        <rect data-vbar="0" x="-16" y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="1" x="-9"  y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="2" x="-2"  y="-2" width="4" height="4" rx="2" fill="#E6FFFC"/>
        <rect data-vbar="3" x="5"   y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="4" x="12"  y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
      </g>
    </g>

    <!-- Layer 6 (Front Slot): Leaves move here when leaves_in_front is true / 'left' / 'right' -->
    <g data-slot="leaves-front"></g>

    <!-- Layer 7: Gold Insight Orb + Rising Thought Bubbles -->
    <g data-layer="spark-accent" transform="translate(0,-96) scale(0)" opacity="0">
      <!-- Rising trailing thought bubbles (shown in 04_thinking) -->
      <g data-spark-trail="thought" opacity="0">
        <circle data-bubble="0" cx="-18" cy="24" r="3.4" fill="#F5D076" opacity="0.72"/>
        <circle data-bubble="1" cx="-10" cy="12" r="4.8" fill="#F5D076" opacity="0.86"/>
      </g>
      <!-- Main luminous gold spark -->
      <circle r="19" fill="url(#${p}-spark-halo)"/>
      <circle r="6.5" fill="#F5D076"/>
      <circle cx="-1.9" cy="-1.9" r="2.3" fill="#FFFDF5" opacity="0.92"/>
    </g>
  </g>
</svg>`.trim();
}

/**
 * The Luminous Sprite — Zero-Dependency Interactive Companion Engine (v1.1.0)
 *
 * Designed Bayan-first (bayanclass.com ES modules) and SCORM 1.2 / WordPress safe
 * (Shadow DOM isolation, zero external network calls, zero WASM, zero dependencies).
 *
 * Physics & Motion features:
 *  - Continuous spring-damped state blending (smooth mid-flight interruptions)
 *  - True +60ms leaf follow-through lag ring buffer
 *  - 2.5D head-turn parallax (#visor-glass x0.42, #visor-eyes x1.0)
 *  - Per-leaf front/back z-ordering ('left' | 'right' | true | false)
 *  - Expressive 04_thinking chin-ponder gesture + cognitive gaze scan + rising thought trail
 *  - Expressive 11_speaking state + live 5-bar visor voice equalizer & conversational leaf choreography
 *  - 3.2–5.4s randomized organic blinking
 *  - Young (6–11) vs. Teen (12–18) physics presets
 *  - Full prefers-reduced-motion fallback (180ms opacity/pose settle, no float)
 */


const DEFAULT_CSS = `
:host{display:inline-block;position:relative;width:var(--compa-size,180px);height:var(--compa-size,180px);user-select:none;-webkit-tap-highlight-color:transparent;font-family:'Readex Pro','Almarai','Cairo',system-ui,-apple-system,sans-serif;contain:layout style}
.ls-root{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.ls-svg{width:100%;height:100%;overflow:visible;display:block}
[data-eyes]{transition:opacity 160ms cubic-bezier(0.22,1,0.36,1)}
[data-layer="voice-wave"]{transition:opacity 150ms cubic-bezier(0.22,1,0.36,1)}
.ls-bubble{position:absolute;bottom:calc(100% - 14px);inset-inline-start:50%;transform:translateX(-50%) translateY(6px) scale(0.96);min-width:160px;max-width:260px;padding:10px 14px;border-radius:16px;font-size:13.5px;line-height:1.5;font-weight:600;opacity:0;pointer-events:none;box-shadow:0 10px 28px rgba(13,39,71,0.14);transition:opacity 200ms cubic-bezier(0.22,1,0.36,1),transform 240ms cubic-bezier(0.22,1,0.36,1);z-index:4;text-align:start;background:var(--compa-bubble-bg,#F4E1B2);color:var(--compa-bubble-text,#184478);border:1px solid var(--compa-bubble-border,#DEC27E)}
:host([dir="rtl"]) .ls-bubble,.ls-root[dir="rtl"] .ls-bubble{transform:translateX(50%) translateY(6px) scale(0.96)}
.ls-bubble.is-visible{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0) scale(1)}
:host([dir="rtl"]) .ls-bubble.is-visible,.ls-root[dir="rtl"] .ls-bubble.is-visible{transform:translateX(50%) translateY(0) scale(1)}
.ls-bubble[data-tone="dx"]{background:#F4ECF6;color:#184478;border-color:#B68AC2}
.ls-bubble[data-tone="ok"]{background:#E6F6F2;color:#0D4B3B;border-color:#67BFA9}
.ls-bubble[data-tone="warn"]{background:#FDF3DB;color:#5C3D06;border-color:#E2B857}
:host([theme="dark"]) .ls-bubble{background:#1B304D;color:#E8F0FA;border-color:#2E4B73;box-shadow:0 12px 30px rgba(0,0,0,0.42)}
:host([theme="dark"]) .ls-bubble[data-tone="dx"]{background:#2C1E33;color:#F0E6F5;border-color:#7E568B}
:host([theme="dark"]) .ls-bubble[data-tone="ok"]{background:#10332C;color:#D6F5EC;border-color:#2A7E6B}
:host([theme="dark"]) .ls-bubble[data-tone="warn"]{background:#332711;color:#FBE9BD;border-color:#8A6A28}
@media (prefers-reduced-motion:reduce){.ls-bubble,[data-eyes],[data-layer="voice-wave"]{transition:opacity 180ms linear}}
`.trim();

function makeSpring(initial) {
  return { x: initial, v: 0, target: initial };
}

function stepSpring(s, stiffness, damping, dt) {
  const force = -stiffness * (s.x - s.target) - damping * s.v;
  s.v += force * dt;
  s.x += s.v * dt;
  return s.x;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

class LuminousSpriteController {
  constructor(root, options = {}) {
    this.root = root;
    this.ageTier = options.ageTier === 'teen' ? 'teen' : 'young';
    this.reducedMotion =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.state = resolveState(options.state || '02_idle');
    this.audioLevel = 0;
    this.gazeOffset = { x: 0, y: 0 };
    this._leafSlotMode = null;
    this._raf = null;
    this._lastTs = 0;
    this._startTs = 0;
    this._blinkTimer = null;
    this._blinkActive = false;
    this._bubbleTimer = null;

    // Delayed target queue for authentic +60ms leaf follow-through lag
    this._leafQueue = [];

    const st = this.state;
    this.springs = {
      bodyTx: makeSpring(st.body_tx),
      bodyTy: makeSpring(st.body_ty),
      bodyRot: makeSpring(st.body_rot),
      shadowScale: makeSpring(st.shadow_scale),
      eyeDx: makeSpring(st.eye_dx),
      eyeDy: makeSpring(st.eye_dy),
      lTx: makeSpring(st.l_leaf[0]),
      lTy: makeSpring(st.l_leaf[1]),
      lRot: makeSpring(st.l_leaf[2]),
      lScale: makeSpring(st.l_leaf[3]),
      rTx: makeSpring(st.r_leaf[0]),
      rTy: makeSpring(st.r_leaf[1]),
      rRot: makeSpring(st.r_leaf[2]),
      rScale: makeSpring(st.r_leaf[3]),
      sparkX: makeSpring(st.spark ? st.spark[0] : 0),
      sparkY: makeSpring(st.spark ? st.spark[1] : -96),
      sparkScale: makeSpring(st.spark ? 1 : 0),
    };

    this._queryLayers();
    this._applyEyeMode(st.eyes);
    this._applySparkMode(st.spark_mode || 'none');
    this._syncLeafSlot(st.leaves_in_front);
    this._renderFrame(0, 0.016);
    this.start();
  }

  _queryLayers() {
    const q = sel => this.root.querySelector(sel);
    this.els = {
      rootWrap: q('.ls-root'),
      bubble: q('.ls-bubble'),
      shadow: q('[data-layer="ground-shadow"]'),
      rig: q('[data-layer="sprite-rig"]'),
      leavesBack: q('[data-slot="leaves-back"]'),
      leavesFront: q('[data-slot="leaves-front"]'),
      leafL: q('[data-layer="leaf-left-turquoise"]'),
      leafR: q('[data-layer="leaf-right-gold"]'),
      visorGlass: q('[data-layer="visor-glass"]'),
      visorBounce: q('[data-layer="visor-bounce"]'),
      visorEyes: q('[data-layer="visor-eyes"]'),
      eyesBlink: q('[data-layer="eyes-blink"]'),
      voiceWave: q('[data-layer="voice-wave"]'),
      voiceBars: Array.from(this.root.querySelectorAll('[data-vbar]')),
      spark: q('[data-layer="spark-accent"]'),
      sparkThoughtTrail: q('[data-spark-trail="thought"]'),
      thoughtBubbles: Array.from(this.root.querySelectorAll('[data-bubble]')),
      eyeGroups: Array.from(this.root.querySelectorAll('[data-eyes]')),
      loadingDots: Array.from(this.root.querySelectorAll('[data-dot]')),
    };
  }

  get tuning() {
    return MOTION_PHYSICS.ageTuning[this.ageTier] || MOTION_PHYSICS.ageTuning.young;
  }

  setState(name, opts = {}) {
    const next = resolveState(name);
    const prevId = this.state.id;
    this.state = next;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.springs.bodyTx.target = next.body_tx;
    this.springs.bodyTy.target = next.body_ty;
    this.springs.bodyRot.target = next.body_rot;
    this.springs.shadowScale.target = next.shadow_scale;
    this.springs.eyeDx.target = next.eye_dx;
    this.springs.eyeDy.target = next.eye_dy;

    if (next.spark) {
      this.springs.sparkX.target = next.spark[0];
      this.springs.sparkY.target = next.spark[1];
      this.springs.sparkScale.target = 1;
    } else {
      this.springs.sparkScale.target = 0;
    }

    // Queue leaf target with +60ms follow-through lag (or immediate in reducedMotion)
    const lag = this.reducedMotion ? 0 : MOTION_PHYSICS.leafFollowThroughLagMs;
    this._leafQueue.push({
      applyAt: now + lag,
      l: next.l_leaf,
      r: next.r_leaf,
      slotMode: next.leaves_in_front,
    });

    // Mastery bounce impulse for Young learners (6–11)
    if (next.id === '05_mastery' && prevId !== '05_mastery' && this.tuning.masteryBounce && !this.reducedMotion) {
      this.springs.bodyTy.v -= 220;
    }

    // Welcome wave impulse
    if (next.id === '10_welcome' && !this.reducedMotion) {
      this.springs.rRot.v += 160;
    }

    // Thinking chin-lift micro-impulse
    if (next.id === '04_thinking' && prevId !== '04_thinking' && !this.reducedMotion) {
      this.springs.bodyRot.v -= 45;
    }

    this._applyEyeMode(next.eyes);
    this._applySparkMode(next.spark_mode || 'none');

    if (this.reducedMotion || opts.immediate) {
      this._snapToTargets();
    }

    return next.id;
  }

  setAgeTier(tier) {
    this.ageTier = tier === 'teen' ? 'teen' : 'young';
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this._snapToTargets();
    }
  }

  lookAt(nx, ny) {
    this.gazeOffset.x = clamp(Number(nx) || 0, -1, 1) * 9;
    this.gazeOffset.y = clamp(Number(ny) || 0, -1, 1) * 6;
  }

  resetGaze() {
    this.gazeOffset.x = 0;
    this.gazeOffset.y = 0;
  }

  /**
   * Live AUDIO_ENV modulation: level in [0, 1].
   * Visibly drives the 5-bar luminous voice waveform, visor glow, and conversational leaf motion.
   */
  setAudioLevel(level) {
    this.audioLevel = clamp(Number(level) || 0, 0, 1);
  }

  say(text, { tone = 'neutral', durationMs = 0, dir } = {}) {
    const b = this.els.bubble;
    if (!b) return;
    if (this._bubbleTimer) {
      clearTimeout(this._bubbleTimer);
      this._bubbleTimer = null;
    }
    if (!text) {
      this.hideBubble();
      return;
    }
    b.textContent = text;
    b.dataset.tone = tone;
    if (dir && this.els.rootWrap) {
      this.els.rootWrap.setAttribute('dir', dir);
    }
    b.classList.add('is-visible');

    if (durationMs > 0) {
      this._bubbleTimer = setTimeout(() => this.hideBubble(), durationMs);
    }
  }

  hideBubble() {
    if (this.els.bubble) {
      this.els.bubble.classList.remove('is-visible');
    }
  }

  blink() {
    if (this.reducedMotion) return;
    const eyes = this.state.eyes;
    if (eyes === 'sleep' || eyes === 'happy' || eyes === 'loading') return;
    this._blinkActive = true;
    setTimeout(() => {
      this._blinkActive = false;
    }, 135);
  }

  start() {
    if (this._raf != null || typeof requestAnimationFrame === 'undefined') return;
    this._scheduleBlink();
    const tick = ts => {
      if (!this._startTs) this._startTs = ts;
      const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
      this._lastTs = ts;
      this._renderFrame(ts, dt);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  destroy() {
    if (this._raf != null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._raf);
      this._raf = null;
    }
    if (this._blinkTimer) clearTimeout(this._blinkTimer);
    if (this._bubbleTimer) clearTimeout(this._bubbleTimer);
  }

  _scheduleBlink() {
    if (this._blinkTimer) clearTimeout(this._blinkTimer);
    const [minMs, maxMs] = MOTION_PHYSICS.blinkIntervalMs;
    const wait = minMs + Math.random() * (maxMs - minMs);
    this._blinkTimer = setTimeout(() => {
      this.blink();
      this._scheduleBlink();
    }, wait);
  }

  _applyEyeMode(mode) {
    for (const g of this.els.eyeGroups) {
      g.style.opacity = g.dataset.eyes === mode ? '1' : '0';
    }
  }

  _applySparkMode(mode) {
    if (this.els.sparkThoughtTrail) {
      this.els.sparkThoughtTrail.setAttribute('opacity', mode === 'thought' ? '1' : '0');
    }
  }

  /**
   * Per-leaf front/back slot placement:
   *  - false: both leaves behind body
   *  - true: both leaves in front of body (01_parked, 03_directing)
   *  - 'right': gold right leaf in front (04_thinking chin-ponder), turquoise left leaf behind
   *  - 'left': turquoise left leaf in front, gold right leaf behind
   */
  _syncLeafSlot(mode) {
    const normalized = mode === 'left' || mode === 'right' ? mode : Boolean(mode);
    if (normalized === this._leafSlotMode) return;
    this._leafSlotMode = normalized;
    const { leavesBack, leavesFront, leafL, leafR } = this.els;
    if (!leavesBack || !leavesFront || !leafL || !leafR) return;

    if (normalized === true) {
      leavesFront.appendChild(leafL);
      leavesFront.appendChild(leafR);
    } else if (normalized === 'right') {
      leavesBack.appendChild(leafL);
      leavesFront.appendChild(leafR);
    } else if (normalized === 'left') {
      leavesFront.appendChild(leafL);
      leavesBack.appendChild(leafR);
    } else {
      leavesBack.appendChild(leafL);
      leavesBack.appendChild(leafR);
    }
  }

  _snapToTargets() {
    const st = this.state;
    this._leafQueue.length = 0;
    this.springs.lTx.target = st.l_leaf[0];
    this.springs.lTy.target = st.l_leaf[1];
    this.springs.lRot.target = st.l_leaf[2];
    this.springs.lScale.target = st.l_leaf[3];
    this.springs.rTx.target = st.r_leaf[0];
    this.springs.rTy.target = st.r_leaf[1];
    this.springs.rRot.target = st.r_leaf[2];
    this.springs.rScale.target = st.r_leaf[3];
    this._syncLeafSlot(st.leaves_in_front);
    for (const key of Object.keys(this.springs)) {
      this.springs[key].x = this.springs[key].target;
      this.springs[key].v = 0;
    }
    this._renderFrame(typeof performance !== 'undefined' ? performance.now() : 0, 0.016);
  }

  _flushLeafQueue(now) {
    while (this._leafQueue.length && now >= this._leafQueue[0].applyAt) {
      const item = this._leafQueue.shift();
      this.springs.lTx.target = item.l[0];
      this.springs.lTy.target = item.l[1];
      this.springs.lRot.target = item.l[2];
      this.springs.lScale.target = item.l[3];
      this.springs.rTx.target = item.r[0];
      this.springs.rTy.target = item.r[1];
      this.springs.rRot.target = item.r[2];
      this.springs.rScale.target = item.r[3];
      this._syncLeafSlot(item.slotMode);
    }
  }

  _renderFrame(ts, dt) {
    const now = ts || (typeof performance !== 'undefined' ? performance.now() : 0);
    this._flushLeafQueue(now);

    const t = (now - (this._startTs || now)) / 1000;
    const { springStiffness, springDamping, idleFloatPx } = this.tuning;
    const sp = this.springs;

    if (!this.reducedMotion) {
      stepSpring(sp.bodyTx, springStiffness, springDamping, dt);
      stepSpring(sp.bodyTy, springStiffness, springDamping, dt);
      stepSpring(sp.bodyRot, springStiffness, springDamping, dt);
      stepSpring(sp.shadowScale, springStiffness, springDamping, dt);
      stepSpring(sp.eyeDx, 220, 24, dt);
      stepSpring(sp.eyeDy, 220, 24, dt);

      const leafStiff = springStiffness * 0.85;
      const leafDamp = springDamping * 0.92;
      stepSpring(sp.lTx, leafStiff, leafDamp, dt);
      stepSpring(sp.lTy, leafStiff, leafDamp, dt);
      stepSpring(sp.lRot, leafStiff, leafDamp, dt);
      stepSpring(sp.lScale, leafStiff, leafDamp, dt);
      stepSpring(sp.rTx, leafStiff, leafDamp, dt);
      stepSpring(sp.rTy, leafStiff, leafDamp, dt);
      stepSpring(sp.rRot, leafStiff, leafDamp, dt);
      stepSpring(sp.rScale, leafStiff, leafDamp, dt);

      stepSpring(sp.sparkX, 200, 20, dt);
      stepSpring(sp.sparkY, 200, 20, dt);
      stepSpring(sp.sparkScale, 210, 18, dt);
    }

    const isParked = this.state.id === '01_parked';
    const isThinking = this.state.id === '04_thinking';
    const isSpeakingState = this.state.id === '11_speaking';
    const isWelcome = this.state.id === '10_welcome';

    // Effective speech envelope: real AUDIO_ENV if > 0.04, or natural syllable cadence in 11_speaking
    let voiceEnv = this.audioLevel;
    if (isSpeakingState && voiceEnv < 0.05) {
      if (this.reducedMotion) {
        voiceEnv = 0.55;
      } else {
        // Natural conversational syllable cadence with brief phrase breaths
        const phraseGate = Math.sin(t * 1.45) > -0.68 ? 1 : 0.16;
        const raw = 0.42 + 0.34 * Math.sin(t * 9.8) + 0.22 * Math.sin(t * 17.3 + 0.8);
        voiceEnv = clamp(raw * phraseGate, 0.12, 1);
      }
    }
    const isSpeakingActive = isSpeakingState || this.audioLevel > 0.04;

    // Ambient float + state-specific expressive motion
    const floatAmp = this.reducedMotion ? 0 : isParked ? idleFloatPx * 0.25 : idleFloatPx;
    const floatY = Math.sin(t * 2.15) * floatAmp;
    const leafWave = this.reducedMotion ? 0 : Math.sin(t * 2.15 - 0.35);

    // 04_thinking: contemplative head rock, chin-leaf tapping, cognitive eye scan
    const thinkRock = !this.reducedMotion && isThinking ? Math.sin(t * 1.45) * 3.2 : 0;
    const thinkChinTapRot = !this.reducedMotion && isThinking ? Math.sin(t * 3.2) * 6.5 : 0;
    const thinkChinTapY = !this.reducedMotion && isThinking ? Math.sin(t * 3.2) * 2.4 : 0;
    const thinkScanX = !this.reducedMotion && isThinking ? Math.sin(t * 1.15) * 4.5 : 0;
    const thinkScanY = !this.reducedMotion && isThinking ? Math.cos(t * 0.85) * 1.8 : 0;

    // 11_speaking / AUDIO_ENV: expressive conversational head nod & asymmetric presenter leaf gestures
    const speakNodRot = !this.reducedMotion && isSpeakingActive ? Math.sin(t * 4.4) * 3.2 * voiceEnv : 0;
    const speakLiftY = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 4.2 : 0;
    const speakLeftRot = !this.reducedMotion && isSpeakingActive ? -(Math.sin(t * 5.2 - 0.5) * 11 + 5) * voiceEnv : 0;
    const speakRightRot = !this.reducedMotion && isSpeakingActive ? (Math.sin(t * 5.2) * 14 + 7) * voiceEnv : 0;
    const speakLeafLift = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 5.5 : 0;

    // 10_welcome wave
    const welcomeWave = !this.reducedMotion && isWelcome ? Math.sin(t * 7.5) * 9 : 0;

    // Apply Rig transform
    if (this.els.rig) {
      const tx = sp.bodyTx.x.toFixed(2);
      const ty = (sp.bodyTy.x + floatY + speakLiftY).toFixed(2);
      const rot = (sp.bodyRot.x + this.gazeOffset.x * 0.28 + thinkRock + speakNodRot).toFixed(2);
      this.els.rig.setAttribute('transform', `translate(${tx},${ty}) rotate(${rot})`);
    }

    // Apply Ground Shadow counter-scale
    if (this.els.shadow) {
      const sScale = Math.max(0.55, sp.shadowScale.x - (floatY + speakLiftY) * 0.008).toFixed(3);
      this.els.shadow.setAttribute('transform', `translate(200,328) scale(${sScale},1)`);
    }

    // Apply Left Turquoise Leaf
    if (this.els.leafL) {
      const lRot = (sp.lRot.x + leafWave * 3.2 + speakLeftRot).toFixed(2);
      const lTy = (sp.lTy.x + leafWave * 1.4 + speakLeafLift * 0.7).toFixed(2);
      const lSc = sp.lScale.x.toFixed(3);
      this.els.leafL.setAttribute(
        'transform',
        `translate(${sp.lTx.x.toFixed(2)},${lTy}) rotate(${lRot}) scale(${lSc})`
      );
    }

    // Apply Right Gold Leaf (chin-tap in thinking, expressive arc in speaking, wave in welcome)
    if (this.els.leafR) {
      const rRot = (sp.rRot.x - leafWave * 3.2 + thinkChinTapRot + speakRightRot + welcomeWave).toFixed(2);
      const rTy = (sp.rTy.x + leafWave * 1.4 + thinkChinTapY + speakLeafLift).toFixed(2);
      const rSc = sp.rScale.x.toFixed(3);
      this.els.leafR.setAttribute(
        'transform',
        `translate(${sp.rTx.x.toFixed(2)},${rTy}) rotate(${rRot}) scale(${-rSc},${rSc})`
      );
    }

    // 2.5D Head-Turn Parallax
    const gx = sp.eyeDx.x + this.gazeOffset.x + thinkScanX;
    const gy = sp.eyeDy.x + this.gazeOffset.y + thinkScanY;
    if (this.els.visorGlass) {
      this.els.visorGlass.setAttribute(
        'transform',
        `translate(${(gx * 0.42).toFixed(2)},${(gy * 0.35).toFixed(2)})`
      );
    }
    if (this.els.visorEyes) {
      const eyeScale = (1 + voiceEnv * 0.05).toFixed(3);
      this.els.visorEyes.setAttribute(
        'transform',
        `translate(${gx.toFixed(2)},${(-18 + gy).toFixed(2)}) scale(${eyeScale})`
      );
    }
    if (this.els.visorBounce) {
      this.els.visorBounce.setAttribute('opacity', (0.55 + voiceEnv * 0.42).toFixed(2));
    }

    // Organic blink squash
    if (this.els.eyesBlink) {
      this.els.eyesBlink.setAttribute('transform', this._blinkActive ? 'scale(1,0.12)' : 'scale(1,1)');
    }

    // Live 5-Bar Visor Voice Waveform
    if (this.els.voiceWave) {
      this.els.voiceWave.style.opacity = isSpeakingActive ? '1' : '0';
      if (isSpeakingActive && this.els.voiceBars.length) {
        const weights = [0.55, 0.85, 1.0, 0.85, 0.55];
        const phases = [0, 1.1, 2.2, 0.7, 1.8];
        this.els.voiceBars.forEach((bar, i) => {
          const osc = this.reducedMotion ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(t * 11.5 + phases[i]));
          const h = clamp(3.5 + voiceEnv * 12.5 * weights[i] * osc, 3.2, 16);
          bar.setAttribute('height', h.toFixed(2));
          bar.setAttribute('y', (-h / 2).toFixed(2));
        });
      }
    }

    // Loading 3-dot wave
    if (this.state.eyes === 'loading' && this.els.loadingDots.length) {
      this.els.loadingDots.forEach((dot, idx) => {
        const wave = this.reducedMotion ? 0.85 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2 - idx * 0.9));
        dot.setAttribute('opacity', wave.toFixed(2));
      });
    }

    // Spark accent & rising thought bubbles
    if (this.els.spark) {
      const pulse = this.reducedMotion ? 1 : 1 + Math.sin(t * 4.5) * 0.1;
      const floatSpark = !this.reducedMotion && isThinking ? Math.sin(t * 2.4) * 3.5 : 0;
      const sc = Math.max(0, sp.sparkScale.x * pulse);
      this.els.spark.setAttribute('opacity', Math.min(1, sp.sparkScale.x).toFixed(2));
      this.els.spark.setAttribute(
        'transform',
        `translate(${sp.sparkX.x.toFixed(2)},${(sp.sparkY.x + floatSpark).toFixed(2)}) scale(${sc.toFixed(3)})`
      );
      if (isThinking && this.els.thoughtBubbles.length && !this.reducedMotion) {
        this.els.thoughtBubbles.forEach((b, idx) => {
          const op = 0.45 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3.6 - idx * 1.1));
          b.setAttribute('opacity', op.toFixed(2));
        });
      }
    }
  }
}

class LuminousSpriteElement extends (typeof HTMLElement !== 'undefined' ? HTMLElement : class {}) {
  static get observedAttributes() {
    return ['state', 'age-tier', 'theme', 'dir', 'size', 'reduced-motion'];
  }

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `<style>${DEFAULT_CSS}</style>
<div class="ls-root">
  <div class="ls-bubble" role="status" aria-live="polite"></div>
  ${buildSpriteSvg()}
</div>`;
    this._controller = null;
  }

  connectedCallback() {
    if (!this._controller) {
      this._controller = new LuminousSpriteController(this._shadow, {
        state: this.getAttribute('state') || '02_idle',
        ageTier: this.getAttribute('age-tier') || 'young',
        reducedMotion: this.hasAttribute('reduced-motion')
          ? this.getAttribute('reduced-motion') !== 'false'
          : undefined,
      });
    } else {
      this._controller.start();
    }
    this._syncSize();
    this._syncTheme();
  }

  disconnectedCallback() {
    if (this._controller) this._controller.destroy();
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (name === 'size') {
      this._syncSize();
      return;
    }
    if (!this._controller) return;
    if (name === 'state') this._controller.setState(newVal);
    if (name === 'age-tier') this._controller.setAgeTier(newVal);
    if (name === 'reduced-motion') this._controller.setReducedMotion(newVal !== 'false' && newVal !== null);
  }

  _syncSize() {
    const s = this.getAttribute('size');
    if (s) this.style.setProperty('--compa-size', /^\d+$/.test(s) ? `${s}px` : s);
  }

  _syncTheme() {
    if (!this.hasAttribute('theme') && typeof document !== 'undefined') {
      const docTheme = document.documentElement?.dataset?.theme;
      if (docTheme) this.setAttribute('theme', docTheme);
    }
  }

  setState(name, opts) {
    this.setAttribute('state', resolveState(name).id);
    return this._controller?.setState(name, opts);
  }

  setAgeTier(tier) {
    this.setAttribute('age-tier', tier === 'teen' ? 'teen' : 'young');
    this._controller?.setAgeTier(tier);
  }

  setReducedMotion(flag) {
    if (flag) this.setAttribute('reduced-motion', 'true');
    else this.removeAttribute('reduced-motion');
    this._controller?.setReducedMotion(flag);
  }

  lookAt(nx, ny) {
    this._controller?.lookAt(nx, ny);
  }

  resetGaze() {
    this._controller?.resetGaze();
  }

  setAudioLevel(level) {
    this._controller?.setAudioLevel(level);
  }

  say(text, opts) {
    this._controller?.say(text, opts);
  }

  hideBubble() {
    this._controller?.hideBubble();
  }

  blink() {
    this._controller?.blink();
  }
}

function registerLuminousSprite(tagName = 'luminous-sprite') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, LuminousSpriteElement);
  }
}

function bindBayanEvents(spriteEl) {
  if (typeof window === 'undefined' || !spriteEl) return () => {};

  const applyPayload = payload => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.state) spriteEl.setState(payload.state);
    if (typeof payload.audioLevel === 'number') spriteEl.setAudioLevel(payload.audioLevel);
    if (typeof payload.text === 'string') {
      spriteEl.say(payload.text, {
        tone: payload.tone || 'neutral',
        durationMs: payload.durationMs || 0,
        dir: payload.dir,
      });
    } else if (payload.hideBubble) {
      spriteEl.hideBubble();
    }
  };

  const onCustom = e => applyPayload(e.detail);
  const onMessage = e => {
    if (e.data && e.data.bayanCompa) applyPayload(e.data.bayanCompa);
  };

  window.addEventListener('bayan:companion', onCustom);
  window.addEventListener('message', onMessage);

  let themeObserver = null;
  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    themeObserver = new MutationObserver(() => {
      const t = document.documentElement.dataset.theme || 'light';
      spriteEl.setAttribute('theme', t);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  return () => {
    window.removeEventListener('bayan:companion', onCustom);
    window.removeEventListener('message', onMessage);
    themeObserver?.disconnect();
  };
}

registerLuminousSprite();

global.Compa = { COLORS, MOTION_PHYSICS, STATES, STATE_LIST, STATE_ALIASES, resolveState, BAYAN_LEAF_PATH, BODY_PATH, VISOR_PATH, buildSpriteSvg, DEFAULT_CSS, LuminousSpriteController, LuminousSpriteElement, registerLuminousSprite, bindBayanEvents };
})(typeof window !== "undefined" ? window : globalThis);
