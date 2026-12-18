/* @bayan-edu/compa v1.7.0 — The Luminous Sprite (Zero-Dependency Companion) */
(function(global){
"use strict";
/**
 * The Luminous Sprite — Canonical Rig Specification & State Table (v1.3.0)
 * 19 states:
 *   01–11 Core companion states
 *   12–16 Encouragement gestures (flying thumbs_up, floating likes, Bayan gold star, chest-clap applause, high_five)
 *   17–19 Educational negative feedback states (try_again, misconception / dx_codes, oops / slip)
 * + 4 Motion Styles (playful, calm, energetic, minimal).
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
  star_hi: '#F6DF98',
  star_light: '#DEB867',
  star_mid: '#BB924E',
  heart: '#FF6B8A',
  heart_glow: '#FFB3C1',
  dx_plum: '#B68AC2',
  dx_deep: '#6E457A',
  warn_amber: '#E2B857',
  ceramic_light: '#FFFFFF',
  ceramic_mid: '#F2F4F7',
  ceramic_shade: '#DCE2EA',
  muted: '#64748B',
});

const MOTION_STYLES = Object.freeze({
  playful: {
    id: 'playful',
    label: 'Playful (6–11)',
    idleFloatPx: 6.5,
    springStiffness: 170,
    springDamping: 14.5,
    springOvershoot: 1.1,
    gestureAmp: 1.15,
    masteryBounce: true,
  },
  calm: {
    id: 'calm',
    label: 'Calm (12–18)',
    idleFloatPx: 3,
    springStiffness: 190,
    springDamping: 26,
    springOvershoot: 1.0,
    gestureAmp: 0.78,
    masteryBounce: false,
  },
  energetic: {
    id: 'energetic',
    label: 'Energetic (Quiz)',
    idleFloatPx: 8,
    springStiffness: 235,
    springDamping: 14,
    springOvershoot: 1.16,
    gestureAmp: 1.35,
    masteryBounce: true,
  },
  minimal: {
    id: 'minimal',
    label: 'Minimal (Focus)',
    idleFloatPx: 1.2,
    springStiffness: 210,
    springDamping: 32,
    springOvershoot: 1.0,
    gestureAmp: 0.45,
    masteryBounce: false,
  },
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
      springDamping: 15,
      springOvershoot: 1.08,
      gestureAmp: 1.1,
      masteryBounce: true,
    },
    teen: {
      id: 'teensAndOlder_12_18',
      idleFloatPx: 3,
      springStiffness: 190,
      springDamping: 26,
      springOvershoot: 1.0,
      gestureAmp: 0.8,
      masteryBounce: false,
    },
  },
  reducedMotionFallback: {
    transition: 'opacity',
    durationMs: 180,
    disableIdleFloat: true,
  },
});

const STATES = Object.freeze({
  '01_parked': {
    id: '01_parked',
    alias: 'parked',
    category: 'core',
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
    prop: null,
    shadow_scale: 1.08,
    leaves_in_front: true,
  },
  '02_idle': {
    id: '02_idle',
    alias: 'idle',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.95,
    leaves_in_front: false,
  },
  '03_directing': {
    id: '03_directing',
    alias: 'directing',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.94,
    leaves_in_front: true,
  },
  '04_thinking': {
    id: '04_thinking',
    alias: 'thinking',
    category: 'core',
    label: '04 / THINKING',
    labelAr: '04 / تفكير',
    body_tx: 196,
    body_ty: 190,
    body_rot: -12,
    l_leaf: [-54, 48, -148, 0.86],
    r_leaf: [36, 74, -42, 0.94],
    eyes: 'thinking',
    eye_dx: 7,
    eye_dy: -6,
    spark: [54, -68],
    spark_mode: 'thought',
    prop: null,
    shadow_scale: 0.9,
    leaves_in_front: 'right',
  },
  '05_mastery': {
    id: '05_mastery',
    alias: 'mastery',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.78,
    leaves_in_front: false,
  },
  '06_gentle_nudge': {
    id: '06_gentle_nudge',
    alias: 'nudge',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.98,
    leaves_in_front: false,
  },
  '07_listening': {
    id: '07_listening',
    alias: 'listening',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.92,
    leaves_in_front: false,
  },
  '08_insight': {
    id: '08_insight',
    alias: 'insight',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.82,
    leaves_in_front: false,
  },
  '09_loading': {
    id: '09_loading',
    alias: 'loading',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.94,
    leaves_in_front: false,
  },
  '10_welcome': {
    id: '10_welcome',
    alias: 'welcome',
    category: 'core',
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
    prop: null,
    shadow_scale: 0.88,
    leaves_in_front: false,
  },
  '11_speaking': {
    id: '11_speaking',
    alias: 'speaking',
    category: 'core',
    label: '11 / SPEAKING',
    labelAr: '11 / يتحدث',
    body_tx: 200,
    body_ty: 190,
    body_rot: 2,
    l_leaf: [-56, 16, -28, 0.96],
    r_leaf: [58, 12, 32, 0.98],
    eyes: 'speaking',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: null,
    shadow_scale: 0.9,
    leaves_in_front: false,
  },

  /* ── Encouragement Gestures (12–16) ── */
  '12_thumbs_up': {
    id: '12_thumbs_up',
    alias: 'thumbs_up',
    category: 'encouragement',
    label: '12 / THUMBS UP',
    labelAr: '12 / ممتاز',
    body_tx: 196,
    body_ty: 186,
    body_rot: -5,
    l_leaf: [-54, 30, -44, 0.92],
    r_leaf: [56, 2, 22, 1.02],
    eyes: 'wink',
    eye_dx: 3,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: 'thumbs_up',
    shadow_scale: 0.86,
    leaves_in_front: 'right',
  },
  '13_giving_like': {
    id: '13_giving_like',
    alias: 'like',
    category: 'encouragement',
    label: '13 / GIVING LIKE',
    labelAr: '13 / إعجاب',
    body_tx: 200,
    body_ty: 188,
    body_rot: 4,
    l_leaf: [-42, 42, -14, 0.95],
    r_leaf: [42, 42, 14, 0.95],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: 'like',
    shadow_scale: 0.88,
    leaves_in_front: true,
  },
  '14_giving_star': {
    id: '14_giving_star',
    alias: 'star',
    category: 'encouragement',
    label: '14 / GIVING STAR',
    labelAr: '14 / نجمة ذهبية',
    body_tx: 200,
    body_ty: 176,
    body_rot: 0,
    l_leaf: [-60, 10, -20, 1.04],
    r_leaf: [60, 10, 20, 1.04],
    eyes: 'starry',
    eye_dx: 0,
    eye_dy: -3,
    spark: null,
    spark_mode: 'none',
    prop: 'star',
    shadow_scale: 0.8,
    leaves_in_front: false,
  },
  '15_applause': {
    id: '15_applause',
    alias: 'applause',
    category: 'encouragement',
    label: '15 / APPLAUSE',
    labelAr: '15 / تصفيق',
    body_tx: 200,
    body_ty: 184,
    body_rot: 0,
    // Foreshortened tilted leaves in front of lower chest (y=+24..+39, completely below visor y=+18)
    l_leaf: [-54, 90, 48, 0.72],
    r_leaf: [54, 90, -48, 0.72],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: 'applause',
    shadow_scale: 0.86,
    leaves_in_front: true,
  },
  '16_high_five': {
    id: '16_high_five',
    alias: 'high_five',
    category: 'encouragement',
    label: '16 / HIGH FIVE',
    labelAr: '16 / تحيّة نجاح',
    body_tx: 194,
    body_ty: 174,
    body_rot: 9,
    l_leaf: [-56, 26, -54, 0.92],
    r_leaf: [60, -14, 10, 1.08],
    eyes: 'wink',
    eye_dx: 5,
    eye_dy: -3,
    spark: null,
    spark_mode: 'none',
    prop: 'high_five',
    shadow_scale: 0.8,
    leaves_in_front: 'right',
  },

  /* ── Educational Negative Feedback States (17–19) ── */
  '17_try_again': {
    id: '17_try_again',
    alias: 'try_again',
    category: 'feedback',
    label: '17 / TRY AGAIN',
    labelAr: '17 / حاول مجدداً',
    body_tx: 200,
    body_ty: 204,
    body_rot: -5,
    // Leaves lowered softly in supportive posture (no harsh gesture)
    l_leaf: [-52, 54, -124, 0.88],
    r_leaf: [52, 54, 124, 0.88],
    eyes: 'retry',
    eye_dx: 0,
    eye_dy: 2,
    spark: null,
    spark_mode: 'none',
    prop: 'try_again',
    shadow_scale: 1.0,
    leaves_in_front: false,
  },
  '18_misconception': {
    id: '18_misconception',
    alias: 'misconception',
    category: 'feedback',
    label: '18 / DX PAUSE',
    labelAr: '18 / وقفة تشخيصية',
    body_tx: 196,
    body_ty: 196,
    body_rot: -9,
    // Turquoise left leaf comes forward to spotlight the missed step; right leaf holds steady
    l_leaf: [-44, 46, -24, 0.96],
    r_leaf: [56, 44, 118, 0.88],
    eyes: 'curious',
    eye_dx: -5,
    eye_dy: -1,
    spark: null,
    spark_mode: 'none',
    prop: 'misconception',
    shadow_scale: 0.94,
    leaves_in_front: 'left',
  },
  '19_oops': {
    id: '19_oops',
    alias: 'oops',
    category: 'feedback',
    label: '19 / OOPS SLIP',
    labelAr: '19 / عفواً! زلّة صغيرة',
    body_tx: 200,
    body_ty: 210,
    body_rot: 6,
    // Cute protective cheek-shrug with both leaves tucked up near visor
    l_leaf: [-42, 46, -12, 0.9],
    r_leaf: [42, 46, 12, 0.9],
    eyes: 'oops',
    eye_dx: 0,
    eye_dy: 2,
    spark: null,
    spark_mode: 'none',
    prop: 'oops',
    shadow_scale: 1.04,
    leaves_in_front: true,
  },

  /* ── Enhanced Acrobatics & Expressive Movements (20–22) ── */
  '20_spinning': {
    id: '20_spinning',
    alias: 'spin',
    category: 'movement',
    label: '20 / SPIN TWIRL',
    labelAr: '20 / دوران مرح',
    body_tx: 200,
    body_ty: 184,
    body_rot: 0,
    l_leaf: [-58, 18, -32, 0.96],
    r_leaf: [58, 18, 32, 0.96],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: null,
    shadow_scale: 0.84,
    leaves_in_front: false,
  },
  '21_head_shake_no': {
    id: '21_head_shake_no',
    alias: 'no',
    category: 'movement',
    label: '21 / HEAD SHAKE NO',
    labelAr: '21 / هزّ الرأس (لا)',
    body_tx: 200,
    body_ty: 200,
    body_rot: 0,
    l_leaf: [-52, 46, -112, 0.88],
    r_leaf: [52, 46, 112, 0.88],
    eyes: 'nudge',
    eye_dx: 0,
    eye_dy: 1,
    spark: null,
    spark_mode: 'none',
    prop: null,
    shadow_scale: 0.96,
    leaves_in_front: false,
  },
  '22_cartwheel': {
    id: '22_cartwheel',
    alias: 'cartwheel',
    category: 'movement',
    label: '22 / CARTWHEEL',
    labelAr: '22 / شقلبة جانبية',
    body_tx: 200,
    body_ty: 192,
    body_rot: 0,
    // Leaves extended wide like cartwheeling arms
    l_leaf: [-58, 4, -56, 1.0],
    r_leaf: [58, 4, 56, 1.0],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: null,
    shadow_scale: 0.82,
    leaves_in_front: false,
  },
  '23_flying': {
    id: '23_flying',
    alias: 'flying',
    category: 'movement',
    label: '23 / FLYING',
    labelAr: '23 / طيران',
    body_tx: 200,
    body_ty: 174,
    body_rot: 18,
    // Swept-back soaring wings
    l_leaf: [-52, 24, -68, 0.96],
    r_leaf: [52, 24, 68, 0.96],
    eyes: 'wide',
    eye_dx: 7,
    eye_dy: -2,
    spark: null,
    spark_mode: 'none',
    prop: 'flying',
    shadow_scale: 0.68,
    leaves_in_front: false,
  },
  '24_vertical_spin': {
    id: '24_vertical_spin',
    alias: 'vertical_spin',
    category: 'movement',
    label: '24 / VERTICAL SPIN',
    labelAr: '24 / دوران عمودي',
    body_tx: 200,
    body_ty: 178,
    body_rot: 0,
    l_leaf: [-56, 18, -28, 0.94],
    r_leaf: [56, 18, 28, 0.94],
    eyes: 'happy',
    eye_dx: 0,
    eye_dy: 0,
    spark: null,
    spark_mode: 'none',
    prop: null,
    shadow_scale: 0.8,
    leaves_in_front: false,
  },
});

const STATE_LIST = Object.freeze(Object.values(STATES));

const ENCOURAGEMENT_STATES = Object.freeze(
  STATE_LIST.filter(s => s.category === 'encouragement').map(s => s.id)
);

const FEEDBACK_STATES = Object.freeze(
  STATE_LIST.filter(s => s.category === 'feedback').map(s => s.id)
);

const MOVEMENT_STATES = Object.freeze(
  STATE_LIST.filter(s => s.category === 'movement').map(s => s.id)
);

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
  thumbs_up: '12_thumbs_up',
  thumbsup: '12_thumbs_up',
  like: '13_giving_like',
  heart: '13_giving_like',
  giving_like: '13_giving_like',
  star: '14_giving_star',
  award_star: '14_giving_star',
  giving_star: '14_giving_star',
  applause: '15_applause',
  clap: '15_applause',
  trophy: '15_applause',
  celebrate: '15_applause',
  high_five: '16_high_five',
  highfive: '16_high_five',
  cheer: '16_high_five',
  try_again: '17_try_again',
  wrong: '17_try_again',
  incorrect: '17_try_again',
  retry: '17_try_again',
  misconception: '18_misconception',
  dx: '18_misconception',
  dx_pause: '18_misconception',
  dx_hint: '18_misconception',
  oops: '19_oops',
  slip: '19_oops',
  spin: '20_spinning',
  twirl: '20_spinning',
  spinning: '20_spinning',
  no: '21_head_shake_no',
  shake_no: '21_head_shake_no',
  head_shake: '21_head_shake_no',
  cartwheel: '22_cartwheel',
  flip: '22_cartwheel',
  fly: '23_flying',
  flying: '23_flying',
  soar: '23_flying',
  vertical_spin: '24_vertical_spin',
  vspin: '24_vertical_spin',
  somersault: '24_vertical_spin',
});

function resolveState(name) {
  if (!name) return STATES['02_idle'];
  const key = String(name).trim().toLowerCase();
  if (STATES[key]) return STATES[key];
  if (STATE_ALIASES[key]) return STATES[STATE_ALIASES[key]];
  return STATES['02_idle'];
}

function resolveMotionStyle(name) {
  const key = String(name || '').trim().toLowerCase();
  if (MOTION_STYLES[key]) return MOTION_STYLES[key];
  if (key === 'teen') return MOTION_STYLES.calm;
  return MOTION_STYLES.playful;
}

const TRAVEL_STYLES = Object.freeze({
  auto: { id: 'auto', label: 'Auto (Smart)' },
  glide: { id: 'glide', label: 'Glide (Arc)', durationMs: 520, maxBankDeg: 15, arcRatio: 0.16 },
  dart: { id: 'dart', label: 'Dart (Zip)', durationMs: 360, maxBankDeg: 22, arcRatio: 0.08 },
  float: { id: 'float', label: 'Float (Drift)', durationMs: 760, maxBankDeg: 6, arcRatio: 0.12 },
  blink: { id: 'blink', label: 'Blink (Teleport)', durationMs: 280, maxBankDeg: 0, arcRatio: 0 },
});

function resolveTravelStyle(style, { distance = 0, viewportDiag = 1200, arriveState = '', reducedMotion = false } = {}) {
  const key = String(style || 'auto').trim().toLowerCase();
  if (reducedMotion) return TRAVEL_STYLES.blink;
  if (key !== 'auto' && TRAVEL_STYLES[key]) return TRAVEL_STYLES[key];
  if (viewportDiag > 0 && distance > viewportDiag * 0.65) return TRAVEL_STYLES.blink;
  const st = resolveState(arriveState).id;
  if (st === '01_parked') return TRAVEL_STYLES.float;
  if (st === '03_directing' || st === '08_insight' || st === '18_misconception') return TRAVEL_STYLES.dart;
  return TRAVEL_STYLES.glide;
}

/**
 * The Luminous Sprite — Upgraded 3D-Shaded 8-Layer Inline SVG Rig (v1.3.0)
 *
 * Includes:
 *  - 13 expressive eye modes (normal, wide, thinking, speaking, happy, wink, starry, sleep, nudge, loading, retry, curious, oops)
 *  - Live 5-bar glowing cyan visor voice waveform
 *  - Flying 3x thumbs-up stream, floating hearts, Bayan gold star, chest-clap impact spark + confetti, high-five burst
 *  - 3 educational negative-feedback holographic props (retry arrow, Bayan plum dx lens, lighthearted oops slip spark)
 */

const BAYAN_LEAF_PATH =
  'M -37.4,-100.0 L -39.0,-87.9 L -39.0,-75.3 L -39.0,-62.6 L -36.3,-50.0 ' +
  'L -31.9,-37.9 L -24.7,-25.3 L -14.8,-12.6 L -0.5,0.0 L 0.5,0.0 L 0.5,-12.6 ' +
  'L -1.1,-25.3 L -3.8,-37.9 L -7.1,-50.0 L -12.1,-62.6 L -18.1,-75.3 ' +
  'L -25.8,-87.9 L -35.2,-100.0 Z';

const BODY_PATH =
  'M 0,-74 C 46,-74 62,-32 54,18 C 46,66 20,96 0,96 C -20,96 -46,66 -54,18 C -62,-32 -46,-74 0,-74 Z';

const VISOR_PATH =
  'M 0,-54 C 33,-54 44,-34 42,-8 C 40,12 24,18 0,18 C -24,18 -40,12 -42,-8 C -44,-34 -33,-54 0,-54 Z';

const THUMB_ICON =
  '<rect x="-12" y="-1" width="5.2" height="11.5" rx="2.1" fill="#5EF2DF"/>' +
  '<path d="M -5,-0.5 L -1,-8.5 C -0.2,-10 2,-9.8 2.4,-8.1 L 1.7,-2.5 L 7,-2.5 C 8.7,-2.5 9.8,-1 9.4,0.6 L 7.6,8.4 C 7.2,9.9 5.9,11 4.3,11 L -5,11 Z" fill="#F6DF98"/>';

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

    <linearGradient id="${p}-visor-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.36"/>
      <stop offset="60%" stop-color="#93C5FD" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>

    <radialGradient id="${p}-visor-bounce" cx="50%" cy="55%" r="55%">
      <stop offset="0%" stop-color="#5EF2DF" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#5EF2DF" stop-opacity="0"/>
    </radialGradient>

    <!-- Dimensional BAYAN Turquoise & Gold Leaves -->
    <linearGradient id="${p}-leaf-l" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#62D4D4"/>
      <stop offset="52%" stop-color="#40B4B4"/>
      <stop offset="100%" stop-color="#2B8A8A"/>
    </linearGradient>

    <linearGradient id="${p}-leaf-r" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ECD08C"/>
      <stop offset="52%" stop-color="#D4B46C"/>
      <stop offset="100%" stop-color="#A88844"/>
    </linearGradient>

    <!-- Radiant Arcade Gold Star Gradient -->
    <linearGradient id="${p}-star-gold" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#FFF5A8"/>
      <stop offset="38%" stop-color="#FFD000"/>
      <stop offset="78%" stop-color="#FF9E00"/>
      <stop offset="100%" stop-color="#E06D00"/>
    </linearGradient>

    <!-- Vibrant Ruby-Rose Game Heart Gradient -->
    <linearGradient id="${p}-heart" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#FF5C8D"/>
      <stop offset="48%" stop-color="#FF1E56"/>
      <stop offset="100%" stop-color="#C80036"/>
    </linearGradient>

    <!-- Bayan Diagnostic Plum Halo (dx_codes color-blind-safe family) -->
    <radialGradient id="${p}-dx-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#E8D2F0" stop-opacity="0.88"/>
      <stop offset="55%" stop-color="#B68AC2" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#B68AC2" stop-opacity="0"/>
    </radialGradient>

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

    <!-- Soft Prop Glow -->
    <filter id="${p}-prop-glow" x="-45%" y="-45%" width="190%" height="190%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#184478" flood-opacity="0.18"/>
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
    <!-- Layer 2 (Back Slot) -->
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

    <!-- Layer 4: Curved Dark-Navy Glass Visor -->
    <g data-layer="visor-glass">
      <path d="${VISOR_PATH}" fill="url(#${p}-visor)" stroke="#08182E" stroke-width="1.4"/>
      <path d="${VISOR_PATH}" fill="url(#${p}-visor-bounce)" data-layer="visor-bounce" opacity="0.65"/>
      <path d="M -31,-36 C -14,-50 14,-50 31,-36 C 25,-26 12,-24 0,-24 C -12,-24 -25,-26 -31,-36 Z" fill="url(#${p}-visor-sheen)"/>
      <path d="M -26,-40 C -11,-48 11,-48 26,-40 C 12,-43 -12,-43 -26,-40 Z" fill="#FFFFFF" opacity="0.32"/>
    </g>

    <!-- Layer 5: Expressive Glowing Cyan Eyes + Live Voice Waveform -->
    <g data-layer="visor-eyes" transform="translate(0,-18)" filter="url(#${p}-eye-glow)">
      <g data-layer="eyes-blink">
        <!-- Normal -->
        <g data-eyes="normal">
          <ellipse cx="-17.5" cy="0" rx="7.8" ry="9.5" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="0" rx="7.8" ry="9.5" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-3.2" r="2.2" fill="#E6FFFC" opacity="0.85"/>
          <circle cx="15.5" cy="-3.2" r="2.2" fill="#E6FFFC" opacity="0.85"/>
        </g>

        <!-- Wide -->
        <g data-eyes="wide" opacity="0">
          <ellipse cx="-17.5" cy="0" rx="9.2" ry="11.4" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="0" rx="9.2" ry="11.4" fill="#5EF2DF"/>
          <circle cx="-20" cy="-4" r="2.7" fill="#E6FFFC" opacity="0.9"/>
          <circle cx="15" cy="-4" r="2.7" fill="#E6FFFC" opacity="0.9"/>
        </g>

        <!-- Thinking -->
        <g data-eyes="thinking" opacity="0">
          <path d="M -25,-10 Q -17.5,-13 -10,-9" fill="none" stroke="#5EF2DF" stroke-width="2.8" stroke-linecap="round" opacity="0.8"/>
          <ellipse cx="-17.5" cy="1" rx="7.8" ry="6.4" transform="rotate(-6 -17.5 1)" fill="#5EF2DF"/>
          <circle cx="-15.5" cy="-1.2" r="1.8" fill="#E6FFFC" opacity="0.85"/>
          <path d="M 10,-13 Q 18,-19 26,-12" fill="none" stroke="#5EF2DF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
          <ellipse cx="17.5" cy="-1.5" rx="8.4" ry="9.8" fill="#5EF2DF"/>
          <circle cx="19.5" cy="-4.5" r="2.3" fill="#E6FFFC" opacity="0.9"/>
        </g>

        <!-- Speaking -->
        <g data-eyes="speaking" opacity="0">
          <path d="M -24.5,-2 C -24.5,-11.5 -10.5,-11.5 -10.5,-2 C -10.5,2.5 -13,4.2 -17.5,2.8 C -22,4.2 -24.5,2.5 -24.5,-2 Z" fill="#5EF2DF"/>
          <path d="M 10.5,-2 C 10.5,-11.5 24.5,-11.5 24.5,-2 C 24.5,2.5 22,4.2 17.5,2.8 C 13,4.2 10.5,2.5 10.5,-2 Z" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-5.2" r="2.1" fill="#E6FFFC" opacity="0.88"/>
          <circle cx="15.5" cy="-5.2" r="2.1" fill="#E6FFFC" opacity="0.88"/>
        </g>

        <!-- Happy -->
        <g data-eyes="happy" opacity="0">
          <path d="M -27,5 Q -17.5,-8.5 -8,5" fill="none" stroke="#5EF2DF" stroke-width="5" stroke-linecap="round"/>
          <path d="M 8,5 Q 17.5,-8.5 27,5" fill="none" stroke="#5EF2DF" stroke-width="5" stroke-linecap="round"/>
        </g>

        <!-- Playful Wink -->
        <g data-eyes="wink" opacity="0">
          <ellipse cx="-17.5" cy="0" rx="8.4" ry="10.2" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-3.6" r="2.5" fill="#E6FFFC" opacity="0.92"/>
          <path d="M 8,3 Q 17.5,-8 27,3" fill="none" stroke="#5EF2DF" stroke-width="5" stroke-linecap="round"/>
        </g>

        <!-- Radiant Excited Eyes (for Giving Star — sleek golden-cyan glow, no 4-point stars) -->
        <g data-eyes="starry" opacity="0">
          <ellipse cx="-17.5" cy="-1" rx="9.4" ry="11.2" fill="#F6DF98"/>
          <ellipse cx="17.5" cy="-1" rx="9.4" ry="11.2" fill="#F6DF98"/>
          <circle cx="-20.5" cy="-5.2" r="3.1" fill="#FFFFFF" opacity="0.95"/>
          <circle cx="14.5" cy="-5.2" r="3.1" fill="#FFFFFF" opacity="0.95"/>
          <circle cx="-14.2" cy="3.4" r="1.6" fill="#5EF2DF" opacity="0.9"/>
          <circle cx="20.8" cy="3.4" r="1.6" fill="#5EF2DF" opacity="0.9"/>
        </g>

        <!-- Sleep / Parked -->
        <g data-eyes="sleep" opacity="0">
          <path d="M -26,2 Q -17.5,11 -9,2" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M 9,2 Q 17.5,11 26,2" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round"/>
        </g>

        <!-- Gentle Nudge -->
        <g data-eyes="nudge" opacity="0">
          <path d="M -25,-8 Q -17,-13 -10,-6" fill="none" stroke="#5EF2DF" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
          <ellipse cx="-17.5" cy="2" rx="7.6" ry="7.4" transform="rotate(-10 -17.5 2)" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="1" rx="8.2" ry="9" transform="rotate(6 17.5 1)" fill="#5EF2DF"/>
        </g>

        <!-- 17: Sympathetic Retry Eyes (upturned empathetic inner brows, warm amber-cyan) -->
        <g data-eyes="retry" opacity="0">
          <path d="M -26,-7 Q -17,-10 -9,-13" fill="none" stroke="#F5D076" stroke-width="3.2" stroke-linecap="round" opacity="0.9"/>
          <path d="M 9,-13 Q 17,-10 26,-7" fill="none" stroke="#F5D076" stroke-width="3.2" stroke-linecap="round" opacity="0.9"/>
          <ellipse cx="-17.5" cy="2" rx="7.8" ry="8.2" fill="#5EF2DF"/>
          <ellipse cx="17.5" cy="2" rx="7.8" ry="8.2" fill="#5EF2DF"/>
          <circle cx="-19" cy="-0.8" r="2" fill="#E6FFFC" opacity="0.85"/>
          <circle cx="16" cy="-0.8" r="2" fill="#E6FFFC" opacity="0.85"/>
        </g>

        <!-- 18: Diagnostic Curious Eyes (analytical raised left brow + focused right eye) -->
        <g data-eyes="curious" opacity="0">
          <path d="M -26,-12 Q -17.5,-18 -9,-11" fill="none" stroke="#E0C3EB" stroke-width="3.2" stroke-linecap="round" opacity="0.95"/>
          <ellipse cx="-17.5" cy="-1" rx="8.6" ry="10.2" fill="#5EF2DF"/>
          <circle cx="-19.5" cy="-4.2" r="2.4" fill="#E6FFFC" opacity="0.9"/>
          <path d="M 10,-9 Q 18,-10 26,-8" fill="none" stroke="#E0C3EB" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
          <ellipse cx="17.5" cy="1.5" rx="7.6" ry="6.8" fill="#5EF2DF"/>
          <circle cx="15.5" cy="-0.5" r="1.8" fill="#E6FFFC" opacity="0.85"/>
        </g>

        <!-- 19: Lighthearted Oops Eyes (cute empathetic > < squint) -->
        <g data-eyes="oops" opacity="0">
          <path d="M -25,-6 L -12,1 L -25,8" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M 25,-6 L 12,1 L 25,8" fill="none" stroke="#5EF2DF" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Loading 3-Dot Wave -->
        <g data-eyes="loading" opacity="0">
          <circle data-dot="0" cx="-21" cy="1" r="5" fill="#5EF2DF"/>
          <circle data-dot="1" cx="0" cy="1" r="5.6" fill="#5EF2DF"/>
          <circle data-dot="2" cx="21" cy="1" r="5" fill="#5EF2DF"/>
        </g>
      </g>

      <!-- Live 5-Bar Luminous Voice Waveform -->
      <g data-layer="voice-wave" transform="translate(0,17)" opacity="0">
        <rect data-vbar="0" x="-16" y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="1" x="-9"  y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="2" x="-2"  y="-2" width="4" height="4" rx="2" fill="#E6FFFC"/>
        <rect data-vbar="3" x="5"   y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
        <rect data-vbar="4" x="12"  y="-2" width="4" height="4" rx="2" fill="#5EF2DF"/>
      </g>
    </g>

    <!-- Layer 6 (Front Slot) -->
    <g data-slot="leaves-front"></g>

    <!-- Layer 7: Gold Insight Orb + Rising Thought Bubbles -->
    <g data-layer="spark-accent" transform="translate(0,-96) scale(0)" opacity="0">
      <g data-spark-trail="thought" opacity="0">
        <circle data-bubble="0" cx="-18" cy="24" r="3.4" fill="#F5D076" opacity="0.72"/>
        <circle data-bubble="1" cx="-10" cy="12" r="4.8" fill="#F5D076" opacity="0.86"/>
      </g>
      <circle r="19" fill="url(#${p}-spark-halo)"/>
      <circle r="6.5" fill="#F5D076"/>
      <circle cx="-1.9" cy="-1.9" r="2.3" fill="#FFFDF5" opacity="0.92"/>
    </g>

    <!-- Layer 8: Holographic Encouragement & Educational Feedback Props (12–19) -->
    <g data-layer="encourage-props" filter="url(#${p}-prop-glow)">
      <!-- 12: Vibrant Flying Thumbs-Up Stream (high-contrast electric gold & cyan arcade medallions) -->
      <g data-prop="thumbs_up" opacity="0">
        <g data-thumb="0" transform="translate(72,-66) scale(1.22)">
          <circle r="21" fill="url(#${p}-star-gold)" stroke="#FFFFFF" stroke-width="2.6"/>
          <circle r="17" fill="#0E3B6E" opacity="0.92"/>
          <g transform="scale(1.02)">${THUMB_ICON}</g>
        </g>
        <g data-thumb="1" transform="translate(20,-96) scale(0.98)">
          <circle r="21" fill="#00E5C3" stroke="#FFFFFF" stroke-width="2.5"/>
          <circle r="17" fill="#0E3B6E" opacity="0.92"/>
          <g transform="scale(1.02)">${THUMB_ICON}</g>
        </g>
        <g data-thumb="2" transform="translate(-48,-76) scale(0.86)">
          <circle r="21" fill="url(#${p}-star-gold)" stroke="#FFFFFF" stroke-width="2.4"/>
          <circle r="17" fill="#0E3B6E" opacity="0.92"/>
          <g transform="scale(1.02)">${THUMB_ICON}</g>
        </g>
      </g>

      <!-- 13: Vibrant Glossy Game Hearts (bold ruby-pink & electric coral with crisp white rims) -->
      <g data-prop="like" opacity="0">
        <g data-heart="0" transform="translate(0,-96) scale(1.38)">
          <path d="M 0,11 C -15,0 -19,-11 -11,-16 C -5,-19 0,-14 0,-9 C 0,-14 5,-19 11,-16 C 19,-11 15,0 0,11 Z" fill="url(#${p}-heart)" stroke="#FFFFFF" stroke-width="2.1" stroke-linejoin="round"/>
          <ellipse cx="-6.5" cy="-10.5" rx="3.2" ry="2.0" transform="rotate(-25 -6.5 -10.5)" fill="#FFFFFF" opacity="0.88"/>
        </g>
        <g data-heart="1" transform="translate(-44,-76) scale(0.95)">
          <path d="M 0,11 C -15,0 -19,-11 -11,-16 C -5,-19 0,-14 0,-9 C 0,-14 5,-19 11,-16 C 19,-11 15,0 0,11 Z" fill="url(#${p}-heart)" stroke="#FFFFFF" stroke-width="2.0" stroke-linejoin="round"/>
          <ellipse cx="-6.5" cy="-10.5" rx="2.8" ry="1.8" transform="rotate(-25 -6.5 -10.5)" fill="#FFFFFF" opacity="0.85"/>
        </g>
        <g data-heart="2" transform="translate(44,-80) scale(0.84)">
          <path d="M 0,11 C -15,0 -19,-11 -11,-16 C -5,-19 0,-14 0,-9 C 0,-14 5,-19 11,-16 C 19,-11 15,0 0,11 Z" fill="#FF4D79" stroke="#FFFFFF" stroke-width="2.0" stroke-linejoin="round"/>
          <ellipse cx="-6.5" cy="-10.5" rx="2.6" ry="1.6" transform="rotate(-25 -6.5 -10.5)" fill="#FFFFFF" opacity="0.85"/>
        </g>
      </g>

      <!-- 14: Giving Golden Star (enlarged 1.28x) -->
      <g data-prop="star" transform="translate(0,-114) scale(0)" opacity="0">
        <circle r="44" fill="url(#${p}-spark-halo)" opacity="0.78"/>
        <g data-star-body>
          <g transform="scale(1.28)">
            <path d="M 0,-26 L 7.4,-8.6 L 26,-6.8 L 11.8,5.4 L 16.1,23.8 L 0,13.8 L -16.1,23.8 L -11.8,5.4 L -26,-6.8 L -7.4,-8.6 Z"
                  fill="url(#${p}-star-gold)" stroke="#FFF4CC" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M 0,-21 L 4.5,-7 L 0,-2 L -4.5,-7 Z" fill="#FFFFFF" opacity="0.55"/>
          </g>
        </g>
        <circle data-star-twinkle="0" cx="-44" cy="-16" r="4.2" fill="#5EF2DF"/>
        <circle data-star-twinkle="1" cx="45" cy="-14" r="4.6" fill="#F6DF98"/>
        <circle data-star-twinkle="2" cx="-32" cy="25" r="3.3" fill="#F6DF98"/>
        <circle data-star-twinkle="3" cx="34" cy="23" r="3.5" fill="#5EF2DF"/>
      </g>

      <!-- 15: Applause — Clean Sonic Clap Ripple where tilted leaf tips meet + subtle festive dots -->
      <g data-prop="applause" opacity="0">
        <g data-clap-ripple transform="translate(0,36) scale(0.9)" opacity="0">
          <circle r="22" fill="url(#${p}-spark-halo)" opacity="0.55"/>
        </g>
        <circle data-confetti="0" cx="-52" cy="-78" r="4.4" fill="#5EF2DF"/>
        <circle data-confetti="1" cx="52" cy="-82" r="4.8" fill="#F6DF98"/>
        <rect data-confetti="2" x="-26" y="-98" width="6" height="10" rx="3" fill="#F5D076"/>
        <circle data-confetti="3" cx="26" cy="-94" r="4.2" fill="#40B4B4"/>
        <rect data-confetti="4" x="-3" y="-104" width="6" height="6" rx="3" fill="#FF6B8A"/>
      </g>

      <!-- 16: High-Five Radial Burst Ring -->
      <g data-prop="high_five" transform="translate(88,-82)" opacity="0">
        <circle data-burst-ring r="24" fill="none" stroke="#5EF2DF" stroke-width="3.2" stroke-dasharray="10 7"/>
        <g data-burst-rays stroke="#F6DF98" stroke-width="3.2" stroke-linecap="round">
          <line x1="0" y1="-34" x2="0" y2="-22"/>
          <line x1="28" y1="-18" x2="18" y2="-11"/>
          <line x1="32" y1="8" x2="21" y2="5"/>
          <line x1="-26" y1="-20" x2="-17" y2="-13"/>
        </g>
        <circle r="7.5" fill="#F6DF98"/><circle cx="-2" cy="-2" r="2.6" fill="#FFFFFF" opacity="0.9"/>
      </g>

      <!-- 17: Try Again — Warm Amber Circular Retry Arrow (growth-mindset feedback) -->
      <g data-prop="try_again" transform="translate(82,-54) scale(0)" opacity="0">
        <circle r="24" fill="#112E54" stroke="#E2B857" stroke-width="2.2" opacity="0.94"/>
        <g data-retry-arrow>
          <path d="M 9,-7 A 11.5,11.5 0 1,0 11,4" fill="none" stroke="#F6DF98" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M 9,-13 L 11,-5 L 3,-6 Z" fill="#5EF2DF"/>
        </g>
      </g>

      <!-- 18: Diagnostic Misconception Pause — Bayan Plum Magnifying Lens (dx_codes) -->
      <g data-prop="misconception" transform="translate(-82,-56) scale(0)" opacity="0">
        <circle r="30" fill="url(#${p}-dx-halo)"/>
        <circle r="22" fill="#2C1E33" stroke="#B68AC2" stroke-width="2.4" opacity="0.95"/>
        <g data-dx-lens>
          <circle cx="-2" cy="-3" r="8.5" fill="none" stroke="#E8D2F0" stroke-width="2.8"/>
          <line x1="4.5" y1="3.5" x2="11" y2="10" stroke="#F5D076" stroke-width="3.4" stroke-linecap="round"/>
          <text x="-2" y="1" text-anchor="middle" fill="#5EF2DF" font-size="11" font-weight="800" font-family="system-ui,sans-serif">?</text>
        </g>
      </g>

      <!-- 19: Oops / Small Slip — Playful Luminous Drop & Gentle Exclamation -->
      <g data-prop="oops" transform="translate(72,-58) scale(0)" opacity="0">
        <g data-oops-drop>
          <path d="M 0,-18 C 7,-7 10,-1 10,5 A 10,10 0 1,1 -10,5 C -10,-1 -7,-7 0,-18 Z"
                fill="#5EF2DF" stroke="#E6FFFC" stroke-width="1.4" opacity="0.9"/>
          <ellipse cx="-3" cy="2" rx="2.2" ry="4.5" transform="rotate(-14 -3 2)" fill="#FFFFFF" opacity="0.75"/>
        </g>
        <g transform="translate(-142,-6)">
          <line x1="0" y1="-10" x2="0" y2="2" stroke="#F5D076" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="0" cy="8.5" r="2.2" fill="#F5D076"/>
        </g>
      </g>

      <!-- 23: Flying Aerodynamic Slipstream Streaks -->
      <g data-prop="flying" opacity="0">
        <line data-wind="0" x1="-112" y1="-44" x2="-74" y2="-34" stroke="#5EF2DF" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
        <line data-wind="1" x1="-124" y1="6"   x2="-80" y2="16"  stroke="#D4B46C" stroke-width="2.6" stroke-linecap="round" opacity="0.58"/>
        <line data-wind="2" x1="-106" y1="54"  x2="-72" y2="62"  stroke="#5EF2DF" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>
      </g>
    </g>
  </g>
</svg>`.trim();
}

/**
 * The Luminous Sprite — Zero-Dependency Interactive Companion Engine (v1.3.0)
 *
 * Bayan-first (bayanclass.com ES modules) and SCORM 1.2 / WordPress safe
 * (Shadow DOM isolation, zero external network calls, zero WASM, zero dependencies).
 *
 * Features:
 *  - 19 canonical states:
 *      01–11 Core companion states (including chin-ponder 04_thinking & live equalizer 11_speaking)
 *      12–16 Encouragement gestures (flying thumbs_up, floating likes, Bayan gold star, chest-clap applause, high_five)
 *      17–19 Educational negative feedback (17_try_again, 18_misconception / dx_codes, 19_oops)
 *  - 4 Motion Styles: 'playful' | 'calm' | 'energetic' | 'minimal'
 *  - encourage() and feedback() one-shot helpers + Bayan LMS / SCORM event adapter
 */


const DEFAULT_CSS = `
:host{display:inline-block;position:relative;width:var(--compa-size,180px);height:var(--compa-size,180px);user-select:none;-webkit-tap-highlight-color:transparent;font-family:'Readex Pro','Almarai','Cairo',system-ui,-apple-system,sans-serif;contain:layout style}
.ls-root{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.ls-svg{width:100%;height:100%;overflow:visible;display:block}
[data-eyes],[data-layer="voice-wave"]{transition:opacity 160ms cubic-bezier(0.22,1,0.36,1)}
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
    const initStyle = options.motionStyle || (options.ageTier === 'teen' ? 'calm' : 'playful');
    this.motionStyle = resolveMotionStyle(initStyle).id;
    this.ageTier = this.motionStyle === 'calm' || this.motionStyle === 'minimal' ? 'teen' : 'young';

    this.reducedMotion =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.state = resolveState(options.state || '02_idle');
    this.audioLevel = 0;
    this.gazeOffset = { x: 0, y: 0 };
    this._travelMotion = { active: false, bankDeg: 0, sweepDeg: 0, gazeX: 0, gazeY: 0 };
    this._yawDeg = 0;
    this._targetYawDeg = 0;
    this._leafSlotMode = null;
    this._raf = null;
    this._lastTs = 0;
    this._startTs = 0;
    this._stateEnteredAt = 0;
    this._blinkTimer = null;
    this._blinkActive = false;
    this._bubbleTimer = null;
    this._returnTimer = null;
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
      propScale: makeSpring(st.prop ? 1 : 0),
    };

    this._queryLayers();
    this._applyEyeMode(st.eyes);
    this._applySparkMode(st.spark_mode || 'none');
    this._applyPropMode(st.prop || null);
    this._syncLeafSlot(st.leaves_in_front);
    this._renderFrame(0, 0.016);
    this.start();
  }

  _queryLayers() {
    const q = sel => this.root.querySelector(sel);
    const qa = sel => Array.from(this.root.querySelectorAll(sel));
    this.els = {
      rootWrap: q('.ls-root'),
      bubble: q('.ls-bubble'),
      shadow: q('[data-layer="ground-shadow"]'),
      rig: q('[data-layer="sprite-rig"]'),
      leavesBack: q('[data-slot="leaves-back"]'),
      leavesFront: q('[data-slot="leaves-front"]'),
      leafL: q('[data-layer="leaf-left-turquoise"]'),
      leafR: q('[data-layer="leaf-right-gold"]'),
      bodyCeramic: q('[data-layer="body-ceramic"]'),
      visorGlass: q('[data-layer="visor-glass"]'),
      visorBounce: q('[data-layer="visor-bounce"]'),
      visorEyes: q('[data-layer="visor-eyes"]'),
      eyesBlink: q('[data-layer="eyes-blink"]'),
      voiceWave: q('[data-layer="voice-wave"]'),
      voiceBars: qa('[data-vbar]'),
      spark: q('[data-layer="spark-accent"]'),
      sparkThoughtTrail: q('[data-spark-trail="thought"]'),
      thoughtBubbles: qa('[data-bubble]'),
      eyeGroups: qa('[data-eyes]'),
      loadingDots: qa('[data-dot]'),
      props: {
        thumbs_up: q('[data-prop="thumbs_up"]'),
        like: q('[data-prop="like"]'),
        star: q('[data-prop="star"]'),
        applause: q('[data-prop="applause"]'),
        high_five: q('[data-prop="high_five"]'),
        try_again: q('[data-prop="try_again"]'),
        misconception: q('[data-prop="misconception"]'),
        oops: q('[data-prop="oops"]'),
        flying: q('[data-prop="flying"]'),
      },
      thumbs: qa('[data-thumb]'),
      hearts: qa('[data-heart]'),
      starBody: q('[data-star-body]'),
      starTwinkles: qa('[data-star-twinkle]'),
      clapRipple: q('[data-clap-ripple]'),
      confetti: qa('[data-confetti]'),
      burstRing: q('[data-burst-ring]'),
      retryArrow: q('[data-retry-arrow]'),
      dxLens: q('[data-dx-lens]'),
      oopsDrop: q('[data-oops-drop]'),
      windLines: qa('[data-wind]'),
    };
  }

  get tuning() {
    return MOTION_STYLES[this.motionStyle] || MOTION_STYLES.playful;
  }

  setState(name, opts = {}) {
    const next = resolveState(name);
    const prevId = this.state.id;
    this.state = next;

    if (this._returnTimer && !opts._keepReturnTimer) {
      clearTimeout(this._returnTimer);
      this._returnTimer = null;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._stateEnteredAt = now;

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

    if (next.prop) {
      this.springs.propScale.x = 0.05;
      this.springs.propScale.v = this.reducedMotion ? 0 : 8 * this.tuning.gestureAmp;
      this.springs.propScale.target = 1;
    } else {
      this.springs.propScale.target = 0;
    }

    const lag = this.reducedMotion ? 0 : MOTION_PHYSICS.leafFollowThroughLagMs;
    this._leafQueue.push({
      applyAt: now + lag,
      l: next.l_leaf,
      r: next.r_leaf,
      slotMode: next.leaves_in_front,
    });

    const amp = this.tuning.gestureAmp;
    if (!this.reducedMotion) {
      if ((next.id === '05_mastery' || next.id === '14_giving_star' || next.id === '16_high_five') && prevId !== next.id && this.tuning.masteryBounce) {
        this.springs.bodyTy.v -= 220 * amp;
      }
      if (next.id === '10_welcome') this.springs.rRot.v += 160 * amp;
      if (next.id === '04_thinking' && prevId !== '04_thinking') this.springs.bodyRot.v -= 45 * amp;
      if (next.id === '12_thumbs_up') this.springs.rRot.v += 110 * amp;
      if (next.id === '19_oops') this.springs.bodyTy.v += 140 * amp;
    }

    this._applyEyeMode(next.eyes);
    this._applySparkMode(next.spark_mode || 'none');
    this._applyPropMode(next.prop || null);

    if (this.reducedMotion || opts.immediate) {
      this._snapToTargets();
    }

    return next.id;
  }

  setMotionStyle(style) {
    const resolved = resolveMotionStyle(style);
    this.motionStyle = resolved.id;
    this.ageTier = resolved.id === 'calm' || resolved.id === 'minimal' ? 'teen' : 'young';
    return resolved.id;
  }

  setAgeTier(tier) {
    this.ageTier = tier === 'teen' ? 'teen' : 'young';
    this.motionStyle = this.ageTier === 'teen' ? 'calm' : 'playful';
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this._snapToTargets();
    }
  }

  encourage(type = 'random', text = '', opts = {}) {
    let targetState = type;
    if (type === 'random' || !type) {
      const idx = Math.floor(Math.random() * ENCOURAGEMENT_STATES.length);
      targetState = ENCOURAGEMENT_STATES[idx];
    }
    const id = this.setState(targetState);
    if (text) {
      this.say(text, {
        tone: opts.tone || 'ok',
        dir: opts.dir,
        durationMs: opts.durationMs || 0,
      });
    }
    if (opts.returnTo && opts.durationMs > 0) {
      this._returnTimer = setTimeout(() => {
        this.setState(opts.returnTo);
      }, opts.durationMs);
    }
    return id;
  }

  /**
   * Pedagogical negative-feedback helper (growth-oriented, never harsh):
   * type: 'try_again' | 'misconception' | 'oops' | 'random'
   */
  feedback(type = 'try_again', text = '', opts = {}) {
    let targetState = type;
    if (type === 'random' || !type) {
      const idx = Math.floor(Math.random() * FEEDBACK_STATES.length);
      targetState = FEEDBACK_STATES[idx];
    }
    const id = this.setState(targetState);
    const defaultTone = id === '18_misconception' ? 'dx' : 'warn';
    if (text) {
      this.say(text, {
        tone: opts.tone || defaultTone,
        dir: opts.dir,
        durationMs: opts.durationMs || 0,
      });
    }
    if (opts.returnTo && opts.durationMs > 0) {
      this._returnTimer = setTimeout(() => {
        this.setState(opts.returnTo);
      }, opts.durationMs);
    }
    return id;
  }

  /**
   * Perform an enhanced acrobatic or expressive movement:
   * type: 'spin' | 'no' | 'cartwheel'
   */
  perform(type = 'spin', opts = {}) {
    const id = this.setState(type);
    if (opts.text) {
      this.say(opts.text, {
        tone: opts.tone || 'neutral',
        dir: opts.dir,
        durationMs: opts.durationMs || 0,
      });
    }
    if (opts.returnTo && opts.durationMs > 0) {
      this._returnTimer = setTimeout(() => {
        this.setState(opts.returnTo);
      }, opts.durationMs);
    }
    return id;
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
   * Called by the moveTo() locomotion engine each frame during flight
   * to drive aerodynamic body banking, wing sweep, and destination-leading gaze.
   */
  setTravelMotion({ active = false, bankDeg = 0, sweepDeg = 0, gazeX = 0, gazeY = 0 } = {}) {
    this._travelMotion.active = Boolean(active);
    this._travelMotion.bankDeg = bankDeg;
    this._travelMotion.sweepDeg = sweepDeg;
    this._travelMotion.gazeX = gazeX;
    this._travelMotion.gazeY = gazeY;
  }

  setYaw(deg = 0, { instant = false } = {}) {
    this._targetYawDeg = Number(deg) || 0;
    if (instant) this._yawDeg = this._targetYawDeg;
  }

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
    if (eyes === 'sleep' || eyes === 'happy' || eyes === 'loading' || eyes === 'starry' || eyes === 'oops') return;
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
    if (this._returnTimer) clearTimeout(this._returnTimer);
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

  _applyPropMode(propName) {
    for (const [key, el] of Object.entries(this.els.props)) {
      if (!el) continue;
      el.setAttribute('opacity', key === propName ? '1' : '0');
    }
  }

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
    const stElapsed = Math.max(0, (now - (this._stateEnteredAt || now)) / 1000);
    const { springStiffness, springDamping, idleFloatPx, gestureAmp } = this.tuning;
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
      stepSpring(sp.propScale, 220, 15, dt);
    }

    const id = this.state.id;
    const isParked = id === '01_parked';
    const isThinking = id === '04_thinking';
    const isSpeakingState = id === '11_speaking';
    const isWelcome = id === '10_welcome';
    const isThumbsUp = id === '12_thumbs_up';
    const isLike = id === '13_giving_like';
    const isStar = id === '14_giving_star';
    const isApplause = id === '15_applause';
    const isHighFive = id === '16_high_five';
    const isTryAgain = id === '17_try_again';
    const isMisconception = id === '18_misconception';
    const isOops = id === '19_oops';
    const isSpinning = id === '20_spinning';
    const isShakeNo = id === '21_head_shake_no';
    const isCartwheel = id === '22_cartwheel';
    const isFlying = id === '23_flying';
    const isVertSpin = id === '24_vertical_spin';

    // Voice envelope
    let voiceEnv = this.audioLevel;
    if (isSpeakingState && voiceEnv < 0.05) {
      if (this.reducedMotion) {
        voiceEnv = 0.55;
      } else {
        const phraseGate = Math.sin(t * 1.45) > -0.68 ? 1 : 0.16;
        const raw = 0.42 + 0.34 * Math.sin(t * 9.8) + 0.22 * Math.sin(t * 17.3 + 0.8);
        voiceEnv = clamp(raw * phraseGate, 0.12, 1);
      }
    }
    const isSpeakingActive = isSpeakingState || this.audioLevel > 0.04;

    const floatAmp = this.reducedMotion || isSpinning || isVertSpin ? 0 : isParked ? idleFloatPx * 0.25 : idleFloatPx;
    const floatY = Math.sin(t * 2.15) * floatAmp;
    const leafWave = this.reducedMotion || isSpinning || isVertSpin ? 0 : Math.sin(t * 2.15 - 0.35);

    // Core expressive choreography
    const thinkRock = !this.reducedMotion && isThinking ? Math.sin(t * 1.45) * 3.2 * gestureAmp : 0;
    const thinkChinTapRot = !this.reducedMotion && isThinking ? Math.sin(t * 3.2) * 6.5 * gestureAmp : 0;
    const thinkChinTapY = !this.reducedMotion && isThinking ? Math.sin(t * 3.2) * 2.4 * gestureAmp : 0;
    const thinkScanX = !this.reducedMotion && isThinking ? Math.sin(t * 1.15) * 4.5 : 0;
    const thinkScanY = !this.reducedMotion && isThinking ? Math.cos(t * 0.85) * 1.8 : 0;

    const speakNodRot = !this.reducedMotion && isSpeakingActive ? Math.sin(t * 4.4) * 3.2 * voiceEnv * gestureAmp : 0;
    const speakLiftY = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 4.2 * gestureAmp : 0;
    const speakLeftRot = !this.reducedMotion && isSpeakingActive ? -(Math.sin(t * 5.2 - 0.5) * 11 + 5) * voiceEnv * gestureAmp : 0;
    const speakRightRot = !this.reducedMotion && isSpeakingActive ? (Math.sin(t * 5.2) * 14 + 7) * voiceEnv * gestureAmp : 0;
    const speakLeafLift = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 5.5 * gestureAmp : 0;

    const welcomeWave = !this.reducedMotion && isWelcome ? Math.sin(t * 7.5) * 9 * gestureAmp : 0;

    // Encouragement choreography
    const thumbsNod = !this.reducedMotion && isThumbsUp ? Math.sin(t * 3.6) * 3.2 * gestureAmp : 0;
    const likeSway = !this.reducedMotion && isLike ? Math.sin(t * 2.8) * 4.5 * gestureAmp : 0;
    const highFiveSweep = !this.reducedMotion && isHighFive ? Math.sin(t * 5.8) * 10 * gestureAmp : 0;

    // 15_applause: Lively, upbeat celebratory clap (~2.3 claps/sec, smooth sine — zero harsh strobe)
    const clapBeat = !this.reducedMotion && isApplause ? 0.5 + 0.5 * Math.sin(t * 14.5) : 0;
    const clapHopY = !this.reducedMotion && isApplause ? -clapBeat * 5.4 * gestureAmp : 0;
    const clapTilt = !this.reducedMotion && isApplause ? Math.sin(t * 7.25) * 2.4 * gestureAmp : 0;
    const clapInwardTx = !this.reducedMotion && isApplause ? clapBeat * 4.0 : 0;
    const clapInwardRot = !this.reducedMotion && isApplause ? clapBeat * 21 * Math.min(1.15, gestureAmp) : 0;

    // 17_try_again: Empathetic damped horizontal head-shake on entry, then gentle supportive sway
    const shakeDecay = isTryAgain && !this.reducedMotion ? Math.exp(-stElapsed * 2.6) : 0;
    const tryAgainTx = shakeDecay * Math.sin(stElapsed * 17) * 8.5 * gestureAmp;
    const tryAgainRot = shakeDecay * Math.sin(stElapsed * 17) * 5.2 * gestureAmp;

    // 18_misconception: Attentive diagnostic pointer pulse on turquoise left leaf
    const dxPointPulse = !this.reducedMotion && isMisconception ? Math.sin(t * 3.4) * 5.5 * gestureAmp : 0;

    // 19_oops: Lighthearted damped shrug-wince
    const oopsShrug = !this.reducedMotion && isOops ? Math.exp(-stElapsed * 3.2) * Math.sin(stElapsed * 14) * 4.5 * gestureAmp : 0;
    const oopsLeafTuck = !this.reducedMotion && isOops ? Math.sin(t * 4.5) * 3.5 : 0;

    // Smooth continuous 3D Y-axis yaw rotation (supports 20_spinning AND setYaw(180) back view / look-back glances!)
    this._yawDeg += (this._targetYawDeg - this._yawDeg) * Math.min(1, 1 - Math.exp(-dt * 10.5));
    const hasCustomYaw = Math.abs(this._yawDeg) > 0.5;
    const useYaw3D = (isSpinning || hasCustomYaw) && !this.reducedMotion;
    const spinTheta = isSpinning ? stElapsed * 4.2 : (this._yawDeg * Math.PI) / 180;
    const spinCos = useYaw3D ? Math.cos(spinTheta) : 1;
    const spinSin = useYaw3D ? Math.sin(spinTheta) : 0;
    const spinLiftY = !this.reducedMotion && isSpinning ? -8 : 0;
    if (useYaw3D) {
      this._syncLeafSlot(spinSin >= 0 ? 'left' : 'right');
    }

    // 23_flying: Graceful forward soaring hover + continuous aerodynamic wingbeat
    const flyX = !this.reducedMotion && isFlying ? Math.sin(t * 2.1) * 14 * gestureAmp : 0;
    const flyY = !this.reducedMotion && isFlying ? Math.sin(t * 4.2) * 6.5 * gestureAmp : 0;
    const flyPitch = !this.reducedMotion && isFlying ? Math.sin(t * 2.1) * 3.8 * gestureAmp : 0;
    const flyWingFlap = !this.reducedMotion && isFlying ? Math.sin(t * 6.6) * 15 * gestureAmp : 0;

    // 24_vertical_spin: Smooth continuous 3D X-axis vertical pitch spin (somersault)
    const vSpinTheta = !this.reducedMotion && isVertSpin ? stElapsed * 4.4 : 0;
    const vCos = isVertSpin ? Math.cos(vSpinTheta) : 1;
    const vSin = isVertSpin ? Math.sin(vSpinTheta) : 0;
    if (isVertSpin && !this.reducedMotion) {
      this._syncLeafSlot(vSin >= 0 ? true : false);
    }

    // 21_head_shake_no: Crisp 2.5D left-right "No" head turn with visor foreshortening
    const noPhase = !this.reducedMotion && isShakeNo ? Math.sin(t * 9.4) : 0;
    const noTx = noPhase * 3.5 * gestureAmp;
    const noRot = -noPhase * 4.5 * gestureAmp;

    // 22_cartwheel: Playful back-and-forth 360deg parabolic cartwheel roll
    const cwCycle = !this.reducedMotion && isCartwheel ? stElapsed * 2.2 : 0;
    const cwX = !this.reducedMotion && isCartwheel ? Math.sin(cwCycle) * 56 * Math.min(1.15, gestureAmp) : 0;
    const cwY = !this.reducedMotion && isCartwheel ? -Math.abs(Math.cos(cwCycle)) * 32 * Math.min(1.15, gestureAmp) : 0;
    const cwRot = !this.reducedMotion && isCartwheel ? Math.sin(cwCycle) * 360 : 0;

    // Apply Rig transform
    if (this.els.rig) {
      const tx = (sp.bodyTx.x + tryAgainTx + noTx + cwX + flyX).toFixed(2);
      const ty = (sp.bodyTy.x + floatY + speakLiftY + clapHopY + oopsShrug + spinLiftY + cwY + flyY).toFixed(2);
      const tm = this._travelMotion;
      const travelBank = !this.reducedMotion && tm.active ? tm.bankDeg : 0;
      const rot = (
        sp.bodyRot.x +
        this.gazeOffset.x * 0.28 +
        thinkRock +
        speakNodRot +
        thumbsNod +
        likeSway +
        clapTilt +
        tryAgainRot +
        noRot +
        cwRot +
        flyPitch +
        travelBank
      ).toFixed(2);
      this.els.rig.setAttribute('transform', `translate(${tx},${ty}) rotate(${rot})`);
    }

    if (this.els.shadow) {
      const sScale = Math.max(0.48, sp.shadowScale.x - (floatY + speakLiftY + clapHopY + spinLiftY + cwY) * 0.008).toFixed(3);
      const shadowX = (200 + cwX + flyX * 0.7 + noTx * 0.5).toFixed(2);
      this.els.shadow.setAttribute('transform', `translate(${shadowX},328) scale(${sScale},1)`);
    }

    if (this.els.bodyCeramic) {
      if (isVertSpin && !this.reducedMotion) {
        const bSy = (0.88 + 0.12 * Math.abs(vCos)).toFixed(3);
        this.els.bodyCeramic.setAttribute('transform', `scale(1,${bSy})`);
      } else {
        this.els.bodyCeramic.removeAttribute('transform');
      }
    }
    const travelSweep = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.sweepDeg : 0;
    if (this.els.leafL) {
      let lTx = sp.lTx.x + clapInwardTx;
      let lTy = sp.lTy.x + leafWave * 1.4 + speakLeafLift * 0.7 - oopsLeafTuck * 0.5;
      let lRot = sp.lRot.x + leafWave * 3.2 + speakLeftRot + clapInwardRot + dxPointPulse - oopsLeafTuck - flyWingFlap - travelSweep;
      let lScX = sp.lScale.x;
      let lScY = sp.lScale.x;
      if (useYaw3D) {
        // Silky continuous 3D horizontal orbit (smooth cos foreshortening + aerodynamic wing sweep)
        lTx = -56 * spinCos;
        lTy = 20 + 6 * spinSin + leafWave * 1.1;
        lRot = (-26 - travelSweep * 0.7) * spinCos + leafWave * 2.4;
        lScX = sp.lScale.x * (Math.abs(spinCos) < 0.06 ? (spinCos >= 0 ? 0.06 : -0.06) : spinCos);
      } else if (isVertSpin && !this.reducedMotion) {
        lTy = 18 + 26 * vSin;
        lRot = -28;
        lScY = sp.lScale.x * (Math.abs(vCos) < 0.08 ? (vCos >= 0 ? 0.08 : -0.08) : vCos);
      }
      this.els.leafL.setAttribute('transform', `translate(${lTx.toFixed(2)},${lTy.toFixed(2)}) rotate(${lRot.toFixed(2)}) scale(${lScX.toFixed(3)},${lScY.toFixed(3)})`);
    }

    if (this.els.leafR) {
      let rTx = sp.rTx.x - clapInwardTx;
      let rTy = sp.rTy.x + leafWave * 1.4 + thinkChinTapY + speakLeafLift - oopsLeafTuck * 0.5;
      let rRot =
        sp.rRot.x -
        leafWave * 3.2 +
        thinkChinTapRot +
        speakRightRot +
        welcomeWave -
        clapInwardRot +
        highFiveSweep +
        oopsLeafTuck +
        flyWingFlap +
        travelSweep;
      let rScX = -sp.rScale.x;
      let rScY = sp.rScale.x;
      if (useYaw3D) {
        rTx = 56 * spinCos;
        rTy = 20 - 6 * spinSin + leafWave * 1.1;
        rRot = (26 + travelSweep * 0.7) * spinCos - leafWave * 2.4;
        rScX = -sp.rScale.x * (Math.abs(spinCos) < 0.06 ? (spinCos >= 0 ? 0.06 : -0.06) : spinCos);
      } else if (isVertSpin && !this.reducedMotion) {
        rTy = 18 + 26 * vSin;
        rRot = 28;
        rScY = sp.rScale.x * (Math.abs(vCos) < 0.08 ? (vCos >= 0 ? 0.08 : -0.08) : vCos);
      }
      this.els.leafR.setAttribute('transform', `translate(${rTx.toFixed(2)},${rTy.toFixed(2)}) rotate(${rRot.toFixed(2)}) scale(${rScX.toFixed(3)},${rScY.toFixed(3)})`);
    }

    // 2.5D Head-Turn Parallax (leads toward destination during flight)
    const tGazeX = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.gazeX : 0;
    const tGazeY = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.gazeY : 0;
    const gx = sp.eyeDx.x + this.gazeOffset.x + thinkScanX + tGazeX;
    const gy = sp.eyeDy.x + this.gazeOffset.y + thinkScanY + tGazeY;
    const noVisorX = noPhase * 12.5;
    const noVisorScaleX = 1 - Math.abs(noPhase) * 0.14;
    const hSpinOp = useYaw3D ? Math.pow(Math.max(0, spinCos), 0.55) : 1;
    const hSpinX = useYaw3D ? spinSin * 26 : 0;
    const hSpinSx = useYaw3D ? Math.max(0.14, Math.abs(spinCos)) : 1;

    const vSpinOp = isVertSpin && !this.reducedMotion ? Math.pow(Math.max(0, vCos), 0.55) : 1;
    const vSpinY = isVertSpin && !this.reducedMotion ? vSin * 38 : 0;
    const vSpinSy = isVertSpin && !this.reducedMotion ? Math.max(0.14, Math.abs(vCos)) : 1;

    const visorOp = Math.min(hSpinOp, vSpinOp);

    if (this.els.visorGlass) {
      const vx = (gx * 0.42 + noVisorX + hSpinX).toFixed(2);
      const vy = (gy * 0.35 + vSpinY).toFixed(2);
      const vsx = (noVisorScaleX * hSpinSx).toFixed(3);
      const vsy = vSpinSy.toFixed(3);
      this.els.visorGlass.setAttribute('opacity', visorOp.toFixed(2));
      this.els.visorGlass.setAttribute('transform', `translate(${vx},${vy}) scale(${vsx},${vsy})`);
    }
    if (this.els.visorEyes) {
      const eyeScale = 1 + voiceEnv * 0.05;
      const ex = (gx + noPhase * 16.5 + hSpinX * 1.15).toFixed(2);
      const ey = (-18 + gy + vSpinY * 1.08).toFixed(2);
      const esx = (eyeScale * noVisorScaleX * hSpinSx).toFixed(3);
      const esy = (eyeScale * vSpinSy).toFixed(3);
      this.els.visorEyes.setAttribute('opacity', visorOp.toFixed(2));
      this.els.visorEyes.setAttribute('transform', `translate(${ex},${ey}) scale(${esx},${esy})`);
    }
    if (this.els.visorBounce) {
      this.els.visorBounce.setAttribute('opacity', (0.55 + voiceEnv * 0.42).toFixed(2));
    }

    if (this.els.eyesBlink) {
      this.els.eyesBlink.setAttribute('transform', this._blinkActive ? 'scale(1,0.12)' : 'scale(1,1)');
    }

    // Live 5-Bar Voice Waveform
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

    // Spark accent & thought bubbles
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

    // ── Layer 8: Encouragement & Educational Feedback Prop Animations ──
    const ps = Math.max(0, sp.propScale.x);

    // 12: Flying Thumbs-Up Stream (matching the floating hearts aesthetic!)
    if (isThumbsUp && this.els.thumbs.length) {
      const thumbConfigs = [
        { x: 64, y: -56, s: 1.02, phase: 0 },
        { x: 14, y: -82, s: 0.78, phase: 0.34 },
        { x: -46, y: -66, s: 0.68, phase: 0.67 },
      ];
      this.els.thumbs.forEach((thEl, i) => {
        const cfg = thumbConfigs[i] || thumbConfigs[0];
        if (this.reducedMotion) {
          thEl.setAttribute('transform', `translate(${cfg.x},${cfg.y}) scale(${cfg.s})`);
          thEl.setAttribute('opacity', '0.95');
          return;
        }
        const cycle = (stElapsed * 0.62 + cfg.phase) % 1;
        const dy = -cycle * 38 * gestureAmp;
        const dx = Math.sin(cycle * Math.PI * 2) * 8;
        const tilt = Math.sin(cycle * Math.PI * 2) * 10;
        const op = cycle < 0.2 ? cycle / 0.2 : cycle > 0.75 ? (1 - cycle) / 0.25 : 1;
        const sc = cfg.s * (0.84 + 0.24 * Math.sin(cycle * Math.PI)) * ps;
        thEl.setAttribute(
          'transform',
          `translate(${(cfg.x + dx).toFixed(2)},${(cfg.y + dy).toFixed(2)}) rotate(${tilt.toFixed(1)}) scale(${sc.toFixed(3)})`
        );
        thEl.setAttribute('opacity', clamp(op, 0, 1).toFixed(2));
      });
    }

    // 13: Floating Hearts
    if (isLike && this.els.hearts.length) {
      const baseCoords = [
        { x: 0, y: -88, s: 1.05, phase: 0 },
        { x: -38, y: -70, s: 0.72, phase: 0.34 },
        { x: 36, y: -74, s: 0.64, phase: 0.67 },
      ];
      this.els.hearts.forEach((hEl, i) => {
        const cfg = baseCoords[i] || baseCoords[0];
        if (this.reducedMotion) {
          hEl.setAttribute('transform', `translate(${cfg.x},${cfg.y}) scale(${cfg.s})`);
          hEl.setAttribute('opacity', '0.95');
          return;
        }
        const cycle = (stElapsed * 0.65 + cfg.phase) % 1;
        const dy = -cycle * 34 * gestureAmp;
        const dx = Math.sin(cycle * Math.PI * 2) * 7;
        const op = cycle < 0.2 ? cycle / 0.2 : cycle > 0.75 ? (1 - cycle) / 0.25 : 1;
        const sc = cfg.s * (0.85 + 0.25 * Math.sin(cycle * Math.PI)) * ps;
        hEl.setAttribute('transform', `translate(${(cfg.x + dx).toFixed(2)},${(cfg.y + dy).toFixed(2)}) scale(${sc.toFixed(3)})`);
        hEl.setAttribute('opacity', clamp(op, 0, 1).toFixed(2));
      });
    }

    // 14: Giving Golden Star
    if (isStar && this.els.props.star) {
      const starBob = this.reducedMotion ? 0 : Math.sin(t * 3.4) * 5;
      const starTilt = this.reducedMotion ? 0 : Math.sin(t * 2.6) * 11 * gestureAmp;
      this.els.props.star.setAttribute('transform', `translate(0,${(-114 + starBob).toFixed(2)}) scale(${ps.toFixed(3)})`);
      if (this.els.starBody) {
        this.els.starBody.setAttribute('transform', `rotate(${starTilt.toFixed(2)})`);
      }
      this.els.starTwinkles.forEach((tw, idx) => {
        const op = this.reducedMotion ? 0.9 : 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 6.2 + idx * 1.5));
        tw.setAttribute('opacity', op.toFixed(2));
      });
    }

    // 15: Soft Tilted-Leaf Applause Glow + Confetti
    if (isApplause) {
      if (this.els.clapRipple) {
        const glowOp = this.reducedMotion ? 0.25 : 0.14 + clapBeat * 0.34;
        const glowScale = 0.85 + clapBeat * 0.22;
        this.els.clapRipple.setAttribute('opacity', glowOp.toFixed(2));
        this.els.clapRipple.setAttribute('transform', `translate(0,36) scale(${glowScale.toFixed(2)})`);
      }
      this.els.confetti.forEach((cEl, idx) => {
        if (this.reducedMotion) {
          cEl.setAttribute('opacity', '0.9');
          return;
        }
        const cycle = (stElapsed * 1.25 + idx * 0.2) % 1;
        const dy = -cycle * 24 * gestureAmp;
        const dx = Math.sin(t * 5 + idx * 1.7) * 5;
        const op = cycle < 0.2 ? cycle / 0.2 : cycle > 0.75 ? (1 - cycle) / 0.25 : 1;
        cEl.setAttribute('transform', `translate(${dx.toFixed(2)},${dy.toFixed(2)})`);
        cEl.setAttribute('opacity', clamp(op, 0, 1).toFixed(2));
      });
    }

    // 16: High-Five Burst Ring
    if (isHighFive && this.els.props.high_five) {
      const burstPulse = this.reducedMotion ? 1 : 0.88 + 0.22 * Math.sin(t * 6.5);
      const ringSpin = this.reducedMotion ? 0 : (t * 48) % 360;
      this.els.props.high_five.setAttribute('transform', `translate(86,-82) scale(${(ps * burstPulse).toFixed(3)})`);
      if (this.els.burstRing) {
        this.els.burstRing.setAttribute('transform', `rotate(${ringSpin.toFixed(1)})`);
      }
    }

    // 17: Try Again Retry Arrow
    if (isTryAgain && this.els.props.try_again) {
      const bob = this.reducedMotion ? 0 : Math.sin(t * 3.0) * 3.5;
      this.els.props.try_again.setAttribute('transform', `translate(82,${(-54 + bob).toFixed(2)}) scale(${ps.toFixed(3)})`);
      if (this.els.retryArrow) {
        const spin = this.reducedMotion ? 0 : (-t * 52) % 360;
        this.els.retryArrow.setAttribute('transform', `rotate(${spin.toFixed(1)})`);
      }
    }

    // 18: Diagnostic Misconception Lens (figure-8 inspection scan)
    if (isMisconception && this.els.props.misconception) {
      const scanX = this.reducedMotion ? 0 : Math.sin(t * 2.1) * 5.5;
      const scanY = this.reducedMotion ? 0 : Math.sin(t * 4.2) * 3;
      this.els.props.misconception.setAttribute(
        'transform',
        `translate(${(-82 + scanX).toFixed(2)},${(-56 + scanY).toFixed(2)}) scale(${ps.toFixed(3)})`
      );
    }

    // 19: Oops Slip Drop
    if (isOops && this.els.props.oops) {
      this.els.props.oops.setAttribute('transform', `translate(72,-58) scale(${ps.toFixed(3)})`);
      if (this.els.oopsDrop) {
        const dropCycle = this.reducedMotion ? 0.3 : (stElapsed * 0.9) % 1;
        const dropY = dropCycle * 11;
        const dropOp = dropCycle > 0.8 ? (1 - dropCycle) / 0.2 : 0.92;
        this.els.oopsDrop.setAttribute('transform', `translate(0,${dropY.toFixed(2)})`);
        this.els.oopsDrop.setAttribute('opacity', clamp(dropOp, 0, 1).toFixed(2));
      }
    }

    // 23: Flying Slipstream Wind Streaks
    if (isFlying && this.els.windLines.length) {
      this.els.windLines.forEach((line, idx) => {
        if (this.reducedMotion) {
          line.setAttribute('transform', 'translate(0,0)');
          line.setAttribute('opacity', '0.5');
          return;
        }
        const cycle = (stElapsed * 1.7 + idx * 0.33) % 1;
        const dx = -cycle * 38;
        const dy = -cycle * 10;
        const op = cycle < 0.2 ? cycle / 0.2 : cycle > 0.7 ? (1 - cycle) / 0.3 : 1;
        line.setAttribute('transform', `translate(${dx.toFixed(2)},${dy.toFixed(2)})`);
        line.setAttribute('opacity', (clamp(op, 0, 1) * 0.7).toFixed(2));
      });
    }
  }
}

class LuminousSpriteElement extends (typeof HTMLElement !== 'undefined' ? HTMLElement : class {}) {
  static get observedAttributes() {
    return ['state', 'motion-style', 'age-tier', 'theme', 'dir', 'size', 'reduced-motion'];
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
        motionStyle: this.getAttribute('motion-style') || undefined,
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
    if (name === 'motion-style') this._controller.setMotionStyle(newVal);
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

  setMotionStyle(style) {
    const resolved = resolveMotionStyle(style).id;
    this.setAttribute('motion-style', resolved);
    return this._controller?.setMotionStyle(resolved);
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

  encourage(type, text, opts) {
    const id = this._controller?.encourage(type, text, opts);
    if (id) this.setAttribute('state', id);
    return id;
  }

  feedback(type, text, opts) {
    const id = this._controller?.feedback(type, text, opts);
    if (id) this.setAttribute('state', id);
    return id;
  }

  perform(type, opts) {
    const id = this._controller?.perform(type, opts);
    if (id) this.setAttribute('state', id);
    return id;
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

  /**
   * Immediately position the sprite at (x, y) inside its positioned stage container.
   */
  setYaw(deg = 0, opts = {}) {
    this._controller?.setYaw(deg, opts);
    return this;
  }

  placeAt(x, y, scale = 1) {
    this._cancelTravel();
    this._pos = { x: Number(x) || 0, y: Number(y) || 0, scale: Number(scale) || 1 };
    this.style.left = '0px';
    this.style.top = '0px';
    this.style.transformOrigin = 'center center';
    this.style.transform = `translate3d(${this._pos.x.toFixed(1)}px, ${this._pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${this._pos.scale.toFixed(3)})`;
    this.style.opacity = '1';
  }

  _cancelTravel() {
    if (this._travelRaf != null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this._travelRaf);
      this._travelRaf = null;
    }
    this._controller?.setTravelMotion({ active: false });
  }

  /**
   * Move The Luminous Sprite smoothly to a DOM element, CSS selector, or { x, y } point.
   *
   * @param {Element|string|{x:number,y:number}} target
   * @param {object} [opts]
   * @param {'auto'|'glide'|'dart'|'float'|'blink'} [opts.travelStyle='auto']
   * @param {'auto'|'right'|'left'|'top'|'bottom'|'center'} [opts.side='auto']
   * @param {{x?:number,y?:number}} [opts.offset]
   * @param {number} [opts.durationMs]
   * @param {string} [opts.arriveState]
   * @param {number} [opts.arriveScale=1]
   * @param {Element} [opts.container]
   * @returns {Promise<{x:number,y:number,travelStyle:string}>}
   */
  moveTo(target, opts = {}) {
    if (typeof window === 'undefined') return Promise.resolve({ x: 0, y: 0, travelStyle: 'blink' });

    const container = opts.container || this.offsetParent || document.documentElement;
    const cRect = container.getBoundingClientRect();
    const spriteW = this.offsetWidth || 180;
    const spriteH = this.offsetHeight || 180;
    const endScale = typeof opts.arriveScale === 'number' ? opts.arriveScale : 1;

    // Resolve starting position
    if (!this._pos) {
      const r = this.getBoundingClientRect();
      this._pos = {
        x: r.left - cRect.left + r.width / 2,
        y: r.top - cRect.top + r.height / 2,
        scale: 1,
      };
    }
    const sx = this._pos.x;
    const sy = this._pos.y;
    const sScale = this._pos.scale;

    // Resolve target coordinates inside container
    let tx = sx;
    let ty = sy;
    let targetEl = null;
    if (typeof target === 'string') {
      targetEl = container.querySelector(target) || document.querySelector(target);
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      targetEl = target;
    }

    if (targetEl) {
      const tRect = targetEl.getBoundingClientRect();
      const relLeft = tRect.left - cRect.left;
      const relTop = tRect.top - cRect.top;
      const relCx = relLeft + tRect.width / 2;
      const relCy = relTop + tRect.height / 2;
      const halfW = (spriteW * endScale) / 2;
      const halfH = (spriteH * endScale) / 2;
      const pad = 10;

      let side = opts.side || 'auto';
      if (side === 'auto') {
        const spaceRight = cRect.width - (relLeft + tRect.width);
        const spaceLeft = relLeft;
        side = spaceRight >= halfW + pad ? 'right' : spaceLeft >= halfW + pad ? 'left' : 'top';
      }

      if (side === 'right') {
        tx = relLeft + tRect.width + halfW * 0.72 + pad;
        ty = relCy;
      } else if (side === 'left') {
        tx = relLeft - halfW * 0.72 - pad;
        ty = relCy;
      } else if (side === 'top') {
        tx = relCx;
        ty = relTop - halfH * 0.72 - pad;
      } else if (side === 'bottom') {
        tx = relCx;
        ty = relTop + tRect.height + halfH * 0.72 + pad;
      } else {
        tx = relCx;
        ty = relCy;
      }
    } else if (target && typeof target.x === 'number' && typeof target.y === 'number') {
      tx = target.x;
      ty = target.y;
    }

    if (opts.offset) {
      tx += Number(opts.offset.x) || 0;
      ty += Number(opts.offset.y) || 0;
    }

    // Clamp cleanly inside stage bounds
    const marginX = Math.max(36, (spriteW * endScale) * 0.42);
    const marginY = Math.max(36, (spriteH * endScale) * 0.42);
    tx = clamp(tx, marginX, Math.max(marginX, cRect.width - marginX));
    ty = clamp(ty, marginY, Math.max(marginY, cRect.height - marginY));

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);
    const diag = Math.hypot(cRect.width || 1000, cRect.height || 700);
    const resolvedStyle = resolveTravelStyle(opts.travelStyle || 'auto', {
      distance: dist,
      viewportDiag: diag,
      arriveState: opts.arriveState || '',
      reducedMotion: Boolean(this._controller?.reducedMotion),
    });

    this._cancelTravel();
    const duration = Math.max(120, opts.durationMs || resolvedStyle.durationMs || 520);
    const styleId = resolvedStyle.id;

    // Quadratic Bezier control point (lifts gently perpendicular to travel path)
    const mx = (sx + tx) / 2;
    const my = (sy + ty) / 2;
    const arcLift = Math.min(95, dist * (resolvedStyle.arcRatio || 0.14));
    const cx = mx;
    const cy = my - arcLift;

    const easeInOutCubic = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const easeOutBack = p => {
      const c1 = 1.45;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    };

    return new Promise(resolve => {
      const startTs = performance.now();
      let prevX = sx;
      let prevY = sy;

      const step = now => {
        const p = clamp((now - startTs) / duration, 0, 1);
        let curX = tx;
        let curY = ty;
        let curScale = endScale;
        let curOp = 1;
        let bankDeg = 0;
        let sweepDeg = 0;
        let gazeX = 0;
        let gazeY = 0;

        if (styleId === 'blink') {
          if (p < 0.48) {
            const k = p / 0.48;
            curX = sx;
            curY = sy;
            curScale = sScale * (1 - k * 0.28);
            curOp = 1 - k;
          } else if (p < 0.52) {
            curX = tx;
            curY = ty;
            curScale = endScale * 0.72;
            curOp = 0;
          } else {
            const k = (p - 0.52) / 0.48;
            curX = tx;
            curY = ty;
            curScale = endScale * (0.76 + 0.24 * easeOutBack(k));
            curOp = clamp(k * 1.4, 0, 1);
          }
        } else if (styleId === 'dart') {
          // 12% anticipation pullback -> 88% snappy hummingbird zip with brake overshoot
          if (p < 0.12) {
            const k = Math.sin((p / 0.12) * Math.PI * 0.5);
            const invDist = dist > 1 ? 1 / dist : 0;
            curX = sx - dx * invDist * 14 * k;
            curY = sy - dy * invDist * 10 * k;
            curScale = sScale;
            bankDeg = Math.sign(dx || 1) * -6 * k;
            sweepDeg = -8 * k;
          } else {
            const k = (p - 0.12) / 0.88;
            const e = k < 0.85 ? easeInOutCubic(k / 0.85) : 1 + Math.sin(((k - 0.85) / 0.15) * Math.PI) * 0.035;
            const u = clamp(e, 0, 1.04);
            const omt = 1 - Math.min(1, u);
            curX = omt * omt * sx + 2 * omt * Math.min(1, u) * cx + Math.min(1, u) * Math.min(1, u) * tx + (u > 1 ? dx * (u - 1) : 0);
            curY = omt * omt * sy + 2 * omt * Math.min(1, u) * cy + Math.min(1, u) * Math.min(1, u) * ty;
            curScale = sScale + (endScale - sScale) * clamp(k, 0, 1);
            const vx = curX - prevX;
            const vy = curY - prevY;
            const env = Math.sin(k * Math.PI);
            bankDeg = clamp(vx * 1.9, -22, 22) * env;
            sweepDeg = clamp(Math.hypot(vx, vy) * 2.2, 0, 26) * env;
            gazeX = clamp(vx * 0.9, -8, 8) * env;
            gazeY = clamp(vy * 0.6, -5, 5) * env;
          }
        } else if (styleId === 'float') {
          // Serene zero-gravity drift with gentle vertical wave
          const e = easeInOutCubic(p);
          const waveY = Math.sin(p * Math.PI * 2) * 10 * Math.sin(p * Math.PI);
          curX = sx + dx * e;
          curY = sy + dy * e + waveY;
          curScale = sScale + (endScale - sScale) * e;
          const vx = curX - prevX;
          const env = Math.sin(p * Math.PI);
          bankDeg = clamp(vx * 0.7, -6, 6) * env;
          sweepDeg = 7 * env;
          gazeX = clamp(vx * 0.5, -5, 5) * env;
        } else {
          // 'glide': Signature curved Bezier flight with aerodynamic banking & wing sweep
          const e = easeInOutCubic(p);
          const omt = 1 - e;
          curX = omt * omt * sx + 2 * omt * e * cx + e * e * tx;
          curY = omt * omt * sy + 2 * omt * e * cy + e * e * ty;
          curScale = sScale + (endScale - sScale) * e;
          const vx = curX - prevX;
          const vy = curY - prevY;
          const env = Math.sin(p * Math.PI);
          bankDeg = clamp(vx * 1.35, -16, 16) * env;
          sweepDeg = clamp(Math.hypot(vx, vy) * 1.7, 0, 20) * env;
          gazeX = clamp(vx * 0.75, -7, 7) * env;
          gazeY = clamp(vy * 0.5, -5, 5) * env;
        }

        prevX = curX;
        prevY = curY;
        this._pos = { x: curX, y: curY, scale: curScale };
        this.style.left = '0px';
        this.style.top = '0px';
        this.style.transformOrigin = 'center center';
        this.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(3)})`;
        this.style.opacity = curOp.toFixed(3);

        this._controller?.setTravelMotion({
          active: p < 1,
          bankDeg,
          sweepDeg,
          gazeX,
          gazeY,
        });

        if (p < 1) {
          this._travelRaf = requestAnimationFrame(step);
        } else {
          this._travelRaf = null;
          this._controller?.setTravelMotion({ active: false });
          if (opts.arriveState) this.setState(opts.arriveState);
          resolve({ x: tx, y: ty, travelStyle: styleId });
        }
      };

      this._travelRaf = requestAnimationFrame(step);
    });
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
    if (payload.motionStyle) spriteEl.setMotionStyle(payload.motionStyle);
    if (payload.moveTo) {
      spriteEl.moveTo(payload.moveTo.target || payload.moveTo, payload.moveTo.options || payload.moveTo);
    }
    if (payload.encourage) {
      spriteEl.encourage(payload.encourage, payload.text || '', {
        tone: payload.tone || 'ok',
        dir: payload.dir,
        durationMs: payload.durationMs || 0,
        returnTo: payload.returnTo,
      });
      return;
    }
    if (payload.feedback) {
      spriteEl.feedback(payload.feedback, payload.text || '', {
        tone: payload.tone,
        dir: payload.dir,
        durationMs: payload.durationMs || 0,
        returnTo: payload.returnTo,
      });
      return;
    }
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

global.Compa = { COLORS, MOTION_STYLES, MOTION_PHYSICS, STATES, STATE_LIST, ENCOURAGEMENT_STATES, FEEDBACK_STATES, MOVEMENT_STATES, STATE_ALIASES, resolveState, TRAVEL_STYLES, resolveMotionStyle, resolveTravelStyle, BAYAN_LEAF_PATH, BODY_PATH, VISOR_PATH, buildSpriteSvg, DEFAULT_CSS, LuminousSpriteController, LuminousSpriteElement, registerLuminousSprite, bindBayanEvents };
})(typeof window !== "undefined" ? window : globalThis);
