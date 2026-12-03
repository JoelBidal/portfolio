// node scripts/previews/record.mjs <url> <outDir> <w> <h> <steps.json> [deviceScaleFactor] (see run.mjs)
// Records a page with Chrome's screencast while running a list of steps, then
// writes frames/NNNN.jpg + times.json (seconds from the first frame).
// Steps: ["wait",ms] ["move",x,y,ms] ["click",x,y] ["key",k] ["wheel",dy,count,ms]
//        ["eval",js] ["start"] (begin recording; default: at once) ["to",selector,n,ms]
//        (move to the centre of the nth match) ["tap",selector,n,ms] (move there and click)
// Env: SLOW=n slow motion, GPU=1 Metal rendering, CAPW=width of the captured frames.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, W = '1280', H = '800', stepsFile, DSF = '1'] = process.argv.slice(2);
const steps = JSON.parse(readFileSync(stepsFile, 'utf8'));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(
  CHROME,
  ['--headless=new', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', ...(process.env.GPU ? ['--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--enable-zero-copy'] : []), `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rec-'))}`, `--window-size=${W},${H}`, 'about:blank'],
  { stdio: 'ignore' },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(150);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const frames = [];
let recording = false;
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) (pending.get(msg.id)(msg), pending.delete(msg.id));
  if (msg.method === 'Page.screencastFrame') {
    const { data, metadata, sessionId } = msg.params;
    if (recording) frames.push({ data, t: metadata.timestamp });
    send('Page.screencastFrameAck', { sessionId });
  }
};
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++id;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: +DSF, mobile: false });
await send('Page.enable');
// Slow motion (SLOW=4): the page's clock runs SLOW times slower, so heavy pages get
// time to paint every frame; step durations stretch by SLOW and the frame times are
// divided by SLOW again, so the clip plays at normal speed.
const SLOW = Number(process.env.SLOW || 1);
if (SLOW > 1) {
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const S = ${SLOW}, k = 1 / S;
      const pn = performance.now.bind(performance), t0 = pn();
      performance.now = () => t0 + (pn() - t0) * k;
      const dn = Date.now, d0 = dn();
      Date.now = () => d0 + (dn() - d0) * k;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => raf((ts) => cb(t0 + (ts - t0) * k));
      const st = window.setTimeout.bind(window), si = window.setInterval.bind(window);
      window.setTimeout = (fn, ms = 0, ...a) => st(fn, ms * S, ...a);
      window.setInterval = (fn, ms = 0, ...a) => si(fn, ms * S, ...a);
      const slowMedia = (e) => { if (e.target instanceof HTMLMediaElement) e.target.playbackRate = k; };
      document.addEventListener('play', slowMedia, true);
      document.addEventListener('loadedmetadata', slowMedia, true);
    })();`,
  });
  await send('Animation.enable');
}
const slowCss = () => SLOW > 1 && send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
const CAP = Number(process.env.CAPW || +W * +DSF);
await send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: CAP, maxHeight: Math.round((CAP * +H) / +W), everyNthFrame: 1 });
let mx = +W / 2;
let my = +H / 2;
const start = () => (recording = true);
await send('Page.navigate', { url });
await slowCss();
if (!steps.some((s) => s[0] === 'start')) start();

const centre = async (sel, n = 0) => {
  const r = await send('Runtime.evaluate', {
    expression: `(() => { const el = document.querySelectorAll(${JSON.stringify(sel)})[${n}]; if (!el) return null; const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()`,
    returnByValue: true,
  });
  return r.result?.result?.value;
};
for (let [op, ...a] of steps) {
  if (op === 'to' || op === 'tap') {
    const [sel, n = 0, ms = 600] = a;
    const c = await centre(sel, n);
    if (!c) {
      console.warn(`no element ${sel}[${n}]`);
      continue;
    }
    if (op === 'tap') {
      op = 'move';
      a = [...c, ms];
      // move there, then click
      const n2 = Math.max(1, Math.round(ms / 16));
      const [x0, y0] = [mx, my];
      for (let i = 1; i <= n2; i++) {
        const k = i / n2;
        mx = x0 + (c[0] - x0) * k;
        my = y0 + (c[1] - y0) * k;
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
        await sleep(16);
      }
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: mx, y: my, button: 'left', clickCount: 1 });
      continue;
    }
    op = 'move';
    a = [...c, ms];
  }
  if (op === 'start') start();
  else if (op === 'wait') {
    await sleep(a[0] * SLOW);
    await slowCss();
  }
  else if (op === 'move') {
    const [x, y, ms0 = 600] = a;
    const ms = ms0 * SLOW;
    const n = Math.max(1, Math.round(ms / 16));
    const [x0, y0] = [mx, my];
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      mx = x0 + (x - x0) * e;
      my = y0 + (y - y0) * e;
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my });
      await sleep(16);
    }
  } else if (op === 'click') {
    const [x, y] = a;
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  } else if (op === 'key') {
    const k = a[0];
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, text: k.length === 1 ? k : undefined, code: k.length === 1 ? `Key${k.toUpperCase()}` : k });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k.length === 1 ? `Key${k.toUpperCase()}` : k });
  } else if (op === 'wheel') {
    const [dy, count, ms = 40, dx = 0] = a;
    for (let i = 0; i < count; i++) {
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mx, y: my, deltaX: dx, deltaY: dy });
      await sleep(ms * SLOW);
    }
  } else if (op === 'eval') {
    await send('Runtime.evaluate', { expression: `(async () => { ${a[0]} })()`, awaitPromise: true });
  }
}
await send('Page.stopScreencast');
await sleep(200);
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'frames'), { recursive: true });
const t0 = frames[0]?.t ?? 0;
frames.forEach((f, i) => writeFileSync(join(out, 'frames', `${String(i).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64')));
writeFileSync(join(out, 'times.json'), JSON.stringify(frames.map((f) => +((f.t - t0) / SLOW).toFixed(4))));
console.log(`${frames.length} frames, ${((frames.at(-1)?.t - t0) / SLOW).toFixed(2)}s`);
ws.close();
chrome.kill();
process.exit(0);
