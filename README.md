# KZ System — Ke Zhang's developer profile

A "classified developer record" style portfolio. Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## Structure

```
app/          layout, page, global CSS (design tokens + atmosphere layers)
components/   BootScreen, SystemShell, SystemNav, DeveloperProfile, Biography, Principles,
              PerformanceData, SectionHeader, Barcode, StatusIndicator, ScanlineImage,
              DataRain, DataVisualization, SystemBackground, SystemFooter
data/         profile.ts, principles.ts, system.ts, navigation.ts  <- all editable content
lib/          cn.ts, motion.ts (shared variants / easing)
```

## Common edits

- **Profile image** — put a file in `public/images/` and set `image` in `data/profile.ts`:
  `image: { src: "/images/profile.jpg", alt: "Portrait of Ke Zhang" }`.
  It is rendered monochrome with the scanline/green overlay automatically.
- **System name / version / boot lines** — `data/system.ts`.
- **Bio, metadata, status, metrics** — `data/profile.ts`.
  The four `metrics` are **placeholders** (flagged `PLACEHOLDER_DATA` in the UI); replace them with real figures.
- **Principles** — `data/principles.ts`.
- **Top nav / location** — `data/navigation.ts`. 001–004 are live; 005–009 are reserved slots (dimmed,
  non-interactive) until you give them a `target` element id. The clock uses the `Pacific/Auckland` time zone.
- **Colours** — tokens in the `@theme` block of `app/globals.css` (accent is `#49B17F`).

## Behaviour notes

- The profile is always in the server-rendered HTML; the boot screen is an overlay. With JS disabled the
  overlay is hidden via `<noscript>`.
- Any key / click skips the boot sequence. `prefers-reduced-motion` shortens it and removes the scan sweep,
  blinking, the data rain and the node-map animation.
- The portrait frame has a continuous scan treatment (scanlines, sweep, green interference, rare flicker);
  the falling-glyph data rain is canvas-based and only runs while the pointer is over the frame.
- The node-map visualization continuously deforms and pauses when off-screen or when the tab is hidden.

## Deploy

Push to GitHub and import the repo in Vercel — no configuration or environment variables needed.
