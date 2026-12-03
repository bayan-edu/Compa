import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATE_LIST,
  MOTION_PHYSICS,
  resolveState,
  buildSpriteSvg,
} from '../src/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('all 11 canonical states exist with valid leaf & eye definitions', () => {
  assert.equal(STATE_LIST.length, 11);
  const validEyes = new Set(['sleep', 'normal', 'wide', 'thinking', 'speaking', 'happy', 'nudge', 'loading']);
  for (const st of STATE_LIST) {
    assert.equal(st.l_leaf.length, 4, `${st.id} l_leaf must have 4 params`);
    assert.equal(st.r_leaf.length, 4, `${st.id} r_leaf must have 4 params`);
    assert.ok(validEyes.has(st.eyes), `${st.id} has invalid eye mode ${st.eyes}`);
  }
});

test('state aliases resolve accurately including thinking & speaking gestures', () => {
  assert.equal(resolveState('nudge').id, '06_gentle_nudge');
  assert.equal(resolveState('mastery').id, '05_mastery');
  assert.equal(resolveState('speaking').id, '11_speaking');
  assert.equal(resolveState('talking').id, '11_speaking');
  assert.equal(resolveState('04_thinking').leaves_in_front, 'right');
  assert.equal(resolveState('04_thinking').eyes, 'thinking');
  assert.equal(resolveState('11_speaking').eyes, 'speaking');
  assert.equal(resolveState('03_directing').leaves_in_front, true);
  assert.equal(resolveState('01_parked').leaves_in_front, true);
  assert.equal(resolveState('02_idle').leaves_in_front, false);
  assert.equal(resolveState('unknown_xyz').id, '02_idle');
});

test('motion physics preserves exact design kit parameters', () => {
  assert.equal(MOTION_PHYSICS.leafFollowThroughLagMs, 60);
  assert.deepEqual(MOTION_PHYSICS.blinkIntervalMs, [3200, 5400]);
  assert.equal(MOTION_PHYSICS.ageTuning.young.idleFloatPx, 6);
  assert.equal(MOTION_PHYSICS.ageTuning.teen.idleFloatPx, 3);
});

test('buildSpriteSvg produces unique instance-scoped IDs and voice waveform bars', () => {
  const svgA = buildSpriteSvg('a1');
  const svgB = buildSpriteSvg('b2');

  const idsA = [...svgA.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.ok(idsA.length >= 10, 'expected gradient/filter defs IDs');
  assert.equal(new Set(idsA).size, idsA.length, 'duplicate IDs found inside single SVG');
  assert.ok(svgA.includes('data-layer="voice-wave"'), 'expected live visor voice waveform');
  assert.ok(svgA.includes('data-eyes="thinking"'), 'expected expressive thinking eyes');
  assert.ok(svgA.includes('data-eyes="speaking"'), 'expected expressive speaking eyes');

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
