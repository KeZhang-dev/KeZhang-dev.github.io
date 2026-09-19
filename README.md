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
components/   BootScreen, SystemShell, DeveloperProfile, Biography, Principles,
              PerformanceData, SectionHeader, Barcode, StatusIndicator,
              ScanlineImage, DataVisualization, SystemBar, SystemBackground
data/         profile.ts, principles.ts, system.ts  <- all editable content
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
- **Colours** — tokens in the `@theme` block of `app/globals.css` (accent is `#49B17F`).

## Behaviour notes

- The profile is always in the server-rendered HTML; the boot screen is an overlay. With JS disabled the
  overlay is hidden via `<noscript>`.
- Any key / click skips the boot sequence. `prefers-reduced-motion` shortens it and removes the scan sweep,
  blinking and the globe animation.
- The globe visualization pauses when off-screen or when the tab is hidden.

## Deploy

Push to GitHub and import the repo in Vercel — no configuration or environment variables needed.
