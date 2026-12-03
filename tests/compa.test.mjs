import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATE_LIST,
  ENCOURAGEMENT_STATES,
  FEEDBACK_STATES,
  MOTION_STYLES,
  MOTION_PHYSICS,
  resolveState,
  resolveMotionStyle,
  buildSpriteSvg,
} from '../src/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('all 19 canonical states exist with valid leaf & eye definitions', () => {
  assert.equal(STATE_LIST.length, 19);
  assert.equal(ENCOURAGEMENT_STATES.length, 5);
  assert.equal(FEEDBACK_STATES.length, 3);
  const validEyes = new Set([
    'sleep',
    'normal',
    'wide',
    'thinking',
    'speaking',
    'happy',
    'wink',
    'starry',
    'nudge',
    'loading',
    'retry',
    'curious',
    'oops',
  ]);
  for (const st of STATE_LIST) {
    assert.equal(st.l_leaf.length, 4, `${st.id} l_leaf must have 4 params`);
    assert.equal(st.r_leaf.length, 4, `${st.id} r_leaf must have 4 params`);
    assert.ok(validEyes.has(st.eyes), `${st.id} has invalid eye mode ${st.eyes}`);
  }
});

test('motion styles, encouragement, and negative feedback aliases resolve accurately', () => {
  assert.equal(Object.keys(MOTION_STYLES).length, 4);
  assert.equal(resolveMotionStyle('energetic').id, 'energetic');
  assert.equal(resolveMotionStyle('teen').id, 'calm');

  assert.equal(resolveState('thumbs_up').id, '12_thumbs_up');
  assert.equal(resolveState('clap').id, '15_applause');
  assert.equal(resolveState('try_again').id, '17_try_again');
  assert.equal(resolveState('wrong').id, '17_try_again');
  assert.equal(resolveState('dx').id, '18_misconception');
  assert.equal(resolveState('misconception').leaves_in_front, 'left');
  assert.equal(resolveState('oops').id, '19_oops');
});

test('motion physics preserves exact design kit parameters', () => {
  assert.equal(MOTION_PHYSICS.leafFollowThroughLagMs, 60);
  assert.deepEqual(MOTION_PHYSICS.blinkIntervalMs, [3200, 5400]);
});

test('buildSpriteSvg produces unique instance-scoped IDs, flying thumbs, clap spark, and feedback props', () => {
  const svgA = buildSpriteSvg('a1');
  const svgB = buildSpriteSvg('b2');

  const idsA = [...svgA.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(idsA).size, idsA.length, 'duplicate IDs found inside single SVG');

  for (const marker of [
    'data-thumb="0"',
    'data-thumb="2"',
    'data-clap-ripple',
    'data-prop="try_again"',
    'data-prop="misconception"',
    'data-prop="oops"',
  ]) {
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
  assert.ok(!/\bfetch\s*\(/.test(scormCode));
  assert.ok(!/\bWebAssembly\b/.test(scormCode));
});
