/**
 * Zero-dependency bundler & verifier for @bayan-edu/compa
 * Produces:
 *  - dist/compa.esm.js   (Native ES Module for Bayan LMS / bayanclass.com)
 *  - dist/compa.scorm.js (Self-contained IIFE exposing window.Compa for SCORM 1.2, WordPress, and sandboxed sims/)
 *
 * Verification gates (inspired by Bayan tools/build.mjs):
 *  1. Zero external URLs (http:// or https://) in runtime bundles
 *  2. Zero fetch() or WebAssembly usage (guaranteed safe in Nginx 1.14.0 & opaque-origin iframes)
 *  3. Reports exact raw, gzip, and brotli sizes
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

function stripModuleSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(?:const|let|var|function|class)\b)/gm, '');
}

async function build() {
  await mkdir(DIST, { recursive: true });

  const [rigSpec, spriteSvg, spriteEngine] = await Promise.all([
    readFile(join(SRC, 'rig-spec.js'), 'utf8'),
    readFile(join(SRC, 'sprite-svg.js'), 'utf8'),
    readFile(join(SRC, 'luminous-sprite.js'), 'utf8'),
  ]);

  const banner = `/* @bayan-edu/compa v1.0.0 — The Luminous Sprite (Zero-Dependency Companion) */\n`;

  const combinedBody = [
    stripModuleSyntax(rigSpec).trim(),
    stripModuleSyntax(spriteSvg).trim(),
    stripModuleSyntax(spriteEngine).trim(),
  ].join('\n\n');

  const exportsList =
    'COLORS, MOTION_PHYSICS, STATES, STATE_LIST, STATE_ALIASES, resolveState, ' +
    'BAYAN_LEAF_PATH, BODY_PATH, VISOR_PATH, buildSpriteSvg, ' +
    'DEFAULT_CSS, LuminousSpriteController, LuminousSpriteElement, registerLuminousSprite, bindBayanEvents';

  // 1. Native ES Module bundle (Bayan LMS)
  const esmOut = `${banner}${combinedBody}\n\nexport { ${exportsList} };\n`;

  // 2. Self-contained SCORM 1.2 / WordPress / Sandboxed Iframe IIFE bundle
  const scormOut =
    `${banner}(function(global){\n"use strict";\n${combinedBody}\n\n` +
    `global.Compa = { ${exportsList} };\n` +
    `})(typeof window !== "undefined" ? window : globalThis);\n`;

  // Verification gates
  for (const [name, content] of [
    ['compa.esm.js', esmOut],
    ['compa.scorm.js', scormOut],
  ]) {
    const codeNoComments = content.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    if (/\bfetch\s*\(/.test(codeNoComments)) {
      throw new Error(`Build gate failed: ${name} contains fetch()`);
    }
    if (/\bWebAssembly\b/.test(codeNoComments)) {
      throw new Error(`Build gate failed: ${name} references WebAssembly`);
    }
    if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(codeNoComments)) {
      throw new Error(`Build gate failed: ${name} contains external URL`);
    }
    await writeFile(join(DIST, name), content, 'utf8');
    const raw = Buffer.byteLength(content, 'utf8');
    const gz = gzipSync(content).length;
    const br = brotliCompressSync(content).length;
    console.log(
      `✓ dist/${name.padEnd(16)} raw ${(raw / 1024).toFixed(1)} KB | gzip ${(gz / 1024).toFixed(1)} KB | brotli ${(br / 1024).toFixed(1)} KB`
    );
  }
}

build().catch(err => {
  console.error(err.message);
  process.exit(1);
});
