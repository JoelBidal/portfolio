# CLAUDE.md

Context for working on Joel Bidal's portfolio (joelbidal.com.ar). Read this before changing anything.

## Working with Joel

- Joel writes in Spanish (rioplatense). Talk to him in Spanish.
- Everything in the repo is **100% English**: content, URLs, code, comments, commit messages.
- He is a designer + developer + photographer. Design quality and microinteractions matter more than speed.
- No rush: the Webflow migration happens over weeks. Webflow stays live until the new site is ready.

## Goal and positioning

Replace the current Webflow site (Basic plan, to be cancelled entirely, no Webflow subdomain kept) with this fully coded Astro site on **Vercel** (free Hobby plan). Deploys are previews for now; Vercel becomes the production host at launch.

**Only `main` deploys** (Joel, Dec 3, 2026): `vercel.json` turns off automatic deployments for every other branch (`git.deploymentEnabled`: `*` and `**` false, `main` true; a branch matching any `true` rule deploys, `**` covers names with a slash like `feat/x`). Every deployment stores the whole build (~300 MB, mostly photography) and the free team has 10 GB of Deployment Storage (75% used by Dec 3, 2026). Work is checked locally (`npm run dev`) and pushed once per PR, when Joel asks; PRs have no preview link.

- **Designs** (Joel's own design work; called "Explorations" on Webflow, renamed Dec 1, 2026) get the **same prominence as client work**.
- Positioning: building websites is Joel's core skill and design is growing fast. Hero: "I build websites, and lately I design them too. Client sites and my own designs, side by side." Don't call him a designer first.
- **Playground** (sideprojects) is secondary: practice and experiments.
- Direction: clean layout, lots of subtle microinteractions. North star reference: open-systems.co (simplicity, keyboard shortcuts). Also liked: pedroajo.com, austen.fun (grids), nicotherin.com (photo zoom), pabloescudero.com.

## Sitemap

| Route          | Page        | Notes |
| -------------- | ----------- | ----- |
| `/`            | Index       | Clients + Designs in one grid (spread evenly), filter via `?filter=designs\|clients` (FLIP animation). Quiet counts on Clients/Designs, no role label. |
| `/photography` | Photography | A scrolling field of small photos drawing figures, in random order, with camera zoom (after nicotherin.com). `?format=digital\|analog`. |
| `/bookmarks`   | Bookmarks   | References, notes, tweets, images and videos that spark something (added Dec 1–2, 2026). Masonry, any block can be liked. See Key interactions. |
| `/about`       | About       | Bio, experience, clients (hover preview), capabilities; then the **Playground** section (`#playground`). No closing call-to-action button (removed Dec 2, 2026). |
| `/contact`     | Contact     | Working form, email copy, CV download, socials. |

Redirects (in `astro.config.mjs`; must be real 301s on Vercel, not meta-refresh pages): `/lets-talk` → `/contact`, `/playground` and `/works` (the Webflow sideproject list) → `/about#playground`, `/explorations` → `/?filter=designs`, every old sideproject URL → its `/playground/<slug>` (discarded ones → `/about#playground`), `/bluehue` → its Netlify URL.

**Playground has no page of its own** (Joel, Dec 2, 2026, after trying a standalone list and a year list with a video monitor): it is its own section of About, right under the facts table (not a row in it), with no label above: the title it had as a page ("Small interactions I build to learn, test ideas or just have fun.", at the size of About's title) and one column per year (Option C of the layouts artifact https://claude.ai/artifact/GJffmLo9nNv3tMesBnXZrD): the year with a line under it, the `New` tag on the newest year and the project count on the others, the names below (4 columns sized by content, 2 on phones). Projects still live at `/playground/<slug>`; their way back is `/about#playground`, and About is the current nav item there. `/resume` → `/joel-bidal-resume.pdf` is a **302** (the CV link Joel shares; a 301 would stick in browsers): to update the CV, replace `public/joel-bidal-resume.pdf` with the same name. The older Webflow redirects (`/works/trendings`, `/works/apps-animation`, `/works/stack-web`, `/works/nike-3d-hero`) point straight at their final pages.

Global UI: floating pill nav at the bottom (keys **1–5**: Index, Photography, Bookmarks, About, Contact; from `nav` in `src/data/site.ts`, which also feeds the palette; on narrow phones the items slide inside the pill, faded on the edge that has more, with the current page brought into view), **⌘K / Ctrl+K** command palette, a clock sentence in the header (`It’s 1:12 PM in Rosario, Argentina`, sans 12px; on hover the sentence blurs out and the difference with the visitor's time focuses in letter by letter, e.g. `4 hours behind you`; no movement), theme toggle, sound toggle. Header tools are bare icons (no container, muted until hover). **No footer** (removed Dec 1, 2026).

Server routes (`prerender = false`, Vercel functions; everything else is static): `/api/contact` (Resend), `/api/geo` (Stack Videos), `/api/likes` (Bookmarks). Env vars in the `astro:env` schema (`astro.config.mjs`) and `.env.example`: `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`.

## Design system: "Terminal calm"

Fonts: **Geist Sans** + **Geist Mono** (`@fontsource`, self-hosted). Tokens live in `src/styles/global.css`; always use the CSS variables, never hardcode colors.

| Token     | Light     | Dark      |
| --------- | --------- | --------- |
| `--bg`      | `#F5F5F3` | `#0F0F0F` |
| `--surface` | `#FFFFFF` | `#1A1A1A` |
| `--ink`     | `#111111` | `#EDEDEA` |
| `--muted`   | `#6B6B6B` | `#9A9A96` |
| `--line`    | `#EBEBE7` | `#222222` |
| `--accent`  | `#2B50E8` | `#7BFF92` (mint green) |
| `--tile`    | `--surface` | `#161616` (client tiles, a touch darker than `--surface`) |

- Easing `--ease-out: cubic-bezier(0.2, 0.7, 0.1, 1)`; gutter 32px (16px ≤720px).
- **Radii**: `--radius` 9px (cards, panels, inputs), `--radius-sm` 6px (buttons, chips). Only dots/pills use 999px. Never hardcode radii. Borders are 1px `--line` (kept light).
- **Mono uppercase is always ~9px** (`.label`, header time, facts), letter-spacing 0.08em, muted.
- Segmented controls for filters (`.segmented`, `aria-pressed`) use **sans 12px**, a step below the nav so they don't compete. On the index, Clients and Designs carry a very quiet count as `<sup>` (mono 8px, 45% opacity); no other counts.
- **Every active state and every button uses `--accent`** (bg) with `--on-accent` (text), and `--accent-hover` on hover (a step towards `--ink`): filters, nav current page, chips, Esc, Visit site, Send. Exceptions: the design card slider (arrows, dots) and video controls (play button, timeline, volume) stay neutral (`--ink`, glass `--nav-bg`).
- Command palette: category hints are 9px mono uppercase plain text, no pill or border, like the client services (`Page`, no shortcut number); hover moves the selection.
- **No arrows (↗ →) on links or buttons.** Arrow icons only where they are the control itself (slider/viewer prev-next).
- Nav shortcuts are drawn as small keycaps (`.key`, 14px, mono 8px like the filter counts), separated from the label.
- Filter buttons: switching state snaps (`.segmented[data-switching]` disables transitions for two frames); only hover fades. A cross-fade between pressed states read as a flicker.
- Index cards: border is `--line` at 60% (a step quieter than elsewhere).
- **No text under cards** (no title/year captions). Names live in the viewer, in aria-labels and in the command palette.
- **Theme** is **light by default**; dark only when the visitor picks it (`localStorage.theme`). The switch is instant: no reveal animation, transitions are suppressed during the swap.
- **Sound**: very subtle, synthesized with Web Audio (`src/scripts/sound.ts`), **on by default** (Dec 1, 2026); browsers only allow audio after the first interaction, which also unlocks the AudioContext. Turning it off is remembered (`localStorage.sound = 'off'`). Add `data-sound="tick|soft|shutter|confirm"` to any clickable element. Header icons use round caps and joins.
- **Logo** (Joel's, Dec 1, 2026; source `src/assets/logo.svg`): eight dots in a ring, inlined in `Header.astro` at 26px in `--ink`, replacing the "Joel Bidal" text. Motion = Joel's pick "B1, float and return" (from the proposals artifact https://claude.ai/artifact/DYwQFuFjCfmQrMkoF7Uoxn): a 10 s cycle where the dots rest in the ring (2.6 s), drift apart on slow paths of their own (10 viewBox units), and settle back. The paths are sampled at build time into one CSS keyframe list per dot; on hover/focus a small script eases each dot home from wherever it is (700 ms, Web Animations, `--ease-out` curve) and holds it there (`.is-home`); on leave the cycle restarts at its rest phase, so neither direction jumps. Still with reduced motion. Avoid anything that travels round the ring in sequence: it reads as a loading spinner. Favicon = the logo (`public/favicon.svg`, follows the OS colour scheme) + `public/apple-touch-icon.png`.
- **Meta**: default title `Joel Bidal — Web developer & designer` (`site.role`); description echoes the hero.
- Respect `prefers-reduced-motion`.
- Write `backdrop-filter` **unprefixed only**. With both forms present, the production minifier keeps just `-webkit-backdrop-filter`, which Chrome ignores (no blur on Vercel, fine in dev).

## Key interactions

- **Grid**: **masonry**, nothing is cropped (Joel chose it on Dec 1, 2026, when designs with very different ratios came in). 4 columns, 3 under 1200px, 2 under 960px, 1 under 600px (`--cols` on `.grid`). Each card keeps its own aspect ratio (`--card-ar`: the first variant's ratio for designs, **4:3 for clients**, compact so they mix with the designs). `layout()` in `index.astro` places each visible card, in order, at the top of the shortest column (absolute positions, grid height set in JS). **Clients must not cluster** (only when both kinds are visible; a single-kind filter keeps the plain order): a client pays a px penalty for a spot right under another client (0.6 × column width) or level with one in the next column (0.35 ×), and one of the next two designs may go first instead, as long as designs stay within 8% (`LEAD`) of the clients' progress (otherwise the last rows end up all clients). Tuned by counting touching clients at 4, 3 and 2 columns (1440: 0 stacked, 1 side by side). Layout runs again on width changes and on every filter change. Without JS it is a plain grid with the same first row. The filter FLIP animates position (and scale, if the width changed).
- **Designs**: 20 cards (Joel regrouped and pruned them on Dec 1, 2026), media copied from the Webflow `/explorations` page (the caption named the group) into `src/assets/designs/<slug>/<slug>-NN.ext`, optimized with `astro:assets`. The viewer shows each image whole at its own ratio: the card-sized file shows at once and the sharp one fades in on top once decoded (prefetched on hover and for neighbours). **No detail pages**. A design can have **several variants in one card** (`media[]`), with an inner scroll-snap slider (arrows on hover, dots, swipe on touch); variants with another ratio than the first are shown whole (`data-fit="contain"`). Clicking opens a large viewer (dialog); ←/→ walks every image, variants included, then the next design. Esc closes. Focus stays on the dialog (the clone is `tabindex=-1`, it is replaced on every step) and arrow keys are captured at document level while it is open, so the card slider behind never scrolls. Deep link `/?filter=designs#slug`.
- **Videos** in designs: `<slug>-NN.mp4` next to `<slug>-NN.jpg` (its first frame, used as the poster). Encode with `swift scripts/encode-video.swift` (H.264, no audio unless `--audio`, long side ≤1600px, ~4.5 Mbps; MPEG-2 sources work too; a 12 s clip is about 6 MB; `--poster-at <s>` takes the poster from that second, for videos that open on black) and keep the full-quality source in `originals/` (gitignored; GitHub refuses files over 100 MB). Card videos are muted loops that play only while on screen (IntersectionObserver), never with reduced motion; the viewer continues from the card's frame.
- **Clients**: old and current, **one-colour logos, no screenshots, no industry**. White tile (`--surface`). Since Dec 1, 2026 every logo is a single solid colour that follows the theme (dark on light, white on dark): `src/data/logos.ts` turns every fill, stroke and gradient into `currentColor` (`--ink`), so a new logo needs no colour setup, whatever colours its file has. Logos are inlined SVGs; classes/ids are prefixed per logo. Size is normalized by area (`logoWidth`, area 330 / max 48%) plus a per-logo optical `scale`. On open the logo rises by `--lift` (half the panel height, measured with a ResizeObserver) so it is centred above the panel, scale 0.94. Services default to `Website development`; StudioLoom (added Dec 1, 2026, no Visit site) is `Website development & design`. Hover/focus/tap reveals a top row (the service as a mono uppercase 9px tag on the left, `--accent` text on a 10% `--accent` wash, no border; the "Visit site" button, 11px, on the right, both centred on the same line) and an inset info panel (`--bg`, 6px inset) at the bottom with the description (11px, full panel width, max 3 lines). Sizes are a step down to suit the 4-column grid. The logo centres between the two. "Visit site" only appears for Federato, Work-Bench, Ledgebrook, Goose, De-Ice and OpenZeppelin. Filter order: All, Clients, Designs. Client cards use the default cursor: only "Visit site" is a link.
- **Photography** (rebuilt Dec 3, 2026, after nicotherin.com; 66 digital photos, Fujifilm X-T2, Nov 2025, then a second batch and the first video the same day). No categories, only a **Digital / Analog** filter, shown once both formats have photos. **No places** (Joel: the EXIF is enough).
  - Adding photos: camera files go in `originals/photography/<digital|analog>/` (gitignored, ~16 MB each); `scripts/photos.mjs` (also run by `predev` / `prebuild`, a no-op without originals) writes a 2400px JPEG per file into `src/assets/photography/<format>/` and its EXIF (camera, lens, focal, aperture, shutter, ISO, date; never GPS) into `src/data/photo-meta.json`. Removing an original removes its copy. Film stock or fixes go in `details` in `src/data/photos.ts`. Manual lenses report placeholder EXIF ("50.0 mm", f/1): only the focal length is kept.
  - **Random order** (Joel): sorted by a hash of each id, so it is stable between builds and a new photo just slots in. Photos that shouldn't open the field go in `later` in `src/data/photos.ts` (the two market stalls, DSCF9078/9069): they are put back at 40% and 65% of the order.
  - Images are WebP through `astro:assets` (240–1600w srcset, posters 240–960w; the grid loads 240/480w, ~15–60 KB). No 2400w: it was 48 MB of every deploy for screens that barely need it (Vercel's free plan stores 10 GB of deployments; the build was ~350 MB, Dec 3, 2026).
  - Field: one frame per cell of a 9-column grid (6 ≤1024px, 4 ≤600px; gap 6px), full cell width at its own ratio (Joel went 12 → 11 → 10 → 9 columns, Dec 3, 2026). `scatter()` in `src/scripts/scatter.ts` places them: up to four "walkers" go down a row and a column sideways at a time, bouncing off the edges; new ones often start as a mirrored pair from one cell, so frames open into Vs, cross into Xs and fold into diamonds; some stretches are two frames thick (~18 frames on a 1440×900 first screen). Deterministic; placements for every breakpoint are CSS vars set at build (works without JS); a filter re-runs it in the browser. Native page scroll. Entry: the site's `card-in` per frame in figure order (fill `backwards` only, so it never holds a transform over the camera's).
  - Zoom: the camera is applied **to each frame** (`translate3d(t + (s−1)p) scale(s)` from its corner, the same as scaling the field from its corner), not to the field: one huge scaled layer was drawn low-res mid-move and re-drawn after (a visible flick). Frames sit on their own layer from the start (`translateZ(0)`; not `will-change`, which keeps them blurry when scaled), so no frame blanks out when the move starts. 800 ms, `cubic-bezier(0.7, 0, 0.2, 1)`; the frame ends at 57.5% of what would fit it (`ZOOM`; 0.86 on phones), portraits 18% more (`PORTRAIT`, Joel: they read small), never over 94% (`MOST`), neighbours at 60% opacity. The sharp file is a second `<img>` laid over the small one and faded in only once decoded (prefetched on hover, and for every frame on screen when zoomed), so the switch never shows. Clicking a neighbour pans to it; ←/→ (and ↑/↓) walk the order; Esc / 0 / click outside / the active frame / a deliberate scroll / swipe down exit; swipe sideways on touch. No focus ring while zoomed (focus isn't moved). Page scroll is locked while zoomed (`scrollbar-gutter: stable`, nothing shifts) and the header fades out. Readout: plain mono 8px muted text, bottom-left (top on phones): camera · date · settings on hover, plus the position (`05/66`) while zoomed; Prev / Next / Esc bottom-right (above the nav on phones).
  - **Videos** (Joel, Dec 3, 2026): drop the camera's `.mp4` / `.mov` in the same originals folder; **`originals/photography/` is the source of truth**: a copy whose original isn't there gets deleted on the next run, so restoring a file in `src/assets` alone doesn't stick (DSCF7097's original is its trimmed 8.3 s encode, Joel's cut no longer exists elsewhere); `scripts/photos.mjs` runs `scripts/encode-video.swift` twice (H.264, no audio): `<name>.mp4` at 1600px / 4.5 Mbps (a 7–16 s 4K clip: 3–9 MB) and `<name>-small.mp4` at 480px / 0.8 Mbps (0.4–1.6 MB), plus `<name>.jpg` (first frame, the poster); the length goes in `photo-meta.json`. On the page: **muted, looping, no controls**, in a 3:2 frame like the photos (2:3 standing; the 16:9 clip is filled and cropped, so rows line up), and **never next to each other**: `spread()` in `src/data/photos.ts` deals them evenly through the shuffled order (none within 2 cells at any breakpoint, checked Dec 3, 2026); playing only while on screen (IntersectionObserver, zoomed too), never with reduced motion; the poster shows until it plays. The field plays the small file; when the camera is on a video, the full one is added as a second `<video>` at the small one's time and fades in once playing (never on hover: too heavy to prefetch). Readout: `Video 0:09`.
- **Bookmarks** (`/bookmarks`, data in `src/data/bookmarks.ts`, newest first: add at the top). Block types: `tweet` (just the link), `image` and `video` (files in `src/assets/bookmarks/`; a video is `<name>.mp4` + `<name>.jpg` poster, encoded with `--audio`, sources in `originals/bookmarks/`), `note` (text, `by` for a quote's author, and a required `id`), `link` (title + URL). Any block takes a `caption` (shown under it) and a `source`; every image/video needs alt text.
  - Layout: masonry like the index but with wide gaps (40px; 4 columns, 3 under 1200px, 2 under 960px, 1 under 600px) and type a step smaller than the rest of the site (12–13px, captions 11px). Notes have no fill and a dashed outline, so they never read as a (solid, white) tweet card. Images open in a viewer like the designs' one (card file first, sharp one up to 2000px fades in; ←/→, Esc; shows Joel's caption only).
  - Tweets (`src/data/tweets.ts`, `TweetCard.astro`): fetched at build time from X's public syndication endpoint (no API key) and drawn in the site's style; avatars and photos go through `astro:assets` (`pbs.twimg.com` allowed in `astro.config.mjs`). X's video CDN answers 403 to browsers coming from another site, so `scripts/tweet-media.mjs` (run by `predev` / `prebuild`) copies tweet videos and GIFs into `src/assets/tweet-media/` (gitignored; restart dev after adding a tweet with video). A video that couldn't be copied links to X; a tweet that can't be fetched becomes a plain link card. Long posts come cut at ~275 characters ("Read more on X"); a bookmark's `text` can hold the whole post.
  - Videos with sound use `VideoPlayer.astro`: poster + play button (`PlayButton.astro`), then the site's own slim controls (play/pause, timeline, volume with a slider on hover), shown only while the pointer is over the video. Neutral, not the accent. One plays at a time; nothing loads until played. Tweet GIFs loop muted while on screen.
  - Likes (PR #26): `/api/likes` keeps the counts in Upstash Redis (Vercel → Storage; `KV_REST_API_URL` / `KV_REST_API_TOKEN`) through its REST API. One like per bookmark per visitor (salted hash of IP + bookmark, 30 days; never the IP). Ids from `bookmarkId()`: tweet id, file name, note `id`, link address, so reordering keeps them. The heart (`Like.astro`) sits in a card's footer (tweets: right of the date; notes: of the author; links: of the domain) or as a glass pill on images and videos (shown once it has likes, else on hover; always on touch). Without the env vars at build time there are no hearts. Counts: Upstash Data Browser, key `bookmarks:likes`.

## Playground list (final, confirmed Nov 30, 2026)

- **Data**: `src/data/playground.ts`, newest first, with the year (listed in About by year; Rio, Frames Archive and Shoot By Me first within theirs). Years come from each Webflow page's creation date (the page id is a MongoDB ObjectId: its first 8 hex digits are a Unix timestamp), checked against its image upload dates. External ones, years from Joel: **Deadwax** (2026, https://deadwax-app.vercel.app/, first in the list) and **Bluehue** (2025). Joel also moved **Frames Archive** to 2025 (Dec 2, 2026).
- **Originally featured** (rebuilt first): Flip Animation, Cursor Coordinates, Frames Archive, Stamp Card, The Carpentry Slide.
- **Archive** (all rebuilt in Astro, Dec 1–2, 2026, no mirror step): Transaction Detail, Perspective Cards, Scramble Animation, Text Reveal, Scanner Text, Webflow Apps, Shoot By Me, Rio (+ its `/rio/gallery` page), Stack Videos.
- **Bluehue**: lives on Netlify, `https://comforting-palmier-7d8f71.netlify.app/`; `/bluehue` redirects there.
- 9 others were discarded (Summer Camp, Nike Jordan, Dalmina, Crystallized Object, MacOS Switcher, Clip-path Buttons, Highlight Marker, Switch, Scroll Reveal).
- **URLs** (Joel, Dec 1, 2026): every project at `/playground/<slug>`, old Webflow paths 301 there (the list itself is `/about#playground`). Slugs in `src/data/playground.ts`, old→new map in `astro.config.mjs`. Old paths: `/works/flip`, `/works/cursor-coordinates`, `/archive/frames`, `/works/stamp-card`, `/works/the-carpentry-slide`, `/works/detail`, `/works/perspective-cards`, `/works/scramble`, `/works/text-reveal`, `/works/scanner-text`, `/works/webflow-apps`, `/works/stack-videos`, `/shoot-by-me`, `/rio`.
- **Project pages** (`src/pages/playground/<slug>.astro`, layout `src/layouts/Project.astro`): the demo fills the screen (`Base` with `bare`: no header, no bottom padding); the floating nav stays (keys 1–5, About shows as current) and Esc goes back to `/about#playground` (a dialog such as the palette closes first). Each demo keeps **its own look** (colours, fonts via `@fontsource`), not the site tokens. Demo shortcuts ignore modified keys, inputs and open dialogs; listeners are removed on `astro:before-swap`.
- A demo with its own bottom bar passes `nav={false}` to `Project` (no floating nav; keys 1–5 and Esc still work) and must offer its own way back to `/about#playground`. A demo that uses Esc itself (a panel) listens on `window` in the capture phase and calls `preventDefault()`, so the layout doesn't leave.
- **Webflow Interactions (IX3)** timelines live in `webflow.achunk.*.js` (copies in `originals/webflow/`). Positions/durations are seconds; `tt` 0 = fromTo, 1 = from, 2 = to; ease codes index this list: 0 none, 1–3 power1 in/out/inOut, 4–6 power2, 7–9 power3, 10–12 power4, 13–15 back, 16–18 bounce, 19–21 circ, 22–24 elastic, 25–27 expo, 28–30 sine.
- **Fonts**: the Webflow demos used self-uploaded fonts. **Never copy them into the repo without a confirmed web licence.** SF Pro Display's licence doesn't allow web embedding at all, so never copy those files. Use `-apple-system, BlinkMacSystemFont` (SF Pro on Apple devices) with `@fontsource/inter` as the fallback.
- **Done**:
  - Cursor Coordinates (Dec 1, 2026). Same look as Webflow; guides use `gsap.quickTo` on transforms, stay hidden until the first pointer move; the instructions are buttons too (touch).
  - Frames Archive (Dec 1, 2026). 120 cells (110 stills in `src/assets/playground/frames-archive/`, 10 quotes) as data in `src/data/playground/frames-archive.ts`. Intro rebuilt from the IX3 timeline in GSAP + SplitText (same timings and eases); 5 columns (10 in the small grid), random recommendation, about panel. `nav={false}`: its home icon goes back to `/playground`.
  - Flip Animation (Dec 1, 2026). Inline script ported 1:1 (GSAP Flip in five steps, then a scrubbed ScrollTrigger slider over 10 fixed, stacked slides); the Slater script it also loaded was already a 404 and split-type was unused, both dropped. The site nav stays hidden through the intro and fades in at the end, like the original's nav. Paper grain from `src/assets/playground/noise.png` (shared by other demos).
  - The Carpentry Slide (Dec 1, 2026). The CodeSandbox `app.js` (also pasted inline in Webflow, so it ran twice) ported once: 32 cards on a 300vw wheel turned by scroll (ScrollTrigger scrub), a click flies the photo to the centre (Flip), Esc puts it back. Intro: the original timeline had no `defaults`, so its tweens are 0.5s / power1.out. "Try scrolling" moved just above the site nav and hidden while a photo is open. **Fonts pending**: the original used Migra and Futura Std (commercial, uploaded to Webflow); stand-ins Fraunces (variable, opsz 144, WONK 1) and Jost, set in `--cs-display` / `--cs-text`, until Joel confirms web licences.
  - Stamp Card (Dec 1, 2026). The motion was an IX3 scroll timeline (`originals/webflow/stamp-card-ix3-webflow.achunk.js`): four fixed, stacked sets of cards that tilt (rotationX ±25°) and slide (±100vh) in and out, scrubbed (0.8) over a 500vh track, power4.inOut, same positions. Cards use `autoAlpha`, so hidden ones never catch clicks; reduced motion = cross-fade only. Perforated edge = dashed SVG stroke in the page colour. Credit to Dev Nath kept as the last card.
- **Rebuild rules**: one branch + PR per project. Libraries from npm (`gsap` includes every plugin, SplitText, Flip, MotionPath, for free; `split-type`), never script tags. jQuery code is rewritten in vanilla TS. Assets downloaded from the Webflow CDN into the repo (images through `astro:assets`). Keep credits shown on the original page.

### Inventory of the featured projects (Dec 1, 2026), easiest first

| Project | Original code | Libraries | Assets | Notes |
| ------- | ------------- | --------- | ------ | ----- |
| Cursor Coordinates | ~4.8 KB inline jQuery | GSAP | none | Crosshair guides follow the cursor, x/y readout, keys X/Y add rules, Z undo, R remove, I invert. |
| Frames Archive | ~3.3 KB inline | GSAP, SplitText | 113 webp, ~4 MB | Image-heavy; good fit for `astro:assets`. |
| Flip Animation | ~6.2 KB inline | GSAP Flip, ScrollTrigger, split-type | 12 webp, ~3 MB | |
| The Carpentry Slide | `app.js` hosted on CodeSandbox (`rclx6m.csb.app`, 3.2 KB) + ~3.2 KB inline | GSAP ScrollTrigger, MotionPath, Flip | 19 jpg, ~9 MB | Copy `app.js` before CodeSandbox drops it. A circular wheel of cards. |
| Stamp Card | none: built with Webflow Interactions (IX3, GSAP-based) | GSAP, ScrollTrigger | 11 webp, ~1.7 MB | The timelines live in Webflow's `webflow.achunk.*.js` (scroll-scrubbed, targets `[data-card]` in `.wrapper-stamps-sections`); translate them to GSAP. Credit: design by Dev Nath, recreated as practice with his permission. |

All of them also carry Webflow boilerplate to drop: jQuery, WebFont (Google Fonts), GA, the clock and copy-sound scripts, `copyclip.js.txt`.

### Inventory of the archive projects (Dec 1, 2026), easiest first

Rebuilt directly (no mirror step), one PR each. Pages saved in `originals/webflow/`.

| Project | Old path | Original code | Libraries | Assets |
| ------- | -------- | ------------- | --------- | ------ |
| Scanner Text | `/works/scanner-text` | 0.9 KB vanilla | none | none (CSS gradients) |
| Text Reveal | `/works/text-reveal` | 1.5 KB | GSAP + SplitType (both as `.txt`) | 2 |
| Transaction Detail | `/works/detail` | 1.7 KB | GSAP TextPlugin, ScrambleText (`.txt`) | 5 |
| Scramble Animation | `/works/scramble` | 2.4 KB | GSAP, SplitType, ScrambleText (`.txt`) | 2 |
| Perspective Cards | `/works/perspective-cards` | 4.1 KB | GSAP, ScrambleText | 5 |
| Webflow Apps | `/works/webflow-apps` | 1.9 KB + 23 IX2 elements | GSAP Flip, an external `index.js` | 12 |
| Rio | `/rio`, `/rio/gallery` | gallery 28 KB | GSAP ScrollToPlugin | ~75 |
| Shoot By Me | `/shoot-by-me` | 25 IX2 elements | none | 74 |
| Stack Videos | `/works/stack-videos` | 16 IX2 elements | `geo.js` | 15 videos + an mp3 (`.txt`) |

IX2 = Webflow's older interactions: their config is the `Webflow.require('ix2').init({events, actionLists})` data in the page's chunks.

**Done** (all of them, Dec 1–2, 2026):
- Scanner Text: touch added and a minimum text size on phones.
- Text Reveal, Transaction Detail, Scramble Animation, Perspective Cards: GSAP SplitText / TextPlugin / ScrambleText from npm instead of the `.txt` scripts. Perspective Cards clips the scrambled text inside its boxes (`overflow-wrap: anywhere`); its grid label is `.grid-label` (`.label` is a global utility).
- Webflow Apps: IX2 ported to GSAP Flip; the circles sit inside the card; a clicked icon flies to its row and fades. The "I recreated this section…" text was removed (Joel).
- Rio: landing + gallery (`/playground/rio/gallery`), 64 photos as WebP (2000px). The wheel scrolls the two-row strip sideways (ScrollTo, 0.4s power2.out); photos open in a `<dialog>` lightbox (←/→, thumbnails, swipe, Esc).
- Shoot By Me: IX2 ported (intro, hero stack following the mouse and leaving on scroll, Film/Digital switch that swaps every photo and crosses out "film", photos rising into view); the gallery is draggable from 991px with a mouse (pointer events instead of jQuery UI); Vogue Italia opens in a `<dialog>` behind a curtain. Webflow only had some SF Pro weights uploaded, so the title rendered Bold and Light Italic: kept.
- Stack Videos: tribute to Aaron Mendoza (credits kept). Sticky stack where the covered video shrinks (0.8) and blurs (10px) and the last one grows to fill the screen (IX2 keyframes, scrubbed). `geo.js` replaced by `/api/geo` (Vercel's geolocation headers, no third party). The song (Øneheart, "apathy") and its Dynamic Island are left out for now (Joel, commercial music). Credits end with a link back to the playground.

## Open TODOs

- Real content: client descriptions marked `[...]` in `src/data/work.ts` (older-client descriptions are drafts to verify), film stocks once analog photos arrive, About experience and personal lines.
- Download the remaining Webflow assets (the CV is done: `public/joel-bidal-resume.pdf`).
- The Carpentry Slide fonts (Migra, Futura Std) stay as free stand-ins until Joel confirms web licences.
- Sharing: every Vercel deployment (previews and the production `*.vercel.app`) is behind Vercel Authentication; share with a Share link from Vercel, or turn the protection off at launch.

## Reference links

- Design direction doc: https://claude.ai/artifact/EKPhnJs9fksUc535RRyKAg
- Sideproject inventory doc: https://claude.ai/artifact/AuxmpiEX6qEsnum3ErVMTZ
- Design canvas (wireframes + hi-fi screens): https://claude.ai/artifact/K8b5TC3GPuuYjqRyCMW9PS
