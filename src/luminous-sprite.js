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

import {
  MOTION_PHYSICS,
  MOTION_STYLES,
  ENCOURAGEMENT_STATES,
  FEEDBACK_STATES,
  MOVEMENT_STATES,
  TRAVEL_STYLES,
  resolveState,
  resolveMotionStyle,
  resolveTravelStyle,
} from './rig-spec.js';
import { buildSpriteSvg } from './sprite-svg.js';
import { teenPose, teenTarget, teenAim, tracePoint, lessonMotion } from './teen-sprite.js';
import { depthLayers, orientation, projectPoint, projectSolid } from './teen-depth.js';
import { ENTRANCE_SECONDS, entranceLayers, entranceFrame, gripPoint, renderEntrance } from './teen-entrance.js';

export const DEFAULT_CSS = `
:host{display:inline-block;position:relative;width:var(--compa-size,180px);height:var(--compa-size,180px);user-select:none;-webkit-tap-highlight-color:transparent;font-family:'Readex Pro','Almarai','Cairo',system-ui,-apple-system,sans-serif;contain:layout style}
.ls-root{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.ls-svg{width:100%;height:100%;overflow:visible;display:block}
[data-edition="teen"] [data-layer^="leaf-"]{pointer-events:none}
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

export class LuminousSpriteController {
  constructor(root, options = {}) {
    this.root = root;
    this.ageTier = ['teen', 'adult'].includes(options.ageTier) ? 'teen' : 'young';
    const initStyle = options.motionStyle || (this.ageTier === 'teen' ? 'calm' : 'playful');
    this.motionStyle = resolveMotionStyle(initStyle).id;

    this.reducedMotion =
      typeof options.reducedMotion === 'boolean'
        ? options.reducedMotion
        : typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.state = this._resolvePose(options.state);
    this._skipEntrance = this.reducedMotion;
    this._pointTarget = null;
    this._lessonTargets = [];
    this._pointStart = this.state.light === 'beam' && !this.reducedMotion
      ? { x: this.state.l_leaf[0], y: this.state.l_leaf[1], angle: this.state.l_leaf[2] } : null;
    this._lastTeal = null;
    this.audioLevel = 0;
    this.gazeOffset = { x: 0, y: 0 };
    this._travelMotion = { active: false, bankDeg: 0, sweepDeg: 0, gazeX: 0, gazeY: 0 };
    this._yawDeg = 0;
    this._targetYawDeg = 0;
    this._leafSlotMode = null;
    this._raf = null;
    this._lastTs = 0;
    this._startTs = 0;
    this._stateEnteredAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._blinkTimer = null;
    this._blinkActive = false;
    this._bubbleTimer = null;
    this._returnTimer = null;
    this._leafQueue = [];

    const st = this.state;
    this.springs = {
      bodyScale: makeSpring(st.id === '29_step_aside' ? 0.58 : 1),
      bodyTx: makeSpring(st.id === '29_step_aside' ? 300 : st.body_tx),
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

    this._mountRig();
    this._applyEyeMode(st.eyes);
    this._applySparkMode(st.spark_mode || 'none');
    this._applyPropMode(st.prop || null);
    this._syncLeafSlot(st.leaves_in_front);
    this._renderFrame(0, 0.016);
    this.start();
  }

  _resolvePose(name) {
    const state = resolveState(name);
    return this.ageTier === 'teen' ? teenPose(state) : state;
  }

  _mountRig() {
    const svg = this.root.querySelector('.ls-svg');
    if (!svg || (svg.dataset.edition || 'young') !== this.ageTier) {
      const markup = buildSpriteSvg(undefined, this.ageTier);
      if (svg) svg.outerHTML = markup;
      else this.root.querySelector('.ls-root')?.insertAdjacentHTML('beforeend', markup);
    }
    this._leafSlotMode = null;
    this._queryLayers();
  }

  _queryLayers() {
    const q = sel => this.root.querySelector(sel);
    const qa = sel => Array.from(this.root.querySelectorAll(sel));
    this.els = {
      rootWrap: q('.ls-root'),
      svg: q('.ls-svg'),
      entry: entranceLayers(q),
      shell: depthLayers(q, qa, 'shell'),
      teal: depthLayers(q, qa, 'teal'),
      gold: depthLayers(q, qa, 'gold'),
      impact: q('[data-layer="impact"]'),
      thoughtSteps: qa('[data-thought]'),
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
      mouth: q('[data-layer="mouth"]'),
      mouthShapes: qa('[data-mouth]'),
      lights: qa('[data-light]'),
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
    const next = this._resolvePose(name);
    const prevId = this.state.id;
    this.state = next;
    if (prevId === '33_entrance') renderEntrance(this.els, null);
    this._entryExpression = null;
    this._skipEntrance = this.reducedMotion;
    const pointing = next.light === 'beam';
    this._lessonTargets = next.id === '27_compare' || next.id === '28_trace'
      ? (opts.targets || []).slice() : [];
    this._pointTarget = pointing ? opts.target : null;
    this._pointStart = pointing && !opts.immediate && !this.reducedMotion ? this._lastTeal : null;
    // A detached pointer may be far outside the body. Hand its last displayed
    // pose back to the springs so interrupted flights also return smoothly.
    if (prevId === '27_compare' && this._lastGold && this.ageTier === 'teen') {
      const { x, y, angle } = this._lastGold;
      const [tx, ty, rot] = next.r_leaf;
      this._leafQueue.length = 0;
      Object.assign(this.springs.rTx, { x, v: 0, target: tx });
      Object.assign(this.springs.rTy, { x: y, v: 0, target: ty });
      Object.assign(this.springs.rRot, { x: angle - 360 * Math.round((angle - rot) / 360), v: 0, target: rot });
    }
    if (['03_directing','28_trace','27_compare'].includes(prevId) && this._lastTeal && !pointing && this.ageTier === 'teen') {
      const { x, y, angle } = this._lastTeal;
      const [tx, ty, rot] = next.l_leaf;
      this._leafQueue.length = 0;
      Object.assign(this.springs.lTx, { x, v: 0, target: tx });
      Object.assign(this.springs.lTy, { x: y, v: 0, target: ty });
      Object.assign(this.springs.lRot, { x: angle - 360 * Math.round((angle - rot) / 360), v: 0, target: rot });
    }

    if (this._returnTimer && !opts._keepReturnTimer) {
      clearTimeout(this._returnTimer);
      this._returnTimer = null;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._stateEnteredAt = now;

    const aside = next.id === '29_step_aside';
    this.springs.bodyScale.target = aside ? 0.58 : 1;
    this.springs.bodyTx.target = aside ? (opts.side === 'left' ? 100 : 300) : next.body_tx;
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
      if (next.id === '10_welcome') {
        const wrist = this.ageTier === 'teen' ? this.springs.lRot : this.springs.rRot;
        wrist.v += 160 * amp;
      }
      if (next.id === '04_thinking' && prevId !== '04_thinking') this.springs.bodyRot.v -= 45 * amp;
      if (next.id === '12_thumbs_up') this.springs.rRot.v += 110 * amp;
      if (next.id === '19_oops') this.springs.bodyTy.v += 140 * amp;
    }

    this._applyEyeMode(next.eyes);
    this._applySparkMode(next.spark_mode || 'none');
    this._applyPropMode(next.prop || null);

    if (this.reducedMotion || opts.immediate || next.id === '33_entrance') {
      this._snapToTargets();
    }

    return next.id;
  }

  setMotionStyle(style) {
    const resolved = resolveMotionStyle(style);
    this.motionStyle = resolved.id;
    return resolved.id;
  }

  setAgeTier(tier, motionStyle) {
    const next = tier === 'teen' || tier === 'adult' ? 'teen' : 'young';
    this.setMotionStyle(motionStyle || (next === 'teen' ? 'calm' : 'playful'));
    if (this.ageTier === next) return;
    this.ageTier = next;
    this._lastTeal = null;
    this._lastGold = null;
    this._mountRig();
    this.setState(this.state.id, { immediate: true, _keepReturnTimer: true });
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this._skipEntrance = true;
      this._pointStart = null;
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

  _applyEyeMode(mode, mouth = this.state.mouth) {
    if (this.ageTier === 'teen') {
      if (mode === 'starry') mode = 'happy';
      else if (!this.els.eyeGroups.some(g => g.dataset.eyes === mode)) mode = 'normal';
      for (const shape of this.els.mouthShapes) {
        shape.setAttribute('opacity', shape.dataset.mouth === mouth ? '1' : '0');
      }
      for (const light of this.els.lights) {
        light.setAttribute('opacity', light.dataset.light === this.state.light ? '1' : '0');
      }
    }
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
    if (this.state.id === '33_entrance' && stElapsed >= ENTRANCE_SECONDS) {
      this.setState('idle');
      this.root.host?.setAttribute('state', '02_idle');
    }
    const { springStiffness, springDamping, idleFloatPx, gestureAmp } = this.tuning;
    const sp = this.springs;

    if (!this.reducedMotion) {
      stepSpring(sp.bodyScale, springStiffness, springDamping, dt);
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
    const teen = this.ageTier === 'teen';
    const isParked = id === '01_parked';
    const isThinking = id === '04_thinking';
    const isSpeakingState = id === '11_speaking' || id === '31_explaining';
    const isWelcome = id === '10_welcome';
    const isThumbsUp = id === '12_thumbs_up';
    const isLike = id === '13_giving_like';
    const isStar = id === '14_giving_star';
    const isApplause = id === '15_applause';
    const isHighFive = id === '16_high_five';
    const isTryAgain = id === '17_try_again';
    const isMisconception = id === '18_misconception';
    const isOops = id === '19_oops';
    const isSpinning = !teen && id === '20_spinning';
    const isShakeNo = !teen && id === '21_head_shake_no';
    const isCartwheel = !teen && id === '22_cartwheel';
    const isFlying = id === '23_flying';
    const isVertSpin = !teen && id === '24_vertical_spin';
    const motion = lessonMotion(teen || this.state.category === 'lesson' ? id : '', stElapsed, this.reducedMotion, gestureAmp);
    const entry = teen && id === '33_entrance' && !this._skipEntrance ? entranceFrame(stElapsed) : null;
    if (id === '33_entrance') {
      renderEntrance(this.els, entry);
      const expression = entry ? entry.eyes + entry.mouth : 'still';
      if (this._entryExpression !== expression) {
        this._applyEyeMode(entry?.eyes || 'happy', entry?.mouth || 'smile');
        this._entryExpression = expression;
      }
      if (entry) Object.assign(motion, entry);
    }
    const targets = this._lessonTargets.map(target => teenTarget(this.els.svg, target));
    let point = this.state.light === 'beam' ? teenTarget(this.els.svg, this._pointTarget) : null;
    if (id === '28_trace') {
      const path = targets.length > 1 ? targets : [{ x: 350, y: 312 }, { x: 50, y: 312 }];
      const progress = this.reducedMotion ? 0.5 : clamp((stElapsed-0.55)/1.65, 0, 1);
      point = tracePoint(path, progress);
    }
    if (id === '27_compare' && targets.length === 2) targets.sort((a,b) => a.x-b.x);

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
    if (this.els.mouth) this.els.mouth.setAttribute('opacity', isSpeakingActive ? '0' : '1');

    if (isApplause && teen && this.els.impact) {
      const scale = 1.68 - motion.impact * 0.50;
      this.els.impact.setAttribute('opacity', motion.impact.toFixed(3));
      this.els.impact.setAttribute('transform', `translate(0 43) scale(${scale}) translate(0 -43)`);
    }
    // Noro acknowledges a prompt with two small nods, then holds the pose.
    const nudge = teen && id === '06_gentle_nudge' && !this.reducedMotion
      ? Math.sin(Math.min(stElapsed, 1.6) * Math.PI / 0.8) ** 2 * gestureAmp : 0;
    if (teen && isThinking) {
      this.els.thoughtSteps.forEach((step, i) => {
        const reveal = this.reducedMotion ? 1 : clamp((stElapsed - 0.25 - i * 0.17) * 6, 0, 1);
        const bob = this.reducedMotion ? 0 : Math.sin(stElapsed * 2.7 - i * 0.6) * 2;
        step.setAttribute('opacity', reveal.toFixed(2));
        step.setAttribute('transform', `translate(0 ${(bob + (1 - reveal) * 9).toFixed(2)})`);
      });
    } else if (teen && this.state.light) {
      const pulse = this.reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(stElapsed * 4);
      for (const light of this.els.lights) {
        if (light.dataset.light === this.state.light) light.setAttribute('opacity', pulse.toFixed(2));
      }
    }

    const floatAmp = this.reducedMotion || isSpinning || isVertSpin ? 0 : isParked || id === '25_waiting' ? idleFloatPx * 0.25 : idleFloatPx;
    const floatY = Math.sin(t * 2.15) * floatAmp;
    const leafWave = this.reducedMotion || isSpinning || isVertSpin ? 0 : Math.sin(t * 2.15 - 0.35);

    // Core expressive choreography
    const thinkRock = !this.reducedMotion && isThinking ? Math.sin(t * 1.45) * 3.2 * gestureAmp : 0;
    // Two short taps, followed by a pause to look up at the thought bubble.
    const beat = stElapsed % 3.2;
    const tap = teen && isThinking && !this.reducedMotion && beat > 0.42 && beat < 1.42
      ? Math.sin((beat - 0.42) * 2 * Math.PI) ** 2 : 0;
    const thinkChinTapRot = !this.reducedMotion && isThinking ? (teen ? tap * 6 : Math.sin(t * 3.2) * 6.5 * gestureAmp) : 0;
    const thinkChinTapY = !this.reducedMotion && isThinking ? (teen ? -tap * 9 : Math.sin(t * 3.2) * 2.4 * gestureAmp) : 0;
    const thinkScanX = !this.reducedMotion && isThinking ? (teen ? -5 * Math.cos(beat * Math.PI / 1.6) : Math.sin(t * 1.15) * 4.5) : 0;
    const thinkScanY = !this.reducedMotion && isThinking ? Math.cos(t * 0.85) * 1.8 : 0;

    const speakNodRot = !this.reducedMotion && isSpeakingActive ? Math.sin(t * 4.4) * 3.2 * voiceEnv * gestureAmp : 0;
    const speakLiftY = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 4.2 * gestureAmp : 0;
    const speakLeftRot = !this.reducedMotion && isSpeakingActive ? -(Math.sin(t * 5.2 - 0.5) * 11 + 5) * voiceEnv * gestureAmp : 0;
    const speakRightRot = !this.reducedMotion && isSpeakingActive ? (Math.sin(t * 5.2) * 14 + 7) * voiceEnv * gestureAmp : 0;
    const speakLeafLift = !this.reducedMotion && isSpeakingActive ? -voiceEnv * 5.5 * gestureAmp : 0;

    const welcomeWave = !this.reducedMotion && isWelcome
      ? (teen ? Math.sin(stElapsed * 8.2) * 28 : Math.sin(t * 7.5) * 9) * gestureAmp : 0;

    // Encouragement choreography
    const thumbsNod = !this.reducedMotion && isThumbsUp ? Math.sin(t * 3.6) * 3.2 * gestureAmp : 0;
    const likeSway = !this.reducedMotion && isLike ? Math.sin(t * 2.8) * 4.5 * gestureAmp : 0;
    const highFiveSweep = !this.reducedMotion && isHighFive ? Math.sin(t * 5.8) * 10 * gestureAmp : 0;

    // 15_applause: Lively, upbeat celebratory clap (~2.3 claps/sec, smooth sine — zero harsh strobe)
    const clapBeat = !teen && !this.reducedMotion && isApplause ? 0.5 + 0.5 * Math.sin(t * 14.5) : 0;
    const clapHopY = !this.reducedMotion && isApplause ? -clapBeat * 5.4 * gestureAmp : 0;
    const clapTilt = !this.reducedMotion && isApplause ? Math.sin(t * 7.25) * 2.4 * gestureAmp : 0;
    const clapInwardTx = teen ? motion.contact * 41 : clapBeat * 4;
    const clapInwardRot = teen ? motion.contact * 18 : clapBeat * 21 * Math.min(1.15, gestureAmp);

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
    const useYaw3D = !teen && (isSpinning || hasCustomYaw) && !this.reducedMotion;
    const yaw = motion.yaw + (hasCustomYaw && !entry && !this.reducedMotion ? this._yawDeg * Math.PI / 180 : 0);
    const volume = teen && (Math.abs(yaw) > 0.0001 || Math.abs(motion.pitch) > 0.0001)
      ? orientation(yaw, motion.pitch) : null;
    projectSolid(this.els.shell, volume);
    const spinTheta = isSpinning ? stElapsed * 4.2 : (this._yawDeg * Math.PI) / 180;
    const spinCos = useYaw3D ? Math.cos(spinTheta) : 1;
    const spinSin = useYaw3D ? Math.sin(spinTheta) : 0;
    const spinLiftY = !this.reducedMotion && isSpinning ? -8 : 0;
    if (useYaw3D) {
      this._syncLeafSlot(spinSin >= 0 ? 'left' : 'right');
    } else if (volume && !entry && (hasCustomYaw || this.state.category === 'movement')) {
      this._syncLeafSlot(volume[6] < 0 ? 'left' : 'right');
    } else if (teen && !this._leafQueue.length) {
      this._syncLeafSlot(this.state.leaves_in_front);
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
    let aim, compareLeft, compareRight;
    if (this.els.rig) {
      const tx = (sp.bodyTx.x + tryAgainTx + noTx + cwX + flyX + motion.dx).toFixed(2);
      const ty = (sp.bodyTy.x + floatY + speakLiftY + clapHopY + oopsShrug + spinLiftY + cwY + flyY + nudge * 5 + motion.dy).toFixed(2);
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
        travelBank + motion.roll
      ).toFixed(2);
      this.els.rig.setAttribute('transform', entry
        ? `translate(${entry.x},${entry.y}) rotate(${entry.roll}) scale(${entry.scale})`
        : `translate(${tx},${ty}) rotate(${rot}) scale(${sp.bodyScale.x})`);
      const aimAt = p => teenAim(p, Number(tx), Number(ty), Number(rot), sp.bodyScale.x);
      if (point) aim = aimAt(point);
      if (id === '27_compare' && targets.length === 2) {
        compareLeft = aimAt(targets[0]);
        compareRight = aimAt(targets[1]);
      }
    }

    if (this.els.shadow) {
      const sScale = Math.max(0.48, sp.shadowScale.x - (floatY + speakLiftY + clapHopY + spinLiftY + cwY) * 0.008).toFixed(3);
      const shadowX = (sp.bodyTx.x + cwX + flyX * 0.7 + noTx * 0.5 + motion.dx).toFixed(2);
      const width = sScale * sp.bodyScale.x * (1 - motion.lift*0.18 - (volume ? Math.abs(volume[2])*0.18 : 0));
      this.els.shadow.setAttribute('transform', `translate(${shadowX},${teen ? 358 : 328}) scale(${width},${sp.bodyScale.x})`);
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
      if (aim) {
        // Roll once during launch and brake with the tip aligned to the target.
        const from = this._pointStart || aim;
        const p = this._pointStart ? clamp(stElapsed / 0.68, 0, 1) : 1;
        const ease = p * p * (3 - 2 * p);
        const delta = aim.angle - from.angle;
        const turn = delta - 360 * Math.round(delta / 360);
        lTx = from.x + (aim.x - from.x) * ease;
        lTy = from.y + (aim.y - from.y) * ease;
        lRot = p === 1 ? aim.angle : from.angle + (turn + (this.motionStyle === 'minimal' ? 0 : 360)) * ease;
        this._syncLeafSlot('left');
      } else if (teen && isWelcome) {
        // Swing about the lower end of the teal arm, like a wrist.
        lRot += welcomeWave;
        lTx += 34 * Math.sin(welcomeWave * Math.PI / 180);
        lTy += 34 * (1 - Math.cos(welcomeWave * Math.PI / 180));
      } else if (useYaw3D) {
        // Silky continuous 3D horizontal orbit (smooth cos foreshortening + aerodynamic wing sweep)
        lTx = (teen ? -121 : -56) * spinCos;
        lTy = 20 + 6 * spinSin + leafWave * 1.1;
        lRot = (-26 - travelSweep * 0.7) * spinCos + leafWave * 2.4;
        lScX = sp.lScale.x * (Math.abs(spinCos) < 0.06 ? (spinCos >= 0 ? 0.06 : -0.06) : spinCos);
      } else if (isVertSpin && !this.reducedMotion) {
        lTy = teen ? -20 * vCos + 55 * vSin : 18 + 26 * vSin;
        lRot = -28;
        lScY = sp.lScale.x * (Math.abs(vCos) < 0.08 ? (vCos >= 0 ? 0.08 : -0.08) : vCos);
      }
      lTx += motion.lx;
      lTy += motion.ly;
      lRot += motion.lr;
      if (compareLeft) {
        const f = this.reducedMotion ? 1 : Math.min(stElapsed / 0.48, 1);
        lTx += (compareLeft.x - lTx)*f;
        lTy += (compareLeft.y - lTy)*f;
        lRot += (compareLeft.angle - lRot)*f;
      }
      if (teen) this._lastTeal = { x: lTx, y: lTy, angle: lRot };
      const tealDepth = volume || motion.contact ? orientation(yaw + motion.contact*0.76, motion.pitch, lRot*Math.PI/180) : null;
      projectSolid(this.els.teal, tealDepth);
      if (volume) [lTx,lTy] = projectPoint(volume, lTx, lTy, this.state.leaves_in_front ? 90 : 0);
      if (entry?.leftGrip) [lTx,lTy] = gripPoint(entry, true, lTx, lTy);
      if (tealDepth) lRot = 0;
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
        (teen ? 0 : welcomeWave) -
        clapInwardRot +
        highFiveSweep +
        oopsLeafTuck +
        flyWingFlap +
        travelSweep + nudge * 14;
      let rScX = teen ? sp.rScale.x : -sp.rScale.x;
      let rScY = sp.rScale.x;
      if (teen && isWelcome) {
        rTy = sp.rTy.x;
        rRot = sp.rRot.x;
      }
      if (useYaw3D) {
        rTx = (teen ? 121 : 56) * spinCos;
        rTy = 20 - 6 * spinSin + leafWave * 1.1;
        rRot = (26 + travelSweep * 0.7) * spinCos - leafWave * 2.4;
        rScX *= Math.abs(spinCos) < 0.06 ? (spinCos >= 0 ? 0.06 : -0.06) : spinCos;
      } else if (isVertSpin && !this.reducedMotion) {
        rTy = teen ? -8 * vCos + 55 * vSin : 18 + 26 * vSin;
        rRot = 28;
        rScY = sp.rScale.x * (Math.abs(vCos) < 0.08 ? (vCos >= 0 ? 0.08 : -0.08) : vCos);
      }
      rTx += motion.rx;
      rTy += motion.ry;
      rRot += motion.rr;
      if (compareRight) {
        const f = this.reducedMotion ? 1 : Math.min(stElapsed / 0.48, 1);
        rTx += (compareRight.x - rTx)*f;
        rTy += (compareRight.y - rTy)*f;
        rRot += (compareRight.angle - rRot)*f;
      }
      if (teen) this._lastGold = { x: rTx, y: rTy, angle: rRot };
      const goldDepth = volume || motion.contact ? orientation(yaw - motion.contact*0.76, motion.pitch, rRot*Math.PI/180) : null;
      projectSolid(this.els.gold, goldDepth);
      if (volume) [rTx,rTy] = projectPoint(volume, rTx, rTy, this.state.leaves_in_front === true ? 90 : 0);
      if (entry?.rightGrip) [rTx,rTy] = gripPoint(entry, false, rTx, rTy);
      if (goldDepth) rRot = 0;
      this.els.leafR.setAttribute('transform', `translate(${rTx.toFixed(2)},${rTy.toFixed(2)}) rotate(${rRot.toFixed(2)}) scale(${rScX.toFixed(3)},${rScY.toFixed(3)})`);
    }

    // 2.5D Head-Turn Parallax (leads toward destination during flight)
    const tGazeX = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.gazeX : 0;
    const tGazeY = !this.reducedMotion && this._travelMotion.active ? this._travelMotion.gazeY : 0;
    const focus = compareLeft && (motion.gaze < 0 ? compareLeft : compareRight);
    const gx = aim ? aim.gazeX : sp.eyeDx.x + this.gazeOffset.x + thinkScanX + tGazeX + (focus ? focus.gazeX*Math.abs(motion.gaze)/11 : motion.gaze);
    const gy = aim ? aim.gazeY : sp.eyeDy.x + this.gazeOffset.y + thinkScanY + tGazeY + nudge * 6 + (focus ? focus.gazeY*Math.abs(motion.gaze)/11 : 0);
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
      const ey = ((teen ? -56 * vSpinSy : -18) + gy + vSpinY * 1.08).toFixed(2);
      const esx = (eyeScale * noVisorScaleX * hSpinSx).toFixed(3);
      const esy = (eyeScale * vSpinSy).toFixed(3);
      this.els.visorEyes.setAttribute('opacity', visorOp.toFixed(2));
      this.els.visorEyes.setAttribute('transform', `translate(${ex},${ey}) scale(${esx},${esy})`);
    }
    if (this.els.visorBounce) {
      this.els.visorBounce.setAttribute('opacity', (0.55 + voiceEnv * 0.42).toFixed(2));
    }

    if (this.els.eyesBlink) {
      const blink = entry ? entry.blink : this._blinkActive;
      this.els.eyesBlink.setAttribute('transform', blink && !this.reducedMotion ? 'scale(1,0.12)' : 'scale(1,1)');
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

    if (teen) return;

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

export class LuminousSpriteElement extends (typeof HTMLElement !== 'undefined' ? HTMLElement : class {}) {
  static get observedAttributes() {
    return ['state', 'motion-style', 'age-tier', 'theme', 'dir', 'size', 'reduced-motion'];
  }

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.innerHTML = `<style>${DEFAULT_CSS}</style>
<div class="ls-root">
  <div class="ls-bubble" role="status" aria-live="polite"></div>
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
    // A reflected method call has already applied its options (including a
    // pointing target). Only external attribute changes need another update.
    if (name === 'state' && resolveState(newVal).id !== this._controller.state.id) this._controller.setState(newVal);
    if (name === 'motion-style') this._controller.setMotionStyle(newVal || this._controller.ageTier);
    if (name === 'age-tier') this._controller.setAgeTier(newVal, this.getAttribute('motion-style'));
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
    const id = this._controller?.setState(name, opts);
    this.setAttribute('state', id || resolveState(name).id);
    return id;
  }

  /** Aim the older companion's teal arm at an element, selector or viewport point. */
  pointTo(target) {
    const node = typeof target === 'string'
      ? this.getRootNode().querySelector(target) || this.ownerDocument.querySelector(target)
      : target;
    if (!node || (!node.getBoundingClientRect && !(Number.isFinite(node.x) && Number.isFinite(node.y)))) {
      return false;
    }
    return this.setState('directing', { target: node });
  }

  compare(first, second) {
    return this.setState('compare', { targets: [first, second] });
  }

  trace(points) {
    if (!Array.isArray(points) || points.length < 2) return false;
    return this.setState('trace', { targets: points });
  }

  setMotionStyle(style) {
    const resolved = resolveMotionStyle(style).id;
    this.setAttribute('motion-style', resolved);
    return this._controller?.setMotionStyle(resolved);
  }

  setAgeTier(tier) {
    this.setAttribute('age-tier', tier === 'teen' || tier === 'adult' ? 'teen' : 'young');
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
          if (opts.arriveState) this.setState(opts.arriveState, { target: targetEl });
          resolve({ x: tx, y: ty, travelStyle: styleId });
        }
      };

      this._travelRaf = requestAnimationFrame(step);
    });
  }
}

export function registerLuminousSprite(tagName = 'luminous-sprite') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, LuminousSpriteElement);
  }
}

export function bindBayanEvents(spriteEl) {
  if (typeof window === 'undefined' || !spriteEl) return () => {};

  const applyPayload = payload => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.ageTier) spriteEl.setAgeTier(payload.ageTier);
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
    if (payload.pointTo) spriteEl.pointTo(payload.pointTo);
    else if (payload.state) spriteEl.setState(payload.state);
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
