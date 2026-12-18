/* @bayan-edu/smogblot v1.0.0 — Smogblot Rival of Ignorance (Zero-Dependency) */
(function(global){
"use strict";
/**
 * Smogblot — Canonical Rig Specification & State Table (v1.0.0)
 * Symbolic rectangular monolith opponent of ignorance, confusion, and carelessness
 * designed as the direct visual antithesis of Compa (The Luminous Sprite).
 */

const COLORS = Object.freeze({
  slate_top: '#555E6B',
  slate_light: '#454D59',
  slate_mid: '#2E343E',
  slate_dark: '#1C2027',
  crack: '#14171D',
  rust: '#7A5438',
  ash: '#636B78',
  visor_bg: '#0E1116',
  amber_eye: '#F2A83B',
  amber_core: '#FFE299',
  smog: '#3B424E',
  shadow: '#171A21',
});

const MOTION_STYLES = Object.freeze({
  heavy: {
    id: 'heavy',
    label: 'Heavy (Sluggish)',
    idleFloatPx: 3.5,
    springStiffness: 120,
    springDamping: 18,
    gestureAmp: 1.0,
  },
  sneaky: {
    id: 'sneaky',
    label: 'Sneaky (Twitchy)',
    idleFloatPx: 5.5,
    springStiffness: 205,
    springDamping: 16,
    gestureAmp: 1.2,
  },
  boss: {
    id: 'boss',
    label: 'Boss (Dramatic)',
    idleFloatPx: 6.5,
    springStiffness: 165,
    springDamping: 13,
    gestureAmp: 1.4,
  },
});

const TRAVEL_STYLES = Object.freeze({
  auto: { id: 'auto', label: 'Auto (Smart)' },
  lumber: { id: 'lumber', label: 'Lumber (Heavy)', durationMs: 620, maxBankDeg: 10, arcRatio: 0.1 },
  lunge: { id: 'lunge', label: 'Lunge (Ambush)', durationMs: 340, maxBankDeg: 20, arcRatio: 0.06 },
  creep: { id: 'creep', label: 'Creep (Sneak)', durationMs: 780, maxBankDeg: 6, arcRatio: 0.05 },
  vanish: { id: 'vanish', label: 'Vanish (Smog Poof)', durationMs: 300, maxBankDeg: 0, arcRatio: 0 },
});

const MOTION_PHYSICS = Object.freeze({
  wingLagMs: 75,
  blinkIntervalMs: [3800, 6400],
  reducedMotionFallback: {
    transition: 'opacity',
    durationMs: 180,
    disableIdleFloat: true,
  },
});

/**
 * 12 canonical villain states (01_smug through 12_banished).
 * l_wing / r_wing format: [tx, ty, rotDeg, scale]
 */
const STATES = Object.freeze({
  '01_smug': {
    id: '01_smug',
    alias: 'smug',
    category: 'core',
    label: '01 / SMUG',
    labelAr: '01 / مغرور',
    body_tx: 200,
    body_ty: 200,
    body_rot: -7,
    l_wing: [-58, 12, -26, 0.94],
    r_wing: [58, 12, 26, 0.94],
    eyes: 'smug',
    eye_dx: 3,
    eye_dy: 0,
    prop: null,
    shadow_scale: 1.0,
    wings_in_front: false,
  },
  '02_lurk': {
    id: '02_lurk',
    alias: 'lurk',
    category: 'core',
    label: '02 / LURK IDLE',
    labelAr: '02 / متربّص',
    body_tx: 200,
    body_ty: 206,
    body_rot: 0,
    l_wing: [-56, 20, -40, 0.9],
    r_wing: [56, 20, 40, 0.9],
    eyes: 'smug',
    eye_dx: 0,
    eye_dy: 1,
    prop: null,
    shadow_scale: 1.06,
    wings_in_front: false,
  },
  '03_blocking': {
    id: '03_blocking',
    alias: 'blocking',
    category: 'core',
    label: '03 / BLOCKING',
    labelAr: '03 / يعترض الطريق',
    body_tx: 200,
    body_ty: 196,
    body_rot: 0,
    l_wing: [-62, -2, -10, 1.08],
    r_wing: [62, -2, 10, 1.08],
    eyes: 'glare',
    eye_dx: 0,
    eye_dy: 0,
    prop: null,
    shadow_scale: 1.08,
    wings_in_front: false,
  },
  '04_taunt': {
    id: '04_taunt',
    alias: 'taunt',
    category: 'action',
    label: '04 / TAUNT',
    labelAr: '04 / سخرية',
    body_tx: 200,
    body_ty: 192,
    body_rot: 9,
    l_wing: [-60, 16, -54, 0.95],
    r_wing: [60, -8, 16, 1.04],
    eyes: 'taunt',
    eye_dx: 5,
    eye_dy: -1,
    prop: 'taunt_smudges',
    shadow_scale: 0.96,
    wings_in_front: false,
  },
  '05_sneak': {
    id: '05_sneak',
    alias: 'sneak',
    category: 'action',
    label: '05 / SNEAK',
    labelAr: '05 / تسلّل',
    body_tx: 204,
    body_ty: 212,
    body_rot: 13,
    l_wing: [-54, 24, -68, 0.88],
    r_wing: [56, 24, 52, 0.88],
    eyes: 'narrow',
    eye_dx: 9,
    eye_dy: 2,
    prop: null,
    shadow_scale: 1.1,
    wings_in_front: false,
  },
  '06_fog_cast': {
    id: '06_fog_cast',
    alias: 'fog_cast',
    category: 'action',
    label: '06 / FOG CAST',
    labelAr: '06 / بثّ الضباب',
    body_tx: 200,
    body_ty: 188,
    body_rot: -4,
    l_wing: [-48, 22, 16, 1.02],
    r_wing: [48, 22, -16, 1.02],
    eyes: 'glare',
    eye_dx: 0,
    eye_dy: -1,
    prop: 'fog_cloud',
    shadow_scale: 0.94,
    wings_in_front: true,
  },
  '07_speaking': {
    id: '07_speaking',
    alias: 'speaking',
    category: 'core',
    label: '07 / SPEAKING',
    labelAr: '07 / تذمّر وكلام',
    body_tx: 200,
    body_ty: 198,
    body_rot: -3,
    l_wing: [-58, 14, -28, 0.95],
    r_wing: [58, 10, 28, 0.98],
    eyes: 'speaking',
    eye_dx: 0,
    eye_dy: -1,
    prop: null,
    shadow_scale: 1.0,
    wings_in_front: false,
  },
  '08_annoyed': {
    id: '08_annoyed',
    alias: 'annoyed',
    category: 'reaction',
    label: '08 / ANNOYED',
    labelAr: '08 / منزعج',
    body_tx: 200,
    body_ty: 194,
    body_rot: 0,
    l_wing: [-64, 0, -6, 1.06],
    r_wing: [64, 0, 6, 1.06],
    eyes: 'angry',
    eye_dx: 0,
    eye_dy: 0,
    prop: 'anger_sparks',
    shadow_scale: 1.02,
    wings_in_front: false,
  },
  '09_head_shake': {
    id: '09_head_shake',
    alias: 'no',
    category: 'action',
    label: '09 / STUBBORN NO',
    labelAr: '09 / عناد ورفض',
    body_tx: 200,
    body_ty: 202,
    body_rot: 0,
    l_wing: [-56, 24, -48, 0.9],
    r_wing: [56, 24, 48, 0.9],
    eyes: 'glare',
    eye_dx: 0,
    eye_dy: 0,
    prop: null,
    shadow_scale: 1.04,
    wings_in_front: false,
  },
  '10_hit': {
    id: '10_hit',
    alias: 'hit',
    category: 'reaction',
    label: '10 / HIT STAGGER',
    labelAr: '10 / صدمة',
    body_tx: 192,
    body_ty: 190,
    body_rot: -16,
    l_wing: [-66, 26, -78, 0.92],
    r_wing: [66, 10, 74, 0.92],
    eyes: 'shock',
    eye_dx: -4,
    eye_dy: -2,
    prop: 'dust_poof',
    shadow_scale: 0.9,
    wings_in_front: false,
  },
  '11_defeated': {
    id: '11_defeated',
    alias: 'defeated',
    category: 'reaction',
    label: '11 / DEFEATED',
    labelAr: '11 / مهزوم',
    body_tx: 200,
    body_ty: 230,
    body_rot: 3,
    l_wing: [-52, 54, -84, 0.86],
    r_wing: [52, 54, 84, 0.86],
    eyes: 'sulk',
    eye_dx: 0,
    eye_dy: 3,
    prop: null,
    shadow_scale: 1.18,
    wings_in_front: false,
  },
  '12_banished': {
    id: '12_banished',
    alias: 'banished',
    category: 'reaction',
    label: '12 / BANISHED',
    labelAr: '12 / تبدّد وتلاشى',
    body_tx: 200,
    body_ty: 176,
    body_rot: 0,
    l_wing: [-44, 24, -90, 0.72],
    r_wing: [44, 24, 90, 0.72],
    eyes: 'shock',
    eye_dx: 0,
    eye_dy: 0,
    prop: 'dust_poof',
    shadow_scale: 0.45,
    wings_in_front: false,
  },
});

const STATE_LIST = Object.freeze(Object.values(STATES));

const STATE_ALIASES = Object.freeze({
  smug: '01_smug',
  lurk: '02_lurk',
  idle: '02_lurk',
  blocking: '03_blocking',
  guard: '03_blocking',
  taunt: '04_taunt',
  mock: '04_taunt',
  sneak: '05_sneak',
  prowl: '05_sneak',
  fog_cast: '06_fog_cast',
  confuse: '06_fog_cast',
  speaking: '07_speaking',
  annoyed: '08_annoyed',
  angry: '08_annoyed',
  no: '09_head_shake',
  head_shake: '09_head_shake',
  hit: '10_hit',
  stagger: '10_hit',
  defeated: '11_defeated',
  sulk: '11_defeated',
  banished: '12_banished',
  poof: '12_banished',
});

function resolveState(name) {
  if (!name) return STATES['02_lurk'];
  const key = String(name).trim().toLowerCase();
  if (STATES[key]) return STATES[key];
  if (STATE_ALIASES[key]) return STATES[STATE_ALIASES[key]];
  return STATES['02_lurk'];
}

function resolveMotionStyle(name) {
  const key = String(name || '').trim().toLowerCase();
  if (MOTION_STYLES[key]) return MOTION_STYLES[key];
  return MOTION_STYLES.heavy;
}

function resolveTravelStyle(style, { distance = 0, viewportDiag = 1200, arriveState = '', reducedMotion = false } = {}) {
  const key = String(style || 'auto').trim().toLowerCase();
  if (reducedMotion) return TRAVEL_STYLES.vanish;
  if (key !== 'auto' && TRAVEL_STYLES[key]) return TRAVEL_STYLES[key];
  if (viewportDiag > 0 && distance > viewportDiag * 0.65) return TRAVEL_STYLES.vanish;
  const st = resolveState(arriveState).id;
  if (st === '05_sneak') return TRAVEL_STYLES.creep;
  if (st === '03_blocking' || st === '08_annoyed' || st === '06_fog_cast') return TRAVEL_STYLES.lunge;
  return TRAVEL_STYLES.lumber;
}

/**
 * Smogblot — 3D-Shaded 8-Layer Rectangular Monolith Inline SVG Rig (v1.0.0)
 *
 * Rigid flat-topped cracked charcoal-slate rectangle, wide recessed slit visor,
 * smug dull-amber eyes, tattered rusty-ash anti-wings, drifting smog wisps,
 * and unique instance-scoped <defs> IDs.
 */

// Tattered, crooked dark-ash anti-wing shard (pivot at inner shoulder 0,0)
const TATTERED_WING_PATH =
  'M 0,0 L -18,-28 L -42,-46 L -74,-58 L -62,-32 L -70,-16 L -50,-14 L -56,6 L -34,-2 L -28,14 L -12,4 Z';

let uidCounter = 0;

function buildSmogblotSvg(prefix) {
  const p = prefix || `sb${++uidCounter}`;
  return `
<svg class="sb-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Smogblot rival of ignorance">
  <defs>
    <!-- Matte Cracked Charcoal-Slate Rectangular Block -->
    <linearGradient id="${p}-slate-front" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#4A5260"/>
      <stop offset="48%" stop-color="#313742"/>
      <stop offset="85%" stop-color="#222730"/>
      <stop offset="100%" stop-color="#171B22"/>
    </linearGradient>

    <!-- Flat Beveled Monolith Top Face -->
    <linearGradient id="${p}-slate-top" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6A7382"/>
      <stop offset="100%" stop-color="#3F4652"/>
    </linearGradient>

    <!-- Dusty Grime Bottom Overlay -->
    <linearGradient id="${p}-grime" x1="0%" y1="65%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6B6559" stop-opacity="0"/>
      <stop offset="100%" stop-color="#6B6559" stop-opacity="0.34"/>
    </linearGradient>

    <!-- Recessed Dark Slit Visor -->
    <linearGradient id="${p}-visor" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#090B0F"/>
      <stop offset="55%" stop-color="#151A22"/>
      <stop offset="100%" stop-color="#1F242D"/>
    </linearGradient>

    <!-- Tattered Rusty-Ash Wing Shard -->
    <linearGradient id="${p}-wing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#585F6B"/>
      <stop offset="58%" stop-color="#3B3F47"/>
      <stop offset="100%" stop-color="#6E4B32"/>
    </linearGradient>

    <!-- Dull Smug Amber Eye Glow -->
    <filter id="${p}-amber-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3.2" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <!-- Murky Smudge Ground Shadow -->
    <radialGradient id="${p}-smudge" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#14171D" stop-opacity="0.46"/>
      <stop offset="58%" stop-color="#2A2F38" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#2A2F38" stop-opacity="0"/>
    </radialGradient>

    <!-- Smog Cloud Wisp Gradient -->
    <radialGradient id="${p}-smog" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#4A5260" stop-opacity="0.65"/>
      <stop offset="65%" stop-color="#2D333D" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#2D333D" stop-opacity="0"/>
    </radialGradient>

    <filter id="${p}-drop" x="-30%" y="-25%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#14171D" flood-opacity="0.28"/>
    </filter>
  </defs>

  <!-- Layer 1: Murky Smudge Ground Shadow -->
  <g data-layer="ground-shadow" transform="translate(200,334) scale(1,1)">
    <ellipse cx="0" cy="0" rx="68" ry="12" fill="url(#${p}-smudge)"/>
  </g>

  <!-- Main Animated Villain Rig -->
  <g data-layer="smog-rig" transform="translate(200,206) rotate(0)" filter="url(#${p}-drop)">
    <!-- Ambient Drifting Grey Smog Wisps -->
    <g data-layer="smog-wisps">
      <circle data-wisp="0" cx="-62" cy="-24" r="14" fill="url(#${p}-smog)"/>
      <circle data-wisp="1" cx="64"  cy="-18" r="16" fill="url(#${p}-smog)"/>
      <circle data-wisp="2" cx="-46" cy="48"  r="12" fill="url(#${p}-smog)"/>
      <circle data-wisp="3" cx="48"  cy="54"  r="13" fill="url(#${p}-smog)"/>
    </g>

    <!-- Layer 2 (Back Slot): Tattered Anti-Wings -->
    <g data-slot="wings-back">
      <g data-layer="wing-left" transform="translate(-56,20) rotate(-40) scale(0.9)">
        <path d="${TATTERED_WING_PATH}" fill="url(#${p}-wing)" stroke="#1C2027" stroke-width="1.3" stroke-linejoin="round"/>
      </g>
      <g data-layer="wing-right" transform="translate(56,20) rotate(40) scale(-0.9,0.9)">
        <path d="${TATTERED_WING_PATH}" fill="url(#${p}-wing)" stroke="#1C2027" stroke-width="1.3" stroke-linejoin="round"/>
      </g>
    </g>

    <!-- Layer 3: Rigid Flat-Topped Rectangular Cracked Slate Monolith -->
    <g data-layer="body-block">
      <!-- 3D Flat Top Bevel Plane -->
      <polygon points="-50,-84 50,-84 56,-74 -56,-74" fill="url(#${p}-slate-top)" stroke="#1C2027" stroke-width="1.4" stroke-linejoin="round"/>
      <!-- Main Straight Vertical Rectangular Block -->
      <rect x="-56" y="-74" width="112" height="164" rx="5" fill="url(#${p}-slate-front)" stroke="#181C23" stroke-width="1.8"/>
      <!-- Dusty Bottom Grime Overlay -->
      <rect x="-56" y="-74" width="112" height="164" rx="5" fill="url(#${p}-grime)"/>
      <!-- Chiseled Edge Highlight & Cracks -->
      <line x1="-54" y1="-72" x2="54" y2="-72" stroke="#7A8494" stroke-width="1.4" opacity="0.45"/>
      <path d="M -55,34 L -36,42 L -26,56 M -36,42 L -44,62" fill="none" stroke="#14171D" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
      <path d="M 55,48 L 38,56 L 28,74 M 38,56 L 42,76" fill="none" stroke="#14171D" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 18,-74 L 12,-60 L 22,-52" fill="none" stroke="#14171D" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    </g>

    <!-- Layer 4: Wide Recessed Rectangular Slit Visor -->
    <g data-layer="visor-slit">
      <!-- Recessed Dark Bevel Frame -->
      <rect x="-44" y="-52" width="88" height="44" rx="4" fill="#0B0D12" stroke="#596270" stroke-width="1.5"/>
      <rect x="-41" y="-49" width="82" height="38" rx="3" fill="url(#${p}-visor)"/>
      <!-- Subtle Cracked Glass Hairline -->
      <path d="M 24,-49 L 18,-36 L 26,-26" fill="none" stroke="#6A7382" stroke-width="1" opacity="0.42"/>
      <!-- Harsh Overhanging Rectangular Brow Shadow -->
      <rect x="-42" y="-50" width="84" height="8" fill="#090B0F" opacity="0.65"/>
    </g>

    <!-- Layer 5: Expressive Dull-Amber Villain Eyes + Glitch Voice Bar -->
    <g data-layer="visor-eyes" transform="translate(0,-30)" filter="url(#${p}-amber-glow)">
      <g data-layer="eyes-blink">
        <!-- Smug Half-Lidded Eyes (Default) -->
        <g data-eyes="smug">
          <path d="M -30,-3 L -8,-1 C -8,8 -28,9 -30,-3 Z" fill="#F2A83B"/>
          <path d="M 8,-1 L 30,-3 C 28,9 8,8 8,-1 Z" fill="#F2A83B"/>
          <circle cx="-18" cy="2" r="2.2" fill="#FFE299"/>
          <circle cx="18" cy="2" r="2.2" fill="#FFE299"/>
        </g>

        <!-- Hostile Glare (Blocking / Fog Cast / Stubborn No) -->
        <g data-eyes="glare" opacity="0">
          <polygon points="-31,-7 -7,1 -10,9 -29,6" fill="#F2A83B"/>
          <polygon points="31,-7 7,1 10,9 29,6" fill="#F2A83B"/>
          <circle cx="-17" cy="2.5" r="2" fill="#FFE299"/>
          <circle cx="17" cy="2.5" r="2" fill="#FFE299"/>
        </g>

        <!-- Taunt / Cocky Asymmetric Smirk Eyes -->
        <g data-eyes="taunt" opacity="0">
          <path d="M -31,-2 L -9,-6 C -9,6 -29,8 -31,-2 Z" fill="#F2A83B"/>
          <path d="M 9,0 L 31,-2 C 29,7 9,7 9,0 Z" fill="#F2A83B"/>
          <circle cx="-19" cy="-1" r="2.3" fill="#FFE299"/>
          <circle cx="19" cy="2" r="1.9" fill="#FFE299"/>
        </g>

        <!-- Narrow Scheming Eyes (Sneak) -->
        <g data-eyes="narrow" opacity="0">
          <rect x="-30" y="-2" width="21" height="5.5" rx="1.5" fill="#F2A83B"/>
          <rect x="9" y="-2" width="21" height="5.5" rx="1.5" fill="#F2A83B"/>
        </g>

        <!-- Speaking Eyes (Irritable Grumble) -->
        <g data-eyes="speaking" opacity="0">
          <polygon points="-30,-9 -9,-3 -11,3 -28,2" fill="#F2A83B"/>
          <polygon points="30,-9 9,-3 11,3 28,2" fill="#F2A83B"/>
        </g>

        <!-- Angry Furrowed Eyes (Annoyed) -->
        <g data-eyes="angry" opacity="0">
          <polygon points="-32,-10 -6,2 -9,10 -30,6" fill="#FF7B3B"/>
          <polygon points="32,-10 6,2 9,10 30,6" fill="#FF7B3B"/>
          <circle cx="-18" cy="2" r="2.2" fill="#FFF0C2"/>
          <circle cx="18" cy="2" r="2.2" fill="#FFF0C2"/>
        </g>

        <!-- Shocked Hit Eyes (X X) -->
        <g data-eyes="shock" opacity="0">
          <path d="M -27,-7 L -11,7 M -11,-7 L -27,7" stroke="#F2A83B" stroke-width="4" stroke-linecap="square"/>
          <path d="M 11,-7 L 27,7 M 27,-7 L 11,7" stroke="#F2A83B" stroke-width="4" stroke-linecap="square"/>
        </g>

        <!-- Defeated Sulk Eyes (Droopy) -->
        <g data-eyes="sulk" opacity="0">
          <path d="M -30,3 L -9,-3 C -9,7 -28,9 -30,3 Z" fill="#C98A2E" opacity="0.85"/>
          <path d="M 9,-3 L 30,3 C 28,9 9,7 9,-3 Z" fill="#C98A2E" opacity="0.85"/>
        </g>
      </g>

      <!-- Jagged Amber Glitch Voice Equalizer -->
      <g data-layer="voice-wave" transform="translate(0,11)" opacity="0">
        <rect data-vbar="0" x="-16" y="-2" width="4" height="4" fill="#F2A83B"/>
        <rect data-vbar="1" x="-9"  y="-2" width="4" height="4" fill="#FF7B3B"/>
        <rect data-vbar="2" x="-2"  y="-2" width="4" height="4" fill="#FFE299"/>
        <rect data-vbar="3" x="5"   y="-2" width="4" height="4" fill="#FF7B3B"/>
        <rect data-vbar="4" x="12"  y="-2" width="4" height="4" fill="#F2A83B"/>
      </g>
    </g>

    <!-- Layer 6 (Front Slot): Wings move here in 06_fog_cast -->
    <g data-slot="wings-front"></g>

    <!-- Layer 7: Villain Props -->
    <g data-layer="villain-props">
      <!-- 04: Taunt Crooked Smudge Question Blots -->
      <g data-prop="taunt_smudges" opacity="0">
        <g data-blot="0" transform="translate(68,-72)">
          <circle r="14" fill="#2A2F38" stroke="#F2A83B" stroke-width="1.6"/>
          <text x="0" y="5" text-anchor="middle" fill="#F2A83B" font-size="16" font-weight="900" font-family="system-ui,sans-serif">?</text>
        </g>
        <g data-blot="1" transform="translate(-66,-64) scale(0.78)">
          <circle r="14" fill="#2A2F38" stroke="#7A5438" stroke-width="1.6"/>
          <text x="0" y="5" text-anchor="middle" fill="#FFE299" font-size="16" font-weight="900" font-family="system-ui,sans-serif">?</text>
        </g>
      </g>

      <!-- 06: Swirling Confusion Fog Ring -->
      <g data-prop="fog_cloud" opacity="0">
        <circle data-fog="0" cx="-46" cy="-10" r="26" fill="url(#${p}-smog)"/>
        <circle data-fog="1" cx="46"  cy="-6"  r="28" fill="url(#${p}-smog)"/>
        <circle data-fog="2" cx="0"   cy="-74" r="30" fill="url(#${p}-smog)"/>
      </g>

      <!-- 08: Jagged Anger Sparks -->
      <g data-prop="anger_sparks" opacity="0">
        <path data-bolt="0" d="M 52,-86 L 68,-96 L 62,-80 L 76,-84" fill="none" stroke="#FF7B3B" stroke-width="3.2" stroke-linecap="square"/>
        <path data-bolt="1" d="M -52,-84 L -68,-94 L -62,-78 L -76,-82" fill="none" stroke="#F2A83B" stroke-width="3.2" stroke-linecap="square"/>
      </g>

      <!-- 10 / 12: Hit & Banish Grey Dust Poof -->
      <g data-prop="dust_poof" opacity="0">
        <circle data-poof="0" cx="-54" cy="-42" r="14" fill="#585F6B" opacity="0.72"/>
        <circle data-poof="1" cx="56"  cy="-38" r="16" fill="#3B424E" opacity="0.72"/>
        <circle data-poof="2" cx="0"   cy="-92" r="15" fill="#6A7382" opacity="0.68"/>
        <circle data-poof="3" cx="-36" cy="64"  r="12" fill="#4A5260" opacity="0.65"/>
        <circle data-poof="4" cx="40"  cy="62"  r="13" fill="#3B424E" opacity="0.65"/>
      </g>
    </g>
  </g>
</svg>`.trim();
}

/**
 * Smogblot — Zero-Dependency Interactive Villain Rival Engine (v1.0.0)
 *
 * Companion rival to @bayan-edu/compa (The Luminous Sprite).
 * Built Bayan-first (bayanclass.com ES modules) and SCORM 1.2 / WordPress safe
 * (Shadow DOM isolation, zero external network calls, zero WASM, zero dependencies).
 */


const DEFAULT_CSS = `
:host{display:inline-block;position:relative;width:var(--smog-size,180px);height:var(--smog-size,180px);user-select:none;-webkit-tap-highlight-color:transparent;font-family:'Readex Pro','Almarai','Cairo',system-ui,-apple-system,sans-serif;contain:layout style}
.sb-root{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.sb-svg{width:100%;height:100%;overflow:visible;display:block}
[data-eyes],[data-layer="voice-wave"]{transition:opacity 140ms ease}
.sb-bubble{position:absolute;bottom:calc(100% - 14px);inset-inline-start:50%;transform:translateX(-50%) translateY(6px) scale(0.96);min-width:160px;max-width:260px;padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.45;font-weight:700;opacity:0;pointer-events:none;box-shadow:0 12px 28px rgba(10,12,16,0.32);transition:opacity 180ms ease,transform 220ms ease;z-index:4;text-align:start;background:#232832;color:#FFE299;border:2px solid #585F6B}
:host([dir="rtl"]) .sb-bubble,.sb-root[dir="rtl"] .sb-bubble{transform:translateX(50%) translateY(6px) scale(0.96)}
.sb-bubble.is-visible{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0) scale(1)}
:host([dir="rtl"]) .sb-bubble.is-visible,.sb-root[dir="rtl"] .sb-bubble.is-visible{transform:translateX(50%) translateY(0) scale(1)}
@media (prefers-reduced-motion:reduce){.sb-bubble,[data-eyes],[data-layer="voice-wave"]{transition:opacity 180ms linear}}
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

class SmogblotController {
  constructor(root, options = {}) {
    this.root = root;
    this.motionStyle = resolveMotionStyle(options.motionStyle || 'heavy').id;
    this.reducedMotion =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.state = resolveState(options.state || '02_lurk');
    this.audioLevel = 0;
    this.gazeOffset = { x: 0, y: 0 };
    this._travelMotion = { active: false, bankDeg: 0, sweepDeg: 0, gazeX: 0, gazeY: 0 };
    this._yawDeg = 0;
    this._targetYawDeg = 0;
    this._wingsInFront = false;
    this._raf = null;
    this._lastTs = 0;
    this._startTs = 0;
    this._stateEnteredAt = 0;
    this._blinkTimer = null;
    this._blinkActive = false;
    this._bubbleTimer = null;
    this._wingQueue = [];

    const st = this.state;
    this.springs = {
      bodyTx: makeSpring(st.body_tx),
      bodyTy: makeSpring(st.body_ty),
      bodyRot: makeSpring(st.body_rot),
      shadowScale: makeSpring(st.shadow_scale),
      eyeDx: makeSpring(st.eye_dx),
      eyeDy: makeSpring(st.eye_dy),
      lTx: makeSpring(st.l_wing[0]),
      lTy: makeSpring(st.l_wing[1]),
      lRot: makeSpring(st.l_wing[2]),
      lScale: makeSpring(st.l_wing[3]),
      rTx: makeSpring(st.r_wing[0]),
      rTy: makeSpring(st.r_wing[1]),
      rRot: makeSpring(st.r_wing[2]),
      rScale: makeSpring(st.r_wing[3]),
      propScale: makeSpring(st.prop ? 1 : 0),
    };

    this._queryLayers();
    this._applyEyeMode(st.eyes);
    this._applyPropMode(st.prop || null);
    this._syncWingSlot(Boolean(st.wings_in_front));
    this._renderFrame(0, 0.016);
    this.start();
  }

  _queryLayers() {
    const q = sel => this.root.querySelector(sel);
    const qa = sel => Array.from(this.root.querySelectorAll(sel));
    this.els = {
      rootWrap: q('.sb-root'),
      bubble: q('.sb-bubble'),
      shadow: q('[data-layer="ground-shadow"]'),
      rig: q('[data-layer="smog-rig"]'),
      wisps: qa('[data-wisp]'),
      wingsBack: q('[data-slot="wings-back"]'),
      wingsFront: q('[data-slot="wings-front"]'),
      wingL: q('[data-layer="wing-left"]'),
      wingR: q('[data-layer="wing-right"]'),
      visorSlit: q('[data-layer="visor-slit"]'),
      visorEyes: q('[data-layer="visor-eyes"]'),
      eyesBlink: q('[data-layer="eyes-blink"]'),
      voiceWave: q('[data-layer="voice-wave"]'),
      voiceBars: qa('[data-vbar]'),
      eyeGroups: qa('[data-eyes]'),
      props: {
        taunt_smudges: q('[data-prop="taunt_smudges"]'),
        fog_cloud: q('[data-prop="fog_cloud"]'),
        anger_sparks: q('[data-prop="anger_sparks"]'),
        dust_poof: q('[data-prop="dust_poof"]'),
      },
      blots: qa('[data-blot]'),
      fogs: qa('[data-fog]'),
      bolts: qa('[data-bolt]'),
      poofs: qa('[data-poof]'),
    };
  }

  get tuning() {
    return MOTION_STYLES[this.motionStyle] || MOTION_STYLES.heavy;
  }

  setState(name, opts = {}) {
    const next = resolveState(name);
    this.state = next;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._stateEnteredAt = now;

    this.springs.bodyTx.target = next.body_tx;
    this.springs.bodyTy.target = next.body_ty;
    this.springs.bodyRot.target = next.body_rot;
    this.springs.shadowScale.target = next.shadow_scale;
    this.springs.eyeDx.target = next.eye_dx;
    this.springs.eyeDy.target = next.eye_dy;

    if (next.prop) {
      this.springs.propScale.x = 0.08;
      this.springs.propScale.v = this.reducedMotion ? 0 : 7;
      this.springs.propScale.target = 1;
    } else {
      this.springs.propScale.target = 0;
    }

    const lag = this.reducedMotion ? 0 : MOTION_PHYSICS.wingLagMs;
    this._wingQueue.push({
      applyAt: now + lag,
      l: next.l_wing,
      r: next.r_wing,
      inFront: Boolean(next.wings_in_front),
    });

    if (!this.reducedMotion && next.id === '10_hit') {
      this.springs.bodyTx.v -= 220;
      this.springs.bodyRot.v -= 140;
    }

    this._applyEyeMode(next.eyes);
    this._applyPropMode(next.prop || null);

    if (this.reducedMotion || opts.immediate) {
      this._snapToTargets();
    }
    return next.id;
  }

  setMotionStyle(style) {
    this.motionStyle = resolveMotionStyle(style).id;
    return this.motionStyle;
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
    if (this.reducedMotion) this._snapToTargets();
  }

  lookAt(nx, ny) {
    this.gazeOffset.x = clamp(Number(nx) || 0, -1, 1) * 9;
    this.gazeOffset.y = clamp(Number(ny) || 0, -1, 1) * 4;
  }

  resetGaze() {
    this.gazeOffset.x = 0;
    this.gazeOffset.y = 0;
  }

  setAudioLevel(level) {
    this.audioLevel = clamp(Number(level) || 0, 0, 1);
  }

  setTravelMotion({ active = false, bankDeg = 0, sweepDeg = 0, gazeX = 0, gazeY = 0 } = {}) {
    this._travelMotion = { active: Boolean(active), bankDeg, sweepDeg, gazeX, gazeY };
  }

  setYaw(deg = 0, { instant = false } = {}) {
    this._targetYawDeg = Number(deg) || 0;
    if (instant) this._yawDeg = this._targetYawDeg;
  }

  say(text, { durationMs = 0, dir } = {}) {
    const b = this.els.bubble;
    if (!b) return;
    if (this._bubbleTimer) clearTimeout(this._bubbleTimer);
    if (!text) {
      this.hideBubble();
      return;
    }
    b.textContent = text;
    if (dir && this.els.rootWrap) this.els.rootWrap.setAttribute('dir', dir);
    b.classList.add('is-visible');
    if (durationMs > 0) this._bubbleTimer = setTimeout(() => this.hideBubble(), durationMs);
  }

  hideBubble() {
    this.els.bubble?.classList.remove('is-visible');
  }

  blink() {
    if (this.reducedMotion) return;
    if (this.state.eyes === 'shock' || this.state.eyes === 'sulk') return;
    this._blinkActive = true;
    setTimeout(() => { this._blinkActive = false; }, 140);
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
    if (this._raf != null && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this._raf);
    this._raf = null;
    if (this._blinkTimer) clearTimeout(this._blinkTimer);
    if (this._bubbleTimer) clearTimeout(this._bubbleTimer);
  }

  _scheduleBlink() {
    if (this._blinkTimer) clearTimeout(this._blinkTimer);
    const [minMs, maxMs] = MOTION_PHYSICS.blinkIntervalMs;
    this._blinkTimer = setTimeout(() => {
      this.blink();
      this._scheduleBlink();
    }, minMs + Math.random() * (maxMs - minMs));
  }

  _applyEyeMode(mode) {
    for (const g of this.els.eyeGroups) {
      g.style.opacity = g.dataset.eyes === mode ? '1' : '0';
    }
  }

  _applyPropMode(propName) {
    for (const [key, el] of Object.entries(this.els.props)) {
      if (el) el.setAttribute('opacity', key === propName ? '1' : '0');
    }
  }

  _syncWingSlot(inFront) {
    if (inFront === this._wingsInFront) return;
    this._wingsInFront = inFront;
    const slot = inFront ? this.els.wingsFront : this.els.wingsBack;
    if (slot && this.els.wingL && this.els.wingR) {
      slot.appendChild(this.els.wingL);
      slot.appendChild(this.els.wingR);
    }
  }

  _snapToTargets() {
    const st = this.state;
    this._wingQueue.length = 0;
    this.springs.lTx.target = st.l_wing[0];
    this.springs.lTy.target = st.l_wing[1];
    this.springs.lRot.target = st.l_wing[2];
    this.springs.lScale.target = st.l_wing[3];
    this.springs.rTx.target = st.r_wing[0];
    this.springs.rTy.target = st.r_wing[1];
    this.springs.rRot.target = st.r_wing[2];
    this.springs.rScale.target = st.r_wing[3];
    this._syncWingSlot(Boolean(st.wings_in_front));
    for (const k of Object.keys(this.springs)) {
      this.springs[k].x = this.springs[k].target;
      this.springs[k].v = 0;
    }
    this._renderFrame(typeof performance !== 'undefined' ? performance.now() : 0, 0.016);
  }

  _flushWingQueue(now) {
    while (this._wingQueue.length && now >= this._wingQueue[0].applyAt) {
      const item = this._wingQueue.shift();
      this.springs.lTx.target = item.l[0];
      this.springs.lTy.target = item.l[1];
      this.springs.lRot.target = item.l[2];
      this.springs.lScale.target = item.l[3];
      this.springs.rTx.target = item.r[0];
      this.springs.rTy.target = item.r[1];
      this.springs.rRot.target = item.r[2];
      this.springs.rScale.target = item.r[3];
      this._syncWingSlot(item.inFront);
    }
  }

  _renderFrame(ts, dt) {
    const now = ts || (typeof performance !== 'undefined' ? performance.now() : 0);
    this._flushWingQueue(now);

    const t = (now - (this._startTs || now)) / 1000;
    const stElapsed = Math.max(0, (now - (this._stateEnteredAt || now)) / 1000);
    const { springStiffness, springDamping, idleFloatPx, gestureAmp } = this.tuning;
    const sp = this.springs;

    if (!this.reducedMotion) {
      for (const k of ['bodyTx', 'bodyTy', 'bodyRot', 'shadowScale']) {
        stepSpring(sp[k], springStiffness, springDamping, dt);
      }
      stepSpring(sp.eyeDx, 210, 22, dt);
      stepSpring(sp.eyeDy, 210, 22, dt);
      for (const k of ['lTx', 'lTy', 'lRot', 'lScale', 'rTx', 'rTy', 'rRot', 'rScale']) {
        stepSpring(sp[k], springStiffness * 0.8, springDamping * 0.9, dt);
      }
      stepSpring(sp.propScale, 200, 16, dt);
    }

    const id = this.state.id;
    const isDefeated = id === '11_defeated';
    const isBanished = id === '12_banished';
    const isAnnoyed = id === '08_annoyed';
    const isTaunt = id === '04_taunt';
    const isSneak = id === '05_sneak';
    const isFog = id === '06_fog_cast';
    const isSpeaking = id === '07_speaking';
    const isNo = id === '09_head_shake';

    let voiceEnv = this.audioLevel;
    if (isSpeaking && voiceEnv < 0.05) {
      voiceEnv = this.reducedMotion
        ? 0.55
        : clamp((0.4 + 0.35 * Math.sin(t * 11.2) + 0.25 * Math.sin(t * 19.7)) * (Math.sin(t * 1.7) > -0.6 ? 1 : 0.14), 0.1, 1);
    }
    const speakingActive = isSpeaking || this.audioLevel > 0.04;

    const floatY = this.reducedMotion || isDefeated ? 0 : Math.sin(t * 1.8) * idleFloatPx;
    const wingWave = this.reducedMotion || isDefeated ? 0 : Math.sin(t * 1.8 - 0.45) * 4;

    // State-specific villain motion
    const annoyedJitterX = !this.reducedMotion && isAnnoyed ? Math.sin(t * 42) * 2.8 * gestureAmp : 0;
    const annoyedJitterY = !this.reducedMotion && isAnnoyed ? Math.cos(t * 36) * 1.8 * gestureAmp : 0;
    const tauntSwagger = !this.reducedMotion && isTaunt ? Math.sin(t * 4.2) * 5.5 * gestureAmp : 0;
    const sneakCreepX = !this.reducedMotion && isSneak ? Math.sin(t * 2.2) * 8 * gestureAmp : 0;
    const noPhase = !this.reducedMotion && isNo ? Math.sin(t * 8.6) : 0;
    const banishP = isBanished ? clamp(stElapsed / 1.1, 0, 1) : 0;
    const banishScale = isBanished && !this.reducedMotion ? Math.max(0.15, 1 - banishP * 0.78) : 1;
    const banishRot = isBanished && !this.reducedMotion ? banishP * 320 : 0;
    const banishOp = isBanished ? Math.max(0.12, 1 - banishP * 0.85) : 1;

    // Apply Rig transform
    if (this.els.rig) {
      const tx = (sp.bodyTx.x + annoyedJitterX + sneakCreepX + noPhase * 3.5).toFixed(2);
      const ty = (sp.bodyTy.x + floatY + annoyedJitterY - (speakingActive ? voiceEnv * 3 : 0)).toFixed(2);
      const rot = (
        sp.bodyRot.x +
        tauntSwagger -
        noPhase * 4.2 +
        banishRot +
        (this._travelMotion.active ? this._travelMotion.bankDeg : 0)
      ).toFixed(2);
      this.els.rig.setAttribute('opacity', banishOp.toFixed(2));
      this.els.rig.setAttribute('transform', `translate(${tx},${ty}) rotate(${rot}) scale(${banishScale.toFixed(3)})`);
    }

    if (this.els.shadow) {
      const sScale = Math.max(0.35, sp.shadowScale.x * banishScale - floatY * 0.008).toFixed(3);
      this.els.shadow.setAttribute('transform', `translate(${(200 + sneakCreepX * 0.6).toFixed(1)},334) scale(${sScale},1)`);
    }

    // Ambient smog wisps
    this.els.wisps.forEach((w, idx) => {
      if (this.reducedMotion) return;
      const cyc = (t * 0.42 + idx * 0.25) % 1;
      const dy = -cyc * 26;
      const dx = Math.sin(t * 1.5 + idx * 2) * 6;
      const op = cyc < 0.25 ? cyc / 0.25 : 1 - (cyc - 0.25) / 0.75;
      w.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`);
      w.setAttribute('opacity', (clamp(op, 0, 1) * 0.62).toFixed(2));
    });

    // Smooth continuous 3D horizontal Y-axis yaw rotation (natural 3/4 side profile facing opponent!)
    this._yawDeg += (this._targetYawDeg - this._yawDeg) * Math.min(1, 1 - Math.exp(-dt * 10.5));
    const useYaw3D = Math.abs(this._yawDeg) > 0.5 && !this.reducedMotion;
    const yawRad = (this._yawDeg * Math.PI) / 180;
    const yawCos = useYaw3D ? Math.cos(yawRad) : 1;
    const yawSin = useYaw3D ? Math.sin(yawRad) : 0;

    if (useYaw3D && this.els.wingsFront && this.els.wingsBack && this.els.wingL && this.els.wingR) {
      if (yawSin < 0) {
        if (this.els.wingR.parentNode !== this.els.wingsFront) this.els.wingsFront.appendChild(this.els.wingR);
        if (this.els.wingL.parentNode !== this.els.wingsBack) this.els.wingsBack.appendChild(this.els.wingL);
      } else {
        if (this.els.wingL.parentNode !== this.els.wingsFront) this.els.wingsFront.appendChild(this.els.wingL);
        if (this.els.wingR.parentNode !== this.els.wingsBack) this.els.wingsBack.appendChild(this.els.wingR);
      }
    }

    // Wings
    const sweep = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.sweepDeg : 0;
    const speakWing = !this.reducedMotion && speakingActive ? Math.sin(t * 6.2) * 11 * voiceEnv : 0;
    const fogWing = !this.reducedMotion && isFog ? Math.sin(t * 5.2) * 10 : 0;

    if (this.els.wingL) {
      const lTx = useYaw3D ? sp.lTx.x * yawCos : sp.lTx.x;
      const lTy = sp.lTy.x + (useYaw3D ? 5 * yawSin : 0);
      const lRot = (sp.lRot.x + wingWave - speakWing + fogWing - sweep) * (useYaw3D ? yawCos : 1);
      const lScX = sp.lScale.x * (useYaw3D ? (Math.abs(yawCos) < 0.08 ? (yawCos >= 0 ? 0.08 : -0.08) : yawCos) : 1);
      this.els.wingL.setAttribute('transform', `translate(${lTx.toFixed(1)},${lTy.toFixed(1)}) rotate(${lRot.toFixed(2)}) scale(${lScX.toFixed(3)},${sp.lScale.x.toFixed(3)})`);
    }
    if (this.els.wingR) {
      const rTx = useYaw3D ? sp.rTx.x * yawCos : sp.rTx.x;
      const rTy = sp.rTy.x - (useYaw3D ? 5 * yawSin : 0);
      const rRot = (sp.rRot.x - wingWave + speakWing - fogWing + sweep) * (useYaw3D ? yawCos : 1);
      const rScX = -sp.rScale.x * (useYaw3D ? (Math.abs(yawCos) < 0.08 ? (yawCos >= 0 ? 0.08 : -0.08) : yawCos) : 1);
      this.els.wingR.setAttribute('transform', `translate(${rTx.toFixed(1)},${rTy.toFixed(1)}) rotate(${rRot.toFixed(2)}) scale(${rScX.toFixed(3)},${sp.rScale.x.toFixed(3)})`);
    }

    // 3D Profile Slit Visor & Angry Amber Eyes
    const gx = sp.eyeDx.x + this.gazeOffset.x + (this._travelMotion.active ? this._travelMotion.gazeX : 0);
    const gy = sp.eyeDy.x + this.gazeOffset.y + (this._travelMotion.active ? this._travelMotion.gazeY : 0);
    const noVisorSx = 1 - Math.abs(noPhase) * 0.14;
    const yawVisorX = useYaw3D ? yawSin * 24 : 0;
    const yawVisorSx = useYaw3D ? Math.max(0.18, Math.abs(yawCos)) : 1;
    const yawVisorOp = useYaw3D ? Math.pow(Math.max(0, yawCos), 0.55) : 1;
    if (this.els.visorSlit) {
      this.els.visorSlit.setAttribute('opacity', yawVisorOp.toFixed(2));
      this.els.visorSlit.setAttribute('transform', `translate(${(gx * 0.35 + noPhase * 10 + yawVisorX).toFixed(2)},${(gy * 0.3).toFixed(2)}) scale(${(noVisorSx * yawVisorSx).toFixed(3)},1)`);
    }
    if (this.els.visorEyes) {
      this.els.visorEyes.setAttribute('opacity', yawVisorOp.toFixed(2));
      this.els.visorEyes.setAttribute('transform', `translate(${(gx + noPhase * 14 + yawVisorX * 1.1).toFixed(2)},${(-30 + gy).toFixed(2)}) scale(${(noVisorSx * yawVisorSx).toFixed(3)},1)`);
    }
    if (this.els.eyesBlink) {
      this.els.eyesBlink.setAttribute('transform', this._blinkActive ? 'scale(1,0.12)' : 'scale(1,1)');
    }

    // Glitch Voice Equalizer
    if (this.els.voiceWave) {
      this.els.voiceWave.style.opacity = speakingActive ? '1' : '0';
      if (speakingActive) {
        this.els.voiceBars.forEach((bar, i) => {
          const h = clamp(3 + voiceEnv * 11 * (0.4 + 0.6 * Math.abs(Math.sin(t * 15 + i * 1.4))), 2.5, 14);
          bar.setAttribute('height', h.toFixed(1));
          bar.setAttribute('y', (-h / 2).toFixed(1));
        });
      }
    }

    // Villain Props
    if (isTaunt) {
      this.els.blots.forEach((b, i) => {
        const dy = this.reducedMotion ? 0 : Math.sin(t * 3.4 + i * 2.1) * 7;
        const rot = this.reducedMotion ? 0 : Math.sin(t * 2.8 + i) * 12;
        const bx = i === 0 ? 68 : -66;
        const by = (i === 0 ? -72 : -64) + dy;
        const sc = (i === 0 ? 1 : 0.78) * Math.max(0, sp.propScale.x);
        b.setAttribute('transform', `translate(${bx},${by.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(2)})`);
      });
    }
    if (isFog) {
      this.els.fogs.forEach((f, i) => {
        const s = 0.85 + 0.25 * Math.sin(t * 3.2 + i * 1.9);
        const dx = Math.cos(t * 2.2 + i * 2) * 8;
        const dy = Math.sin(t * 2.2 + i * 2) * 6;
        f.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)}) scale(${s.toFixed(2)})`);
      });
    }
    if (isAnnoyed) {
      this.els.bolts.forEach((b, i) => {
        const op = this.reducedMotion ? 0.9 : 0.4 + 0.6 * Math.abs(Math.sin(t * 12 + i * 1.6));
        b.setAttribute('opacity', op.toFixed(2));
      });
    }
    if (id === '10_hit' || isBanished) {
      this.els.poofs.forEach((pf, i) => {
        const spread = this.reducedMotion ? 0.4 : clamp(stElapsed * 1.4, 0, 1);
        const angle = (i / 5) * Math.PI * 2;
        const dx = Math.cos(angle) * spread * 28;
        const dy = Math.sin(angle) * spread * 24;
        pf.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)}) scale(${(0.7 + spread * 0.5).toFixed(2)})`);
        pf.setAttribute('opacity', clamp(1 - spread * 0.75, 0.15, 0.85).toFixed(2));
      });
    }
  }
}

class SmogblotElement extends (typeof HTMLElement !== 'undefined' ? HTMLElement : class {}) {
  static get observedAttributes() {
    return ['state', 'motion-style', 'dir', 'size', 'reduced-motion'];
  }

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `<style>${DEFAULT_CSS}</style>
<div class="sb-root">
  <div class="sb-bubble" role="status" aria-live="polite"></div>
  ${buildSmogblotSvg()}
</div>`;
    this._controller = null;
  }

  connectedCallback() {
    if (!this._controller) {
      this._controller = new SmogblotController(this._shadow, {
        state: this.getAttribute('state') || '02_lurk',
        motionStyle: this.getAttribute('motion-style') || 'heavy',
        reducedMotion: this.hasAttribute('reduced-motion')
          ? this.getAttribute('reduced-motion') !== 'false'
          : undefined,
      });
    } else {
      this._controller.start();
    }
    this._syncSize();
  }

  disconnectedCallback() {
    this._controller?.destroy();
  }

  attributeChangedCallback(name, _o, newVal) {
    if (name === 'size') { this._syncSize(); return; }
    if (!this._controller) return;
    if (name === 'state') this._controller.setState(newVal);
    if (name === 'motion-style') this._controller.setMotionStyle(newVal);
    if (name === 'reduced-motion') this._controller.setReducedMotion(newVal !== 'false' && newVal !== null);
  }

  _syncSize() {
    const s = this.getAttribute('size');
    if (s) this.style.setProperty('--smog-size', /^\d+$/.test(s) ? `${s}px` : s);
  }

  setState(name, opts) {
    this.setAttribute('state', resolveState(name).id);
    return this._controller?.setState(name, opts);
  }

  setMotionStyle(style) {
    const id = resolveMotionStyle(style).id;
    this.setAttribute('motion-style', id);
    return this._controller?.setMotionStyle(id);
  }

  setReducedMotion(flag) {
    if (flag) this.setAttribute('reduced-motion', 'true');
    else this.removeAttribute('reduced-motion');
    this._controller?.setReducedMotion(flag);
  }

  lookAt(nx, ny) { this._controller?.lookAt(nx, ny); }
  resetGaze() { this._controller?.resetGaze(); }
  setAudioLevel(lvl) { this._controller?.setAudioLevel(lvl); }
  say(text, opts) { this._controller?.say(text, opts); }
  hideBubble() { this._controller?.hideBubble(); }
  blink() { this._controller?.blink(); }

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

  moveTo(target, opts = {}) {
    if (typeof window === 'undefined') return Promise.resolve({ x: 0, y: 0, travelStyle: 'vanish' });
    const container = opts.container || this.offsetParent || document.documentElement;
    const cRect = container.getBoundingClientRect();
    const endScale = typeof opts.arriveScale === 'number' ? opts.arriveScale : 1;

    if (!this._pos) {
      const r = this.getBoundingClientRect();
      this._pos = { x: r.left - cRect.left + r.width / 2, y: r.top - cRect.top + r.height / 2, scale: 1 };
    }
    const sx = this._pos.x;
    const sy = this._pos.y;
    const sScale = this._pos.scale;

    let tx = sx;
    let ty = sy;
    if (target && typeof target.x === 'number' && typeof target.y === 'number') {
      tx = target.x;
      ty = target.y;
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      const tr = target.getBoundingClientRect();
      tx = tr.left - cRect.left + tr.width / 2;
      ty = tr.top - cRect.top + tr.height / 2;
    }

    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);
    const diag = Math.hypot(cRect.width || 1000, cRect.height || 700);
    const resolved = resolveTravelStyle(opts.travelStyle || 'auto', {
      distance: dist,
      viewportDiag: diag,
      arriveState: opts.arriveState || '',
      reducedMotion: Boolean(this._controller?.reducedMotion),
    });

    this._cancelTravel();
    const duration = Math.max(120, opts.durationMs || resolved.durationMs || 620);
    const styleId = resolved.id;
    const easeInOut = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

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

        if (styleId === 'vanish') {
          if (p < 0.48) {
            const k = p / 0.48;
            curX = sx; curY = sy; curScale = sScale * (1 + k * 0.14); curOp = 1 - k;
          } else if (p < 0.52) {
            curX = tx; curY = ty; curOp = 0;
          } else {
            const k = (p - 0.52) / 0.48;
            curX = tx; curY = ty; curScale = endScale * (1.14 - k * 0.14); curOp = k;
          }
        } else {
          const e = easeInOut(p);
          const clunk = styleId === 'lumber' ? Math.abs(Math.sin(p * Math.PI * 3)) * -8 : 0;
          curX = sx + dx * e;
          curY = sy + dy * e + clunk;
          curScale = sScale + (endScale - sScale) * e;
          const vx = curX - prevX;
          const env = Math.sin(p * Math.PI);
          bankDeg = clamp(vx * (styleId === 'lunge' ? 1.8 : 0.9), -resolved.maxBankDeg, resolved.maxBankDeg) * env;
          sweepDeg = clamp(Math.abs(vx) * 1.4, 0, 18) * env;
        }

        prevX = curX;
        prevY = curY;
        this._pos = { x: curX, y: curY, scale: curScale };
        this.style.left = '0px';
        this.style.top = '0px';
        this.style.transformOrigin = 'center center';
        this.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${curScale.toFixed(3)})`;
        this.style.opacity = curOp.toFixed(3);
        this._controller?.setTravelMotion({ active: p < 1, bankDeg, sweepDeg, gazeX: clamp(dx * 0.02, -6, 6), gazeY: 0 });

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

function registerSmogblot(tagName = 'smogblot-rival') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, SmogblotElement);
  }
}

registerSmogblot();

global.Smogblot = { COLORS, MOTION_STYLES, TRAVEL_STYLES, MOTION_PHYSICS, STATES, STATE_LIST, STATE_ALIASES, resolveState, resolveMotionStyle, resolveTravelStyle, TATTERED_WING_PATH, buildSmogblotSvg, DEFAULT_CSS, SmogblotController, SmogblotElement, registerSmogblot };
})(typeof window !== "undefined" ? window : globalThis);
