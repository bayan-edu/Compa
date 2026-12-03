import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATE_LIST,
  ENCOURAGEMENT_STATES,
  MOTION_STYLES,
  MOTION_PHYSICS,
  resolveState,
  resolveMotionStyle,
  buildSpriteSvg,
} from '../src/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('all 16 canonical states exist with valid leaf & eye definitions', () => {
  assert.equal(STATE_LIST.length, 16);
  assert.equal(ENCOURAGEMENT_STATES.length, 5);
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
  ]);
  for (const st of STATE_LIST) {
    assert.equal(st.l_leaf.length, 4, `${st.id} l_leaf must have 4 params`);
    assert.equal(st.r_leaf.length, 4, `${st.id} r_leaf must have 4 params`);
    assert.ok(validEyes.has(st.eyes), `${st.id} has invalid eye mode ${st.eyes}`);
  }
});

test('motion styles and state aliases resolve accurately', () => {
  assert.equal(Object.keys(MOTION_STYLES).length, 4);
  assert.equal(resolveMotionStyle('energetic').id, 'energetic');
  assert.equal(resolveMotionStyle('teen').id, 'calm');
  assert.equal(resolveMotionStyle('unknown').id, 'playful');

  assert.equal(resolveState('thumbs_up').id, '12_thumbs_up');
  assert.equal(resolveState('like').id, '13_giving_like');
  assert.equal(resolveState('star').id, '14_giving_star');
  assert.equal(resolveState('clap').id, '15_applause');
  assert.equal(resolveState('high_five').id, '16_high_five');
  assert.equal(resolveState('speaking').id, '11_speaking');
  assert.equal(resolveState('04_thinking').leaves_in_front, 'right');
});

test('motion physics preserves exact design kit parameters', () => {
  assert.equal(MOTION_PHYSICS.leafFollowThroughLagMs, 60);
  assert.deepEqual(MOTION_PHYSICS.blinkIntervalMs, [3200, 5400]);
});

test('buildSpriteSvg produces unique instance-scoped IDs and all encouragement props', () => {
  const svgA = buildSpriteSvg('a1');
  const svgB = buildSpriteSvg('b2');

  const idsA = [...svgA.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.ok(idsA.length >= 12, 'expected gradient/filter defs IDs');
  assert.equal(new Set(idsA).size, idsA.length, 'duplicate IDs found inside single SVG');

  for (const prop of ['thumbs_up', 'like', 'star', 'applause', 'high_five']) {
    assert.ok(svgA.includes(`data-prop="${prop}"`), `missing encouragement prop: ${prop}`);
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
