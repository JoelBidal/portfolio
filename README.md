# joelbidal.com.ar

Personal portfolio of Joel Bidal, designer and developer. Built with [Astro](https://astro.build), deployed as a static site.

## Commands

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm install`     | Install dependencies                      |
| `npm run dev`     | Local dev server at `localhost:4321`      |
| `npm run build`   | Build the static site into `dist/`        |
| `npm run preview` | Serve the built site locally              |
| `npm run check`   | Type-check `.astro` and `.ts` files       |

## Structure

```
src/
  components/   Header, Nav, Footer, CommandPalette
  data/         Site info, work, playground and photo lists (edit content here)
  layouts/      Base layout: theme, shortcuts, sound, palette
  pages/        index, playground, photography, about, contact, 404
  scripts/      theme.ts, sound.ts
  styles/       global.css (design tokens: "Terminal calm")
public/         Static files served as-is (favicon, resume PDF, media)
```

## Notes

- All assets live in this repo. No links to the old Webflow CDN.
- The site is deployed on Vercel. The contact form sends through Resend (`src/pages/api/contact.ts`); copy `.env.example` to `.env` to test it locally.
- Sound is off by default. Theme follows the system until the visitor picks one.
