import { depthSvg } from './teen-depth.js';
import { entranceSvg } from './teen-entrance.js';

// Noro's rigid pointers rotate around their centres. Coordinates are relative
// to the body centre in the same 400-unit stage as the young companion.
const tealRest = [-121, -20, -29];
const goldRest = [133, -8, 30];

// Teal [x,y,angle], gold [x,y,angle], body tilt, mouth, optional light.
const teenPoses = {
  '01_parked':        [[-114, 63, -12], [114, 63, 12], 0, 'rest'],
  '02_idle':          [tealRest, goldRest, 0, 'line'],
  '03_directing':     [tealRest, [111, 56, 12], 0, 'line', 'beam'],
  '04_thinking':      [[-20, 61, 83], [26, 29, -42], -8, 'ponder', 'thought'],
  '05_mastery':       [[-117, -73, -36], [117, -73, 36], 0, 'smile', 'glow'],
  '06_gentle_nudge':  [tealRest, [118, -45, 16], 4, 'smile'],
  '07_listening':     [[-109, -46, -8], [122, 12, 25], -7, 'line', 'listen'],
  '08_insight':       [tealRest, [112, -87, 13], 0, 'smile', 'hint'],
  '09_loading':       [[-119, 8, -10], [119, 8, 10], 0, 'hidden'],
  '10_welcome':       [[-122, -82, -12], goldRest, 3, 'smile'],
  '11_speaking':      [[-122, 0, -41], [122, 0, 41], 1, 'line'],
  '12_thumbs_up':     [[-117, 10, -25], [121, -64, 0], -3, 'smile', 'hint'],
  '13_giving_like':   [[-56, 47, -51], [56, 47, 51], 3, 'smile', 'glow'],
  '14_giving_star':   [[-108, -35, -28], [110, -60, 21], 0, 'smile', 'star'],
  '15_applause':      [[-62, 43, -18], [62, 43, 18], 0, 'smile', 'resonance'],
  '16_high_five':     [tealRest, [118, -102, 7], 4, 'smile', 'hint'],
  '17_try_again':     [[-114, 8, -17], [122, 15, 48], -3, 'smile', 'retry'],
  '18_misconception': [[-119, -59, -46], goldRest, -4, 'ponder', 'scan'],
  '19_oops':          [[-122, -24, -63], [122, -24, 63], 4, 'round'],
  '20_spinning':      [tealRest, goldRest, 0, 'smile'],
  '21_head_shake_no': [[-117, 15, -13], [117, 15, 13], 0, 'line'],
  '22_cartwheel':     [[-110, 0, -40], [110, 0, 40], 0, 'smile'],
  '23_flying':        [[-125, 0, -70], [125, 0, 70], 11, 'line'],
  '24_vertical_spin': [[-113, 0, -15], [113, 0, 15], 0, 'smile'],
  '25_waiting':       [[-111, 46, -21], [111, 46, 21], 0, 'line'],
  '26_nod_yes':       [[-116, 15, -13], [116, 15, 13], 0, 'smile', 'check'],
  '27_compare':       [[-133, -42, -55], [133, -42, 55], 0, 'line', 'compare'],
  '28_trace':         [[-123, 56, -38], [115, 28, 18], -3, 'line', 'beam'],
  '29_step_aside':    [[-106, 33, -14], [106, 33, 14], 4, 'smile'],
  '30_questioning':   [[-124, -47, -63], [118, 10, 31], 9, 'round', 'question'],
  '31_explaining':    [[-117, 1, -37], [117, 1, 37], 0, 'line'],
  '32_farewell':      [[-120, -77, -20], [112, 26, 15], -3, 'smile'],
  '33_entrance':      [tealRest, goldRest, 0, 'line'],
};

export function teenPose(state) {
  const [left, right, tilt, mouth, light] = teenPoses[state.id];
  return {
    ...state, body_rot: tilt, mouth, light,
    eye_dx: light === 'beam' ? 0 : state.eye_dx,
    body_ty: state.id === '29_step_aside' ? 268 : state.body_ty,
    eye_dy: light === 'thought' ? -11 : state.eye_dy,
    l_leaf: [...left, 1], r_leaf: [...right, 1],
    leaves_in_front: light === 'beam' || state.id === '32_farewell' ? 'left'
      : ['04_thinking', '13_giving_like', '15_applause', '27_compare', '33_entrance'].includes(state.id),
    spark: null, prop: null,
  };
}

// Convert viewport pixels to the 400-unit stage. Re-read the element while
// pointing so that scrolling, CSS scaling and moving targets stay in sync.
export function teenTarget(svg, target) {
  const fallback = { x: 14, y: 45 };
  if (!target || target.isConnected === false) return fallback;
  const rect = target.getBoundingClientRect?.();
  let x = rect ? rect.left + rect.width / 2 : target.x;
  let y = rect ? rect.top + rect.height / 2 : target.y;
  const m = svg?.getScreenCTM?.();
  if (!m || !Number.isFinite(x) || !Number.isFinite(y)) return fallback;
  if (rect) {
    // Stop at the near edge, keeping the label and click area unobstructed.
    const dx = 200 * (m.a + m.c) + m.e - x;
    const dy = 200 * (m.b + m.d) + m.f - y;
    const k = Math.min(1, dx ? rect.width / (2 * Math.abs(dx)) : 1,
      dy ? rect.height / (2 * Math.abs(dy)) : 1);
    x += dx * k;
    y += dy * k;
  }
  const det = m.a * m.d - m.b * m.c;
  if (!det) return fallback;
  return {
    x: ((x - m.e) * m.d - (y - m.f) * m.c) / det,
    y: ((y - m.f) * m.a - (x - m.e) * m.b) / det,
  };
}

// Invert the current body bank and bob. The arm's local -Y axis is its tip.
export function teenAim(point, tx, ty, degrees, scale = 1) {
  const theta = degrees * Math.PI / 180;
  const x = (point.x - tx) * Math.cos(theta) + (point.y - ty) * Math.sin(theta);
  const y = (point.y - ty) * Math.cos(theta) - (point.x - tx) * Math.sin(theta);
  const distance = Math.hypot(x, y);
  // Keep the approach direction continuous as the target crosses the shell.
  const ux = distance ? x / distance : -1;
  const uy = distance ? y / distance : 0;
  return {
    x: x / scale - ux * 62, y: y / scale - uy * 62,
    angle: Math.atan2(ux, -uy) * 180 / Math.PI,
    gazeX: ux * 12, gazeY: uy * 9,
  };
}

// Sample by travelled distance so a long segment does not run faster than
// a short one. The caller supplies points in reading order, including RTL.
export function tracePoint(points, progress) {
  const lengths = points.slice(1).map((p,i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let remaining = lengths.reduce((sum,n) => sum+n, 0) * progress;
  for (let i=0; i<lengths.length; i++) {
    if (lengths[i] && remaining <= lengths[i]) {
      const fraction = remaining / lengths[i];
      const a = points[i], b = points[i+1];
      return { x: a.x + (b.x-a.x)*fraction, y: a.y + (b.y-a.y)*fraction };
    }
    remaining -= lengths[i];
  }
  return points[points.length-1];
}

function smoothStep(x) {
  const u = Math.min(1, Math.max(0, x));
  return u*u*(3-2*u);
}

// Local movement offsets. A zero time gives a readable reduced-motion pose.
export function lessonMotion(id, seconds, reduced, amp) {
  const t = reduced ? 0 : seconds;
  const pose = { yaw: 0, pitch: 0, roll: 0, dx: 0, dy: 0, lx: 0, ly: 0, lr: 0,
    rx: 0, ry: 0, rr: 0, gaze: 0, lift: 0, impact: 0, contact: 0 };
  const wave = Math.sin(3.3*t);
  switch (id) {
    case '15_applause': {
      // Three strikes with a brief held contact and a slower release.
      const cycle = (t + 2.05) % 2.4;
      const beat = cycle % 0.48;
      const strike = cycle < 1.44 ? smoothStep(beat/0.18) * (1-smoothStep((beat-0.22)/0.26)) : 0;
      pose.contact = strike;
      pose.impact = reduced ? 0.75 : cycle < 1.44 && beat >= 0.16 ? 1-smoothStep((beat-0.16)/0.3) : 0;
      pose.dy = -strike*5*amp;
      break;
    }
    case '20_spinning':
    case '22_cartwheel':
    case '24_vertical_spin': {
      const u = smoothStep((t % 2.5)/2.25);
      const turn = Math.PI*2*u;
      pose.lift = Math.sin(Math.PI*u);
      pose.dy = -pose.lift * 15;
      if (id === '20_spinning') {
        pose.yaw = turn;
        pose.pitch = 0.16 * Math.sin(turn);
      } else if (id === '24_vertical_spin') {
        pose.pitch = turn;
        pose.yaw = -0.21 * Math.sin(turn);
      } else {
        pose.yaw = 0.68 * Math.sin(turn);
        pose.pitch = 0.34 * pose.lift;
        pose.roll = 360 * u;
        pose.dx = 26 * Math.sin(turn);
      }
      break;
    }
    case '21_head_shake_no':
      pose.yaw = 0.56 * Math.sin(Math.min(t,1.5)*Math.PI*4/1.5);
      break;
    case '26_nod_yes':
      pose.pitch = -0.34 * Math.sin(Math.min(t,1.36)*Math.PI/0.68)**2;
      pose.dy = -pose.pitch*13;
      break;
    case '27_compare': {
      const side = Math.tanh(2.6*Math.sin(2.6*t));
      pose.gaze = 11*side;
      pose.ly = 19*side;
      pose.ry = -pose.ly;
      pose.roll = 3*side;
      break;
    }
    case '30_questioning':
      pose.roll = 4 * Math.sin(t*2.3);
      pose.ly = -12 * Math.sin(t*2.3);
      pose.gaze = 6;
      break;
    case '31_explaining':
      pose.ly = 32*wave*amp;
      pose.ry = -pose.ly;
      pose.lr = pose.rr = 24*wave*amp;
      pose.gaze = wave*7;
      pose.roll = 4*wave*amp;
      break;
    case '32_farewell': {
      const close = smoothStep((t-1.15)/0.58);
      const goodbye = Math.sin(t*10)*(1-close);
      pose.lx = close*92 + 14*goodbye;
      pose.ly = close*120;
      pose.lr = 26*goodbye + close*72;
      pose.pitch = -0.36 * Math.sin(Math.PI*smoothStep((t-1.3)/1.02));
      pose.dy = -pose.pitch*27;
      break;
    }
  }
  return pose;
}

function pointer(gold) {
  const part = gold ? 'gold' : 'teal';
  const [top, lit, mid, edge, shade, face] = gold
    ? ['#FFE598', '#FFDB6B', '#F5C64E', '#DCAB2D', '#B58A20', '#F6C74E']
    : ['#80DEDA', '#54C9C4', '#36B7B3', '#229B97', '#147976', '#38B8B4'];
  return `
    <g data-layer="${gold ? 'leaf-right-gold' : 'leaf-left-turquoise'}"
       transform="${gold ? 'translate(133 -8) rotate(30)' : 'translate(-121 -20) rotate(-29)'}">
      ${depthSvg(part)}
      <g data-front="${part}">
      <g fill="${mid}" stroke-linejoin="round" transform="scale(${gold ? -1 : 1} 1)">
        <path d="M1-40 18-24 18 27 1 42 -16 24 -16-30Z"/>
        <path fill="${top}" d="M-16-30 1-40 18-24 13-20 0-33 -10-27Z"/>
        <path fill="${lit}" d="M18-24 18 27 13 26 13-20Z"/>
        <path fill="${edge}" d="M-16-30 -10-27 -10 20 -16 24ZM13 26 18 27 1 42 4 34Z"/>
        <path fill="${shade}" d="M-16 24 -10 20 4 34 1 42Z"/>
        <path fill="${face}" d="M0-33 13-20 13 26 4 34 -10 20 -10-27Z"/>
        <path d="M1-10V9" stroke="white" stroke-linecap="round" stroke-width="2.6"/>
      </g>
      <path data-light="compare" d="M-8-47 0-57 8-47" opacity="0" fill="none" stroke="${top}" stroke-width="4" stroke-linecap="round"/>
      ${gold ? '' : `<g data-light="beam" opacity="0" stroke="#93FFF4" fill="none" stroke-linecap="round">
        <path d="M0-41V-60" stroke-width="9" opacity=".25"/>
        <path d="M0-41V-60M-8-50L0-60 8-50" stroke-width="3.5"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-width="3" opacity="0" data-light="scan" stroke="${top}">
        <path d="M0-42V-78" stroke-width="8" opacity=".22"/>
        <path d="M0-42V-78"/>
      </g>`}
      ${gold ? `<path data-light="hint" opacity="0" d="M0-49V-60M-12-45l-7-8M12-45l7-8" stroke="#F7C44D" stroke-width="4" stroke-linecap="round"/>`
        : `<path data-light="listen" opacity="0" d="M-26-14Q-34 0-26 14M-37-23Q-50 0-37 23" stroke="#36B7B3" fill="none" stroke-width="4" stroke-linecap="round"/>`}
      </g>
    </g>`;
}

export function buildTeenSvg(prefix) {
  // The ivory shell, recessed display and face are separate depth planes.
  return `
<svg class="ls-svg" data-edition="teen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Noro">
  ${entranceSvg(prefix)}
  <ellipse data-layer="ground-shadow" transform="translate(200 358)" rx="78" ry="8" fill="#142F48" opacity=".28"/>
  <g data-layer="sprite-rig" transform="translate(200 198)">
    <g data-slot="leaves-back">${pointer(false)}${pointer(true)}</g>
    <g data-layer="entry-body" data-cut="${prefix}-body-cut">
    ${depthSvg('shell')}
    <g data-front="shell">
    <g data-layer="body-ceramic">
      <path fill="#DED4C3" stroke="#BCB09C" stroke-width="1" stroke-linejoin="round" d="M0-144 63-110 83-30 98 116 74 144H-74L-98 115 -83-30 -64-110Z"/>
      <path fill="#F8F2E6" d="M0-144V-110L-50-91 -64-110Z"/>
      <path fill="#EEE7D9" d="M0-144 63-110 50-91 0-110Z"/>
      <path fill="#E6DCCB" d="M63-110 83-30H60L50-91Z"/>
      <path fill="#E6DCCB" d="M83-30 98 116 71 120Z"/>
      <path fill="#EEE8DA" d="M98 116 74 144 71 120Z"/>
      <path fill="#E6DDCD" d="M-71 120H0V144H-74Z"/>
      <path fill="#EEE7D9" d="M-83-30H-62L0 120H-71ZM1-14 59-30 1 115Z"/>
      <path fill="#FAF4E8" d="M-59-30 -1-14V115ZM62-30H83L71 120H1Z"/>
      <g data-light="glow" opacity="0" stroke="#FFCE54" fill="none">
        <path stroke-width="9" opacity=".25" d="M-60-29 0 117 60-29"/>
        <path stroke-width="2.5" d="M-60-29 0 117 60-29"/>
      </g>
    </g>
    <g data-layer="visor-glass">
      <path fill="#0B3E78" d="M0-110 50-91 60-30 0-6 -60-30 -50-91Z"/>
      <path fill="#092E5B" d="M-52-81 -50-91 0-110 50-91 52-81 0-99Z"/>
    </g>
    <g data-layer="visor-eyes" transform="translate(0 -56)" fill="#FFF" stroke="#FFF" stroke-linecap="round">
      <g data-layer="eyes-blink" stroke-width="0">
        <g data-eyes="thinking" opacity="0">
          <circle cx="-23" r="6"/><circle cx="23" r="6"/>
          <path d="M-32-12L-19-9M16-13Q23-18 30-15" fill="none" stroke-width="3.5"/>
        </g>
        <g data-eyes="normal"><circle cx="-24.5" r="6.6"/><circle cx="24.5" r="6.6"/></g>
        <g data-eyes="wide" opacity="0"><circle cx="-24" r="8"/><circle cx="24" r="8"/></g>
        <path data-eyes="sleep" opacity="0" fill="none" stroke-width="4" d="M-32 1q8 6 16 0M16 1q8 6 16 0"/>
        <path data-eyes="happy" opacity="0" fill="none" stroke-width="5" d="M-32 2q8-13 16 0M16 2q8-13 16 0"/>
        <g data-eyes="wink" opacity="0"><circle cx="-24" r="6.6"/><path d="M17 1H31" stroke-width="4"/></g>
        <g data-eyes="curious" opacity="0"><circle cx="-24" r="8"/><circle cx="24" r="5"/></g>
        <g data-eyes="loading" opacity="0">${[-16,0,16].map(x => `<circle data-dot="" cx="${x}" r="4.5"/>`).join('')}</g>
      </g>
      <g data-layer="mouth" stroke-width="3.5" fill="none">
        <path data-mouth="line" d="M-8 17H8"/>
        <path data-mouth="rest" opacity="0" d="M-5 17H5"/>
        <path data-mouth="smile" opacity="0" d="M-10 15Q0 24 10 15"/>
        <path data-mouth="ponder" opacity="0" d="M-7 18L6 16"/>
        <circle data-mouth="round" opacity="0" cy="18" r="4"/>
      </g>
      <g data-layer="voice-wave" opacity="0" transform="translate(0 18)" stroke="none">
        ${[-12,-6,0,6,12].map(x => `<rect data-vbar="" x="${x-2}" width="4" rx="2"/>`).join('')}
      </g>
    </g>
    <path data-light="check" opacity="0" d="M-19 39 -5 53 21 23" stroke="#1CA69B" stroke-width="8" stroke-linecap="round" fill="none"/>
    </g>
    </g>
    <g data-slot="leaves-front"></g>
    <g data-light="resonance" opacity="0" fill="none" stroke-linecap="round">
      <g data-layer="impact">
        <path d="M-40 21Q-64 43 -40 65M-53 12Q-86 43 -53 74" stroke="#25BDB4" stroke-width="5"/>
        <path d="M40 21Q64 43 40 65M53 12Q86 43 53 74" stroke="#EBB532" stroke-width="5"/>
      </g>
    </g>
    <g data-light="question" opacity="0" transform="translate(108 -115) rotate(-9)">
      <circle r="32" fill="#FCF7EA" stroke="#274B69" stroke-width="2.5"/>
      <path d="M-10-10C-9-25 17-21 10-7Q8-3 0 1V6" stroke="#124477" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cy="16" r="3.6" fill="#124477"/>
    </g>
    <g data-light="thought" opacity="0" fill="#FFFCF4" stroke="#315675" stroke-width="2">
      <circle data-thought="0" cx="78" cy="-85" r="5"/>
      <circle data-thought="1" cx="93" cy="-99" r="8"/>
      <g data-thought="2">
        <rect x="89" y="-150" width="78" height="43" rx="21.5"/>
        <g fill="#0B3E78" stroke="none">
          <circle cx="110" cy="-128" r="5"/><circle cx="128" cy="-128" r="5"/><circle cx="146" cy="-128" r="5"/>
        </g>
      </g>
    </g>
    <path data-light="star" opacity="0" d="M0 19 7 34 24 36 12 48 15 65 0 57 -15 65 -12 48 -24 36 -7 34Z" fill="#F6C74E" stroke="#C08B1E" stroke-width="2"/>
    <path data-light="retry" opacity="0" stroke="#289F9B" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" d="M17 46a18 18 0 1 1-5-17M12 16V30H-2"/>
  </g>
</svg>`.trim();
}
