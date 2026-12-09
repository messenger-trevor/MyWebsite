# Trevor Messenger: portfolio

Personal portfolio built with [Astro](https://astro.build): a retro "save card"
site that lives inside one desktop-style window.

## Commands

| Command           | What it does                                |
| ----------------- | ------------------------------------------- |
| `npm install`     | install dependencies                        |
| `npm run dev`     | local dev server at `http://localhost:4321` |
| `npm run build`   | production build to `dist/`                 |
| `npm run preview` | serve the production build locally          |

## Where things live

- `src/data/site.ts`: name, links, status, About copy, toolkit, form endpoint.
- `src/content/projects/*.md`: one file per project. Adding a file adds a Work
  card, fills an empty slot and updates the memory card automatically.
- `src/layouts/Window.astro`: the window chrome (title bar, header, nav, status bar).
- `src/components/`: buttons, glyphs, the pixel `Frog`, dialogs, illustrations.
- `src/scripts/`: window controls, page/dialog motion, frog eye, contact flow.
- `src/styles/global.css`: design tokens (colours, type, motion timings).
- `public/fonts/`: self-hosted Inter, Inter Tight and JetBrains Mono (SIL OFL).

## Rules

- Every page must work with JavaScript off; motion is layered on top.
- The recreated tool screens (`ToolScreens.astro`) use sample data only. Never
  add real company, client, person, repository, domain or ticket names.

## Phase 2 TODOs

- Contact form backend: set `formEndpoint` in `src/data/site.ts`. Until then the
  form shows the sent state without sending anything (a console warning says so).
- Hosting move off AWS, production domain, `site` in `astro.config.mjs`, sitemap.
- Open Graph share image.
