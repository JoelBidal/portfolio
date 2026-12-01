# CLAUDE.md

Context for working on Joel Bidal's portfolio (joelbidal.com.ar). Read this before changing anything.

## Working with Joel

- Joel writes in Spanish (rioplatense). Talk to him in Spanish.
- Everything in the repo is **100% English**: content, URLs, code, comments, commit messages.
- He is a designer + developer + photographer. Design quality and microinteractions matter more than speed.
- No rush: the Webflow migration happens over weeks. Webflow stays live until the new site is ready.

## Goal and positioning

Replace the current Webflow site (Basic plan, to be cancelled entirely, no Webflow subdomain kept) with this fully coded Astro site on **Vercel** (free Hobby plan). Deploys are previews for now; Vercel becomes the production host at launch.

- **Explorations** (Joel's own design work) get the **same prominence as client work**.
- **Playground** (sideprojects) is secondary: practice and experiments.
- Direction: clean layout, lots of subtle microinteractions. North star reference: open-systems.co (simplicity, keyboard shortcuts). Also liked: pedroajo.com, austen.fun (grids), nicotherin.com (photo zoom), pabloescudero.com.

## Sitemap

| Route          | Page        | Notes |
| -------------- | ----------- | ----- |
| `/`            | Index       | Explorations¹ + Clients² in one grid, filter via `?filter=explorations\|clients` (FLIP animation). |
| `/playground`  | Playground  | 5 featured (video cards) + archive list. |
| `/photography` | Photography | Field of photos/videos with camera zoom. `?format=digital\|analog`. |
| `/about`       | About       | Bio, experience, clients (hover preview), capabilities. |
| `/contact`     | Contact     | Working form, email copy, CV download, socials. |

Redirects (in `astro.config.mjs`; must be real 301s on Vercel, not meta-refresh pages): `/lets-talk` → `/contact`, `/works` → `/`, `/explorations` → `/?filter=explorations`. TODO: `/resume` → CV PDF, `/bluehue` → its Netlify URL (unknown yet).

Global UI: floating pill nav at the bottom (keys **1–5**), **⌘K / Ctrl+K** command palette, local time in the header, theme toggle, sound toggle.

## Design system: "Terminal calm"

Fonts: **Geist Sans** + **Geist Mono** (`@fontsource`, self-hosted). Tokens live in `src/styles/global.css`; always use the CSS variables, never hardcode colors.

| Token     | Light     | Dark      |
| --------- | --------- | --------- |
| `--bg`      | `#F3F3F1` | `#0F0F0F` |
| `--surface` | `#FFFFFF` | `#1A1A1A` |
| `--ink`     | `#111111` | `#EDEDEA` |
| `--muted`   | `#6B6B6B` | `#9A9A96` |
| `--line`    | `#E2E2DE` | `#2A2A2A` |
| `--accent`  | `#2B50E8` | `#7C95FF` |

- Easing `--ease-out: cubic-bezier(0.2, 0.7, 0.1, 1)`; radius 12/8px; gutter 32px (16px ≤720px).
- Labels: mono, 11px, uppercase, muted. Segmented pill controls for filters (`.segmented`, `aria-pressed`).
- **Theme** follows the system until the visitor picks one (`localStorage.theme`); toggle uses a circular view-transition reveal.
- **Sound**: very subtle, synthesized with Web Audio (`src/scripts/sound.ts`), **off by default**. Add `data-sound="tick|soft|shutter|confirm"` to any clickable element.
- **Wordmark**: plain text "Joel Bidal" only. Joel will design his own logo later; don't propose new marks unless asked.
- Respect `prefers-reduced-motion`.

## Key interactions

- **Explorations**: ~40 loose images, no grouping, **no detail pages**. Clicking opens a large viewer (dialog) with ←/→ and Esc. Deep link `/?filter=explorations#slug`.
- **Clients**: just external links to the live sites (browser-frame tile, arrow on hover).
- **Photography**: ~100 photos + short videos (<30 s), no categories, only a **Digital / Analog** filter. Frames are scattered on a 12×6 grid (deterministic seed, sideways 6-col on phones). Click = camera zoom onto the frame (transform on the stage); **Prev/Next pans to the neighbour while staying zoomed**; Esc / 0 / click outside exits; swipe on touch. Filter keeps zoom if the current frame still matches. Joel approved this pattern.

## Playground list (final, confirmed Nov 30, 2026)

- **Featured, rebuild in Astro for launch**: Flip Animation, Cursor Coordinates, Frames Archive, Stamp Card, The Carpentry Slide.
- **Archive, mirror first (same URLs), then rebuild one by one** (Joel wants all in Astro eventually, easiest first): Transaction Detail, Perspective Cards, Scramble Animation, Text Reveal, Scanner Text, Webflow Apps, Shoot By Me, Rio, Stack Videos.
- **Bluehue**: already on Netlify, needs a redirect.
- 9 others were discarded (Summer Camp, Nike Jordan, Dalmina, Crystallized Object, MacOS Switcher, Clip-path Buttons, Highlight Marker, Switch, Scroll Reveal).
- Slugs in `src/data/playground.ts` must be checked against the current Webflow URLs.

## Webflow migration rules

- **Download every asset** from the Webflow CDN (`cdn.prod.website-files.com`) into this repo (`public/` or `src/assets/`). No CDN links in the new site. This includes the CV PDF and scripts Webflow hosted as `.txt` (three.js, TweenMax, hover-effect, ScrambleText, etc.).
- **Libraries are installed as npm packages** (e.g. `gsap`, `three`), not script tags.
- **Only the personal contact form must really send** (`name="contact"`). It posts to `src/pages/api/contact.ts` (Resend), the only on-demand route; every page stays prerendered. Sends from `contact@joelbidal.com.ar` (domain verified in Resend, DNS at Hostmar) to `site.email` (`CONTACT_TO` overrides it, comma-separated). Only `RESEND_API_KEY` is required; see `.env.example`. Known issue (Dec 1, 2026): Hostmar/DonWeb's MX refuses connections from Resend (`421 4.4.1`), so `hello@` doesn't receive yet; Gmail is added to `CONTACT_TO` meanwhile and a ticket with Hostmar may be needed. Forms inside sideprojects are decorative practice; they don't need a backend.
- Current site uses Hotjar + GA; decide with Joel before adding any analytics.

## Code layout

```
src/data/       Content (site info, work, playground, photos). Placeholders until real assets arrive.
src/components/ Header, Nav, Footer, CommandPalette
src/layouts/    Base.astro: theme script, ClientRouter, global shortcuts, palette, sound/theme bindings
src/pages/      One file per route; page scripts bind on `astro:page-load` (client-side navigation)
src/scripts/    theme.ts, sound.ts
```

Node 24 (`.nvmrc`, `engines`; Astro 7 needs >= 22.23.4). Commands: `npm run dev`, `npm run build`, `npm run check` (must stay at 0 errors).

## Open TODOs

- Real content: explorations, client list + screenshots, photos/videos with camera/lens/film/place/year, About experience and personal lines.
- Download the CV PDF and all other Webflow assets.
- Bluehue Netlify URL; confirm archived sideproject slugs.

## Reference links

- Design direction doc: https://claude.ai/artifact/EKPhnJs9fksUc535RRyKAg
- Sideproject inventory doc: https://claude.ai/artifact/AuxmpiEX6qEsnum3ErVMTZ
- Design canvas (wireframes + hi-fi screens): https://claude.ai/artifact/K8b5TC3GPuuYjqRyCMW9PS
