// The recording plan: one entry per playground project (name = its slug).
// url: what to record (the live site, so no dev toolbar); steps: see record.mjs;
// trim/dur: the clip's window in seconds; poster: seconds into the clip for the still;
// w/h/dsf: viewport and scale (small demos record at 640×400 ×2 to fill the frame).
const B = 'https://joelbidal.vercel.app/playground/';
const HIDE = ['eval', "const s=document.createElement('style');s.textContent='.site-nav,astro-dev-toolbar{display:none!important}';document.head.append(s)"];
export const plan = [
  { name: 'deadwax', url: 'https://deadwax-app.vercel.app/', trim: 0.3, dur: 7, steps: [['wait', 2500], ['start'], ['move', 500, 350, 900], ['wait', 600], ['wheel', 60, 30, 70], ['move', 820, 420, 900], ['wait', 800], ['wheel', -60, 15, 70], ['wait', 800]] },
  { name: 'cursor-coordinates', url: B + 'cursor-coordinates', trim: 0.2, dur: 7, steps: [['wait', 1500], HIDE, ['start'], ['move', 360, 260, 700], ['move', 760, 520, 900], ['key', 'x'], ['move', 980, 300, 800], ['key', 'y'], ['move', 520, 600, 900], ['move', 640, 380, 700], ['wait', 400]] },
  { name: 'flip-animation', url: B + 'flip-animation', trim: 3.2, dur: 6, poster: 4.2, steps: [['wait', 150], ['start'], ['wait', 600], HIDE, ['wait', 5200], ['wheel', 100, 35, 70], ['wait', 900]] },
  { name: 'stamp-card', url: B + 'stamp-card', trim: 0.2, dur: 7.5, poster: 2.5, steps: [['wait', 1800], HIDE, ['start'], ['wait', 600], ['wheel', 40, 28, 70], ['wait', 900], ['wheel', 40, 26, 70], ['wait', 900]] },
  { name: 'rio', url: B + 'rio', trim: 0.2, dur: 8, steps: [['wait', 2000], ['start'], ['wait', 600], ['to', '.cover', 0, 900], ['wait', 1300], ['eval', "location.href='/playground/rio/gallery'"], ['wait', 1600], ['move', 640, 420, 300], ['wheel', 100, 28, 70], ['wait', 700]] },
  { name: 'frames-archive', url: B + 'frames-archive', trim: 0.4, dur: 8, poster: 6.5, steps: [['wait', 150], ['start'], ['wait', 6200], ['move', 500, 300, 800], ['move', 900, 520, 900], ['wait', 600]] },
  { name: 'shoot-by-me', url: B + 'shoot-by-me', trim: 0.4, dur: 8, steps: [['wait', 150], ['start'], ['wait', 2600], ['move', 400, 300, 800], ['move', 900, 520, 900], ['tap', '[data-switch]', 0, 500], ['move', 700, 380, 900], ['wait', 1600]] },
  { name: 'transaction-detail', url: B + 'transaction-detail', w: 640, h: 400, dsf: 2, trim: 0.4, dur: 7, poster: 5.5, steps: [['wait', 150], ['start'], ['wait', 500], HIDE, ['wait', 6800]] },
  { name: 'bluehue', url: 'https://comforting-palmier-7d8f71.netlify.app/', trim: 0.3, dur: 7, steps: [['wait', 3000], ['start'], ['move', 500, 360, 900], ['wait', 500], ['wheel', 60, 30, 70], ['move', 860, 460, 900], ['wait', 700], ['wheel', 60, 20, 70], ['wait', 700]] },
  { name: 'perspective-cards', url: B + 'perspective-cards', trim: 0.2, dur: 7, steps: [['wait', 2000], ['start'], ['to', '[data-card]', 0, 700], ['wait', 900], ['to', '[data-card]', 2, 700], ['wait', 900], ['to', '[data-card]', 4, 700], ['wait', 900], ['to', '[data-card]', 6, 700], ['wait', 900]] },
  { name: 'scramble-animation', url: B + 'scramble-animation', trim: 0.2, dur: 7, steps: [['wait', 1800], HIDE, ['start'], ['move', 200, 150, 400], ['wait', 900], ['to', '[data-card]', 0, 800], ['wait', 3200], ['move', 1150, 700, 700], ['wait', 700]] },
  { name: 'text-reveal', url: B + 'text-reveal', trim: 0.4, dur: 8, steps: [['wait', 150], HIDE, ['start'], ['wait', 2800], ['move', 420, 380, 800], ['move', 860, 420, 1400], ['move', 600, 360, 1200], ['wait', 600]] },
  { name: 'scanner-text', url: B + 'scanner-text', trim: 0.2, dur: 7, steps: [['wait', 1500], HIDE, ['start'], ['move', 640, 120, 400], ['move', 640, 700, 2600], ['move', 640, 260, 1800], ['move', 640, 520, 1200], ['wait', 400]] },
  { name: 'stack-videos', url: B + 'stack-videos', trim: 0.2, dur: 8, steps: [['wait', 6500], ['start'], ['move', 640, 380, 200], ['wait', 600], ['wheel', 90, 52, 70], ['wait', 1000]] },
  { name: 'webflow-apps', url: B + 'webflow-apps', trim: 0.2, dur: 8, steps: [['wait', 2000], HIDE, ['move', 640, 400, 100], ['wheel', 100, 5, 40], ['wait', 900], ['start'], ['to', '[data-app]', 0, 700], ['wait', 900], ['tap', '[data-app]', 0, 200], ['wait', 1000], ['to', '[data-app]', 3, 700], ['wait', 800], ['tap', '[data-app]', 3, 200], ['wait', 1000], ['to', '[data-app]', 5, 700], ['wait', 800], ['tap', '[data-app]', 5, 200], ['wait', 900]] },
  { name: 'the-carpentry-slide', url: B + 'the-carpentry-slide', trim: 0.3, dur: 8, steps: [['wait', 3500], HIDE, ['start'], ['wait', 400], ['wheel', 90, 60, 60], ['wait', 600], ['tap', '[data-card]', 3, 600], ['wait', 1500]] },
];
