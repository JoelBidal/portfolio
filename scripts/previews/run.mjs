// Recordings for the playground's monitor (src/pages/playground.astro).
//
//   node scripts/previews/run.mjs              every project in plan.mjs
//   node scripts/previews/run.mjs stamp-card   just these slugs
//
// For each project: records the live demo with headless Chrome while playing its
// steps (record.mjs, in slow motion so heavy pages paint every frame), then encodes
// a 30 fps H.264 clip at 960×600 plus a poster (frames2mp4.swift, AVFoundation, macOS)
// into src/assets/playground/previews/<slug>.mp4 + .jpg. Raw frames go to
// originals/previews/ (gitignored). A new project needs an entry in plan.mjs.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { plan } from './plan.mjs';

const HERE = 'scripts/previews';
const WORK = 'originals/previews';
const OUT = 'src/assets/playground/previews';
mkdirSync(`${WORK}/steps`, { recursive: true });
mkdirSync(OUT, { recursive: true });
// Compile the encoder once (interpreting it on every clip is slow).
if (!existsSync(`${WORK}/frames2mp4`)) execFileSync('swiftc', ['-O', `${HERE}/frames2mp4.swift`, '-o', `${WORK}/frames2mp4`], { stdio: 'ignore' });

const env = { ...process.env, SLOW: process.env.SLOW ?? '4', GPU: process.env.GPU ?? '1', CAPW: process.env.CAPW ?? '960' };
const only = process.argv.slice(2);
for (const p of plan.filter((p) => !only.length || only.includes(p.name))) {
  const steps = `${WORK}/steps/${p.name}.json`;
  writeFileSync(steps, JSON.stringify(p.steps));
  try {
    const rec = execFileSync('node', [`${HERE}/record.mjs`, p.url, `${WORK}/${p.name}`, String(p.w ?? 1280), String(p.h ?? 800), steps, String(p.dsf ?? 1)], { encoding: 'utf8', env, timeout: 400000 }).trim();
    const enc = execFileSync(`${WORK}/frames2mp4`, [`${WORK}/${p.name}`, `${OUT}/${p.name}.mp4`, `${OUT}/${p.name}.jpg`, '960', '1100000', String(p.trim), String(p.dur), String(p.poster ?? -1)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    console.log(`${p.name}: ${rec} | ${enc}`);
  } catch (e) {
    console.log(`${p.name}: FAILED ${e.message.split('\n')[0]}`);
  }
}
