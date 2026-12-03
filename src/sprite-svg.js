/**
 * The Luminous Sprite — Upgraded 3D-Shaded 8-Layer Inline SVG Rig (v1.3.0)
 *
 * Includes:
 *  - 13 expressive eye modes (normal, wide, thinking, speaking, happy, wink, starry, sleep, nudge, loading, retry, curious, oops)
 *  - Live 5-bar glowing cyan visor voice waveform
 *  - Flying 3x thumbs-up stream, floating hearts, Bayan gold star, chest-clap impact spark + confetti, high-five burst
 *  - 3 educational negative-feedback holographic props (retry arrow, Bayan plum dx lens, lighthearted oops slip spark)
 */

export const BAYAN_LEAF_PATH =
  'M -37.4,-100.0 L -39.0,-87.9 L -39.0,-75.3 L -39.0,-62.6 L -36.3,-50.0 ' +
  'L -31.9,-37.9 L -24.7,-25.3 L -14.8,-12.6 L -0.5,0.0 L 0.5,0.0 L 0.5,-12.6 ' +
  'L -1.1,-25.3 L -3.8,-37.9 L -7.1,-50.0 L -12.1,-62.6 L -18.1,-75.3 ' +
  'L -25.8,-87.9 L -35.2,-100.0 Z';

export const BODY_PATH =
  'M 0,-74 C 46,-74 62,-32 54,18 C 46,66 20,96 0,96 C -20,96 -46,66 -54,18 C -62,-32 -46,-74 0,-74 Z';

export const VISOR_PATH =
  'M 0,-54 C 33,-54 44,-34 42,-8 C 40,12 24,18 0,18 C -24,18 -40,12 -42,-8 C -44,-34 -33,-54 0,-54 Z';

const THUMB_ICON =
  '<rect x="-12" y="-1" width="5.2" height="11.5" rx="2.1" fill="#5EF2DF"/>' +
  '<path d="M -5,-0.5 L -1,-8.5 C -0.2,-10 2,-9.8 2.4,-8.1 L 1.7,-2.5 L 7,-2.5 C 8.7,-2.5 9.8,-1 9.4,0.6 L 7.6,8.4 C 7.2,9.9 5.9,11 4.3,11 L -5,11 Z" fill="#F6DF98"/>';

let uidCounter = 0;

export function buildSpriteSvg(prefix) {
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

    <!-- Bayan star_fx.js Gold Star Gradient -->
    <linearGradient id="${p}-star-gold" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#F6DF98"/>
      <stop offset="45%" stop-color="#DEB867"/>
      <stop offset="82%" stop-color="#BB924E"/>
      <stop offset="100%" stop-color="#916833"/>
    </linearGradient>

    <!-- Warm Coral-Rose Heart Gradient -->
    <linearGradient id="${p}-heart" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#FF9BB0"/>
      <stop offset="50%" stop-color="#FF6B8A"/>
      <stop offset="100%" stop-color="#D94568"/>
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

        <!-- Starry Eyes -->
        <g data-eyes="starry" opacity="0">
          <path d="M -17.5,-11 L -14.2,-3.3 L -6.5,0 L -14.2,3.3 L -17.5,11 L -20.8,3.3 L -28.5,0 L -20.8,-3.3 Z" fill="#F6DF98"/>
          <path d="M 17.5,-11 L 20.8,-3.3 L 28.5,0 L 20.8,3.3 L 17.5,11 L 14.2,3.3 L 6.5,0 L 14.2,-3.3 Z" fill="#F6DF98"/>
          <circle cx="-17.5" cy="0" r="2.5" fill="#FFFFFF"/>
          <circle cx="17.5" cy="0" r="2.5" fill="#FFFFFF"/>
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
      <!-- 12: Flying Thumbs-Up Stream (3 rising thumbs like floating hearts) -->
      <g data-prop="thumbs_up" opacity="0">
        <g data-thumb="0" transform="translate(68,-64)">
          <circle r="19" fill="#112E54" stroke="#5EF2DF" stroke-width="1.8" opacity="0.92"/>
          <g transform="scale(0.9)">${THUMB_ICON}</g>
        </g>
        <g data-thumb="1" transform="translate(22,-90) scale(0.78)">
          <circle r="19" fill="#112E54" stroke="#F6DF98" stroke-width="1.8" opacity="0.9"/>
          <g transform="scale(0.9)">${THUMB_ICON}</g>
        </g>
        <g data-thumb="2" transform="translate(-44,-74) scale(0.68)">
          <circle r="19" fill="#112E54" stroke="#5EF2DF" stroke-width="1.8" opacity="0.88"/>
          <g transform="scale(0.9)">${THUMB_ICON}</g>
        </g>
      </g>

      <!-- 13: Giving Likes / Floating Hearts -->
      <g data-prop="like" opacity="0">
        <g data-heart="0" transform="translate(0,-92)">
          <path d="M 0,10 C -14,0 -18,-10 -10,-15 C -5,-18 0,-13 0,-9 C 0,-13 5,-18 10,-15 C 18,-10 14,0 0,10 Z" fill="url(#${p}-heart)"/>
          <circle cx="-6" cy="-10" r="2.2" fill="#FFE4EA" opacity="0.8"/>
        </g>
        <g data-heart="1" transform="translate(-38,-74) scale(0.68)">
          <path d="M 0,10 C -14,0 -18,-10 -10,-15 C -5,-18 0,-13 0,-9 C 0,-13 5,-18 10,-15 C 18,-10 14,0 0,10 Z" fill="url(#${p}-heart)"/>
        </g>
        <g data-heart="2" transform="translate(36,-78) scale(0.58)">
          <path d="M 0,10 C -14,0 -18,-10 -10,-15 C -5,-18 0,-13 0,-9 C 0,-13 5,-18 10,-15 C 18,-10 14,0 0,10 Z" fill="#5EF2DF"/>
        </g>
      </g>

      <!-- 14: Giving Golden Star -->
      <g data-prop="star" transform="translate(0,-108) scale(0)" opacity="0">
        <circle r="34" fill="url(#${p}-spark-halo)" opacity="0.72"/>
        <g data-star-body>
          <path d="M 0,-26 L 7.4,-8.6 L 26,-6.8 L 11.8,5.4 L 16.1,23.8 L 0,13.8 L -16.1,23.8 L -11.8,5.4 L -26,-6.8 L -7.4,-8.6 Z"
                fill="url(#${p}-star-gold)" stroke="#FFF4CC" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M 0,-21 L 4.5,-7 L 0,-2 L -4.5,-7 Z" fill="#FFFFFF" opacity="0.55"/>
        </g>
        <circle data-star-twinkle="0" cx="-34" cy="-12" r="3.4" fill="#5EF2DF"/>
        <circle data-star-twinkle="1" cx="35" cy="-10" r="3.8" fill="#F6DF98"/>
        <circle data-star-twinkle="2" cx="-24" cy="20" r="2.6" fill="#F6DF98"/>
        <circle data-star-twinkle="3" cx="26" cy="18" r="2.8" fill="#5EF2DF"/>
      </g>

      <!-- 15: Ovation / Applause — Luminous Clapping Badge + Rising Confetti -->
      <g data-prop="applause" opacity="0">
        <g data-clap-badge transform="translate(0,-112) scale(0)">
          <circle r="32" fill="url(#${p}-spark-halo)" opacity="0.68"/>
          <!-- Curved trophy handles -->
          <path d="M -14,-12 C -24,-12 -24,2 -12,3" fill="none" stroke="#DEB867" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M 14,-12 C 24,-12 24,2 12,3" fill="none" stroke="#DEB867" stroke-width="3.4" stroke-linecap="round"/>
          <!-- Trophy cup bowl -->
          <path d="M -15,-16 L 15,-16 L 13,-1 C 12,8 6,12 0,12 C -6,12 -12,8 -13,-1 Z"
                fill="url(#${p}-star-gold)" stroke="#FFF4CC" stroke-width="1.4" stroke-linejoin="round"/>
          <!-- Gloss highlight on cup -->
          <path d="M -9,-12 L -5,-12 L -6,3 C -8,1 -9,-4 -9,-12 Z" fill="#FFFFFF" opacity="0.45"/>
          <!-- Stem & pedestal -->
          <rect x="-3.2" y="11" width="6.4" height="7" rx="1.5" fill="#BB924E"/>
          <rect x="-11" y="17.5" width="22" height="5" rx="2.5" fill="url(#${p}-star-gold)" stroke="#FFF4CC" stroke-width="1"/>
          <!-- Tiny turquoise gem star on cup -->
          <path d="M 0,-9 L 1.8,-4.6 L 6.2,-2.8 L 1.8,-1 L 0,3.4 L -1.8,-1 L -6.2,-2.8 L -1.8,-4.6 Z" fill="#5EF2DF"/>
        </g>
        <rect data-confetti="0" x="-58" y="-92" width="8" height="8" rx="2" fill="#5EF2DF"/>
        <circle data-confetti="1" cx="56" cy="-94" r="4.8" fill="#F6DF98"/>
        <rect data-confetti="2" x="-38" y="-116" width="7" height="11" rx="2.5" fill="#F5D076"/>
        <circle data-confetti="3" cx="38" cy="-114" r="4.2" fill="#40B4B4"/>
        <path data-confetti="4" d="M -62,-62 L -59,-56 L -53,-54 L -59,-52 L -62,-46 L -65,-52 L -71,-54 L -65,-56 Z" fill="#FF6B8A"/>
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
        <path d="M 0,-12 L 3.4,-3.4 L 12,0 L 3.4,3.4 L 0,12 L -3.4,3.4 L -12,0 L -3.4,-3.4 Z" fill="#FFF4CC"/>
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
    </g>
  </g>
</svg>`.trim();
}
