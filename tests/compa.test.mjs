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
} from '../src/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('all 19 canonical states exist with valid leaf & eye definitions', () => {
  assert.equal(STATE_LIST.length, 24);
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
