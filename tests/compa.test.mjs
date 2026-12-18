import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATE_LIST,
  ENCOURAGEMENT_STATES,
  FEEDBACK_STATES,
  MOVEMENT_STATES,
  MOTION_STYLES,
  TRAVEL_STYLES,
  MOTION_PHYSICS,
  resolveState,
  resolveMotionStyle,
  resolveTravelStyle,
  buildSpriteSvg,
  LuminousSpriteController,
} from '../src/index.js';
import { NORO_TEEN_STATES } from '../design/teen-compa/animation/compa-teen.js';
import { teenAim, teenTarget, tracePoint, lessonMotion } from '../src/teen-sprite.js';
import { depthLayers, orientation, projectPoint, projectSolid } from '../src/teen-depth.js';
import { entranceFrame, gripPoint, ENTRANCE_SECONDS } from '../src/teen-entrance.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('all 33 canonical states exist with valid leaf & eye definitions', () => {
  assert.equal(STATE_LIST.length, 33);
  assert.equal(STATE_LIST.filter(s => s.category === 'lesson').length, 9);
  assert.equal(MOVEMENT_STATES.length, 5);
  assert.equal(ENCOURAGEMENT_STATES.length, 5);
  assert.equal(FEEDBACK_STATES.length, 3);
  const validEyes = new Set([
    'sleep', 'normal', 'wide', 'thinking', 'speaking', 'happy',
    'wink', 'starry', 'nudge', 'loading', 'retry', 'curious', 'oops',
  ]);
  for (const st of STATE_LIST) {
    assert.equal(st.l_leaf.length, 4, `${st.id} l_leaf must have 4 params`);
    assert.equal(st.r_leaf.length, 4, `${st.id} r_leaf must have 4 params`);
    assert.ok(validEyes.has(st.eyes), `${st.id} has invalid eye mode ${st.eyes}`);
  }
});

test('motion styles, travel styles, and state aliases resolve accurately', () => {
  assert.equal(Object.keys(MOTION_STYLES).length, 4);
  assert.equal(Object.keys(TRAVEL_STYLES).length, 5);
  assert.equal(resolveMotionStyle('energetic').id, 'energetic');
  assert.equal(resolveMotionStyle('teen').id, 'calm');

  // Smart auto travel-style routing
  assert.equal(resolveTravelStyle('auto', { arriveState: '01_parked', distance: 200, viewportDiag: 1000 }).id, 'float');
  assert.equal(resolveTravelStyle('auto', { arriveState: '18_misconception', distance: 200, viewportDiag: 1000 }).id, 'dart');
  assert.equal(resolveTravelStyle('auto', { arriveState: '02_idle', distance: 200, viewportDiag: 1000 }).id, 'glide');
  assert.equal(resolveTravelStyle('auto', { arriveState: '02_idle', distance: 800, viewportDiag: 1000 }).id, 'blink');
  assert.equal(resolveTravelStyle('glide', { reducedMotion: true }).id, 'blink');

  assert.equal(resolveState('thumbs_up').id, '12_thumbs_up');
  assert.equal(resolveState('try_again').id, '17_try_again');
  assert.equal(resolveState('dx').id, '18_misconception');
  assert.equal(resolveState('oops').id, '19_oops');
  assert.equal(resolveState('spin').id, '20_spinning');
  assert.equal(resolveState('no').id, '21_head_shake_no');
  assert.equal(resolveState('cartwheel').id, '22_cartwheel');
  assert.equal(resolveState('fly').id, '23_flying');
  assert.equal(resolveState('vertical_spin').id, '24_vertical_spin');
});

test('motion physics preserves exact design kit parameters', () => {
  assert.equal(MOTION_PHYSICS.leafFollowThroughLagMs, 60);
  assert.deepEqual(MOTION_PHYSICS.blinkIntervalMs, [3200, 5400]);
});

test('buildSpriteSvg produces unique instance-scoped IDs and all props', () => {
  const svgA = buildSpriteSvg('a1');
  const svgB = buildSpriteSvg('b2');
  const idsA = [...svgA.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(idsA).size, idsA.length, 'duplicate IDs found inside single SVG');
  for (const marker of ['data-thumb="0"', 'data-clap-ripple', 'data-prop="try_again"', 'data-prop="misconception"', 'data-prop="oops"']) {
    assert.ok(svgA.includes(marker), `missing SVG element: ${marker}`);
  }
  const idsB = [...svgB.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  for (const id of idsA) {
    assert.ok(!idsB.includes(id), `ID collision across instances: ${id}`);
  }
});

test('older Noro covers all canonical states with rigid pointers and matching face layers', () => {
  const svg = buildSpriteSvg('test', 'teen');
  assert.equal(svg, buildSpriteSvg('test', 'adult'));
  assert.doesNotMatch(svg, /data-prop=|data-heart|data-confetti/);
  assert.equal((svg.match(/data-vbar=/g) || []).length, 5);
  const ids = Object.values(NORO_TEEN_STATES).map(name => resolveState(name).id);
  assert.deepEqual(new Set(ids), new Set(STATE_LIST.map(s => s.id)));
  const rig = new LuminousSpriteController(testRoot(), { ageTier: 'teen', reducedMotion: true });
  assert.equal(rig.motionStyle, 'calm');
  for (const id of ids) {
    rig.setState(id);
    const { mouth, light, l_leaf, r_leaf } = rig.state;
    if (mouth !== 'hidden') assert.ok(svg.includes(`data-mouth="${mouth}"`), id);
    if (light) assert.ok(svg.includes(`data-light="${light}"`), id);
    for (const pose of [l_leaf, r_leaf]) {
      assert.equal(pose[3], 1);
      assert.ok(pose.every(Number.isFinite));
    }
    const still = rig.els.leafR.transform;
    const teal = rig.els.leafL.transform;
    rig._renderFrame(2000, 0.016);
    assert.equal(rig.els.leafR.transform, still, id);
    assert.equal(rig.els.leafL.transform, teal, id);
  }
});

// Record SVG writes without depending on a browser or a third-party DOM.
function testRoot() {
  const pointer = { setAttribute(k, v) { this[k] = v; } };
  const teal = { ...pointer };
  const body = { ...pointer };
  const svg = {
    dataset: {},
    getScreenCTM: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    set outerHTML(markup) {
      this.dataset.edition = markup.includes('data-edition="teen"') ? 'teen' : 'young';
    },
  };
  return {
    querySelectorAll: () => [],
    querySelector(selector) {
      if (selector === '.ls-svg') return svg;
      if (selector === '[data-layer="sprite-rig"]') return body;
      if (selector === '[data-layer="leaf-left-turquoise"]') return teal;
      if (selector === '[data-layer="leaf-right-gold"]') return pointer;
      return null;
    },
  };
}

test('changing edition preserves the current action and motion style changes preserve the rig', () => {
  const root = testRoot();
  const rig = new LuminousSpriteController(root, { state: 'directing' });
  const youngPose = rig.state;
  rig.setAgeTier('adult');
  rig.setMotionStyle('energetic');
  assert.equal(root.querySelector('.ls-svg').dataset.edition, 'teen');
  assert.equal(rig.state.id, youngPose.id);
  assert.equal(rig.state.light, 'beam');
  rig.setState('welcome', { immediate: true });
  rig._stateEnteredAt = rig._startTs = 10;
  rig._renderFrame(100, 0.016);
  const gold = rig.els.leafR.transform;
  const teal = rig.els.leafL.transform;
  rig._renderFrame(500, 0.016);
  assert.equal(rig.els.leafR.transform, gold);
  assert.notEqual(rig.els.leafL.transform, teal);
  rig.setAgeTier('young');
  assert.equal(root.querySelector('.ls-svg').dataset.edition, 'young');
  assert.equal(rig.state, resolveState('welcome'));
  assert.equal(youngPose.light, undefined);
});

test('teal tip aligns to the near edge of a moving element under scale and body rotation', () => {
  const svg = { getScreenCTM: () => ({ a: 0.5, b: 0, c: 0, d: 0.5, e: 100, f: 50 }) };
  const rect = { left: 350, top: 130, width: 100, height: 40 };
  const button = { getBoundingClientRect: () => rect };
  assert.deepEqual(teenTarget(svg, button), { x: 500, y: 200 });
  rect.left = 0;
  assert.deepEqual(teenTarget(svg, button), { x: 0, y: 200 });
  for (const point of [{ x: 0, y: 200 }, { x: 1000, y: 10 }, { x: 210, y: 480 }, { x: 230, y: 210 }]) {
    const aim = teenAim(point, 196, 193, 15);
    const theta = 15 * Math.PI / 180;
    const a = aim.angle * Math.PI / 180;
    const tipX = aim.x + 62 * Math.sin(a);
    const tipY = aim.y - 62 * Math.cos(a);
    assert.ok(Math.abs(196 + tipX * Math.cos(theta) - tipY * Math.sin(theta) - point.x) < 1e-6);
    assert.ok(Math.abs(193 + tipX * Math.sin(theta) + tipY * Math.cos(theta) - point.y) < 1e-6);
  }
});

test('directing launches, turns, tracks a new target and returns to rest', () => {
  const rig = new LuminousSpriteController(testRoot(), { ageTier: 'teen' });
  rig.setState('directing', { target: { x: 650, y: 196 } });
  const start = rig._stateEnteredAt;
  rig._renderFrame(start + 340, 0.016);
  const mid = rig._lastTeal;
  rig._renderFrame(start + 800, 0.016);
  assert.ok(mid.x < rig._lastTeal.x && mid.angle > 100);
  assert.ok(rig._lastTeal.x > 380);
  rig.setReducedMotion(true);
  rig.setState('directing', { target: { x: -100, y: 196 } });
  assert.equal(rig._lastTeal.x, -234);
  rig.setReducedMotion(false);
  rig.setState('idle');
  assert.equal(rig.springs.lTx.x, -234);
  for (let i = 1; i <= 80; i++) rig._renderFrame(start + 1000 + 16 * i, 0.016);
  assert.ok(Math.abs(rig._lastTeal.x + 121) < 0.1);
});

test('thinking folds both arms and taps twice before pausing', () => {
  const rig = new LuminousSpriteController(testRoot(), { ageTier: 'teen', state: 'thinking' });
  assert.equal(rig.state.light, 'thought');
  assert.equal(rig.state.leaves_in_front, true);
  assert.ok(rig.state.eye_dy < -8);
  const handY = ms => {
    rig._renderFrame(rig._stateEnteredAt + ms, 0.016);
    return Number(rig.els.leafR.transform.match(/translate\([^,]+,([^)]+)/)[1]);
  };
  assert.ok(handY(670) < handY(920) - 6);
  assert.ok(handY(1170) < handY(1700) - 6);
});

test('lesson gestures compare two targets, trace in supplied order and step aside on either side', () => {
  const rig = new LuminousSpriteController(testRoot(), { ageTier: 'teen', reducedMotion: true });
  const targets = [{ x: 600, y: 198 }, { x: -200, y: 198 }];
  rig.setState('compare', { targets });
  assert.equal(rig._lastTeal.x, -338);
  assert.equal(rig._lastGold.x, 338);
  assert.equal(targets[0].x, 600);
  assert.deepEqual(tracePoint([...targets, { x: -200, y: 398 }], 0.9), { x: -200, y: 298 });
  rig.setState('trace', { targets });
  assert.ok(!rig.els.leafL.transform.includes('NaN'));
  rig.setState('step_aside', { side: 'left' });
  assert.equal(rig.springs.bodyTx.x, 100);
  assert.equal(rig.springs.bodyScale.x, 0.58);
  rig.setState('step_aside');
  assert.equal(rig.springs.bodyTx.x, 300);
  rig.setState('idle');
  assert.equal(rig.springs.bodyScale.x, 1);
  assert.equal(rig.springs.bodyTx.x, 200);
});

test('applause delivers three separated contacts and reduced motion holds one pose', () => {
  const beats = Array.from({ length: 240 }, (_,i) => lessonMotion('15_applause', i/100, false, 1));
  assert.equal(beats.filter((p,i) => p.contact === 1 && beats[i-1].contact < 1).length, 3);
  assert.ok(beats.every(p => p.contact < 1 || p.impact > 0.85));
  for (const state of STATE_LIST) {
    assert.deepEqual(lessonMotion(state.id, 0, true, 1), lessonMotion(state.id, 1.75, true, 1), state.id);
  }
});

test('3D rotations preserve lengths, expose solid sides, hide the face at the back and reset', () => {
  const element = () => ({ setAttribute(k,v) { this[k] = v; }, removeAttribute(k) { delete this[k]; } });
  const layers = depthLayers(element, () => Array.from({ length: 18 }, element), 'shell');
  for (const angles of [[Math.PI/2,0],[0,Math.PI/2],[0.45,0.27]]) {
    const matrix = orientation(...angles);
    const point = projectPoint(matrix, 42,-18,30);
    assert.ok(Math.abs(Math.hypot(...point) - Math.hypot(42,-18,30)) < 1e-6);
    projectSolid(layers, matrix);
    assert.ok(layers.panels.some(p => p.display === 'inline' && p.d.startsWith('M')));
  }
  projectSolid(layers, orientation(Math.PI,0));
  assert.equal(layers.front.display, 'none');
  assert.equal(layers.back.display, 'inline');
  projectSolid(layers, null);
  assert.equal(layers.depth.display, 'none');
  assert.equal(layers.front.display, 'inline');
  assert.equal(layers.front.transform, undefined);
});

test('entrance cracks open, peeks, waves with teal and steps through before settling', () => {
  assert.equal(entranceFrame(0).open, 0);
  assert.equal(entranceFrame(1.14).eyes, 'wide');
  assert.ok(entranceFrame(1.37).y > entranceFrame(1.14).y + 36);
  for (const time of [1.14, 1.37, 1.8]) {
    const f = entranceFrame(time);
    const [x,y] = gripPoint(f, true, 0, 0);
    const r = f.roll * Math.PI/180;
    assert.ok(Math.abs(f.x + f.scale*(x*Math.cos(r)-y*Math.sin(r)) - 117) < 0.01);
    assert.ok(Math.abs(f.y + f.scale*(x*Math.sin(r)+y*Math.cos(r)) - 181) < 0.01);
  }
  const a = entranceFrame(2.44), b = entranceFrame(2.66);
  assert.equal(a.eyes, 'happy');
  assert.ok(Math.abs(a.lr-b.lr) > 55);
  assert.equal(a.rightGrip, 1);
  assert.equal(a.reveal, 0);
  assert.equal(entranceFrame(3.7).reveal, 1);
  assert.equal(entranceFrame(3.88).impact, 1);
  assert.equal(entranceFrame(ENTRANCE_SECONDS).open, 0);
});

test('entrance is replayable, interruptible, and returns to idle once', () => {
  const rig = new LuminousSpriteController(testRoot(), { ageTier: 'teen' });
  for (const name of ['enter','entrance','33_entrance']) {
    assert.equal(rig.setState(name), '33_entrance');
    const start = rig._stateEnteredAt;
    rig._renderFrame(start + 1500, 0.016);
    assert.equal(rig.state.id, '33_entrance');
    rig._renderFrame(start + 4700, 0.016);
    assert.equal(rig.state.id, '02_idle');
  }
  rig.setState('entrance');
  rig.setState('listening');
  rig._renderFrame(rig._stateEnteredAt + 5000, 0.016);
  assert.equal(rig.state.id, '07_listening');
  rig.setReducedMotion(true);
  rig.setState('entrance');
  assert.equal(rig._entryExpression, 'still');
  const svg = buildSpriteSvg('instance', 'teen');
  assert.ok(svg.includes('id="instance-body-cut"'));
  assert.ok(!buildSpriteSvg('other', 'teen').includes('instance-body-cut'));
});

test('built dist bundles exist and contain zero fetch() or WebAssembly calls in executable code', async () => {
  const esm = await readFile(join(ROOT, 'dist/compa.esm.js'), 'utf8');
  const scorm = await readFile(join(ROOT, 'dist/compa.scorm.js'), 'utf8');
  const scormCode = scorm.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.ok(esm.includes('export {'));
  assert.ok(scorm.includes('global.Compa ='));
  assert.ok(scormCode.includes('moveTo('));
  assert.ok(!/\bfetch\s*\(/.test(scormCode));
  assert.ok(!/\bWebAssembly\b/.test(scormCode));
});
