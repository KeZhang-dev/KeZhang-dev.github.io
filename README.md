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
              PerformanceData, TechStack, SectionHeader, Barcode, StatusIndicator, ScanlineImage,
              DataRain, DataVisualization, SystemBackground, SystemFooter
data/         profile.ts, principles.ts, system.ts, navigation.ts, techStack.ts  <- all editable content
lib/          cn.ts, motion.ts (shared variants / easing)
```

## Common edits

- **Profile image** — currently `public/images/profile.png` (background removed, so the hover data rain shows
  behind the subject). To change it, replace that file or point `image` in `data/profile.ts` at a new one:
  `image: { src: "/images/profile.png", alt: "Portrait of Ke Zhang" }`. A transparent-background PNG looks best;
  an opaque photo also works. It is rendered monochrome with the scan overlay automatically.
- **System name / version / boot lines** — `data/system.ts`.
- **Bio, metadata, status, metrics** — `data/profile.ts`.
  The four `metrics` are **placeholders** (flagged `PLACEHOLDER_DATA` in the UI); replace them with real figures.
- **Principles** — `data/principles.ts`.
- **NODE_MAP soft skills** — the ten interactive nodes and their descriptions are in `data/softSkills.ts`
  (edit the text freely; keep ten). The graph layout is generated in `lib/network.ts` and rendered on one
  canvas in `components/DataVisualization.tsx`; the readout panel is `components/NodeInfoPanel.tsx`.
- **Tech stack (005)** — `data/techStack.ts` holds the categories and technology names (no levels or years by
  design). To add a real icon, put an SVG/PNG in `public/icons/tech/` and set `icon: "/icons/tech/react.svg"`
  on that technology; the 24px icon slot is fixed, so nothing shifts. Category placement on the desktop grid
  is in the `LAYOUT` map at the top of `components/TechStack.tsx`.
- **Open source (006)** — sits between the tech stack and the projects. Stat values are hardcoded in `data/openSource.ts` (no
  API). The heatmap (`components/ContributionMap.tsx`) is a sample pattern, not real contribution data.
- **Selected projects (007)** — `data/projects.ts`. Per project: `poster: { src, alt }` (drop the image in
  `public/images/projects/`; the 16:5 frame stays fixed and the image is cropped with `object-cover`),
  `github` and `demo` URLs (until set, the buttons show as disabled), and `tech`. Wingman's `tech` is `null`
  until its stack is confirmed. The reserved slot (04) becomes a real card by removing `reserved` and filling it in.
- **Contact (008)** — `data/contact.ts` (email, GitHub, LinkedIn, location, and the decoy strings for the
  LOCATION hover glitch, which is cosmetic only: no geolocation or network calls).
- **CV button (Biography)** — put the PDF under `public/` (e.g. `public/cv/Ke_Zhang_CV.pdf`) and set
  `cv: { href: "/cv/Ke_Zhang_CV.pdf" }` in `data/profile.ts`. Until then the button shows as disabled.
- **Top nav / location** — `data/navigation.ts`. 001–008 are live; 009 is a reserved slot (dimmed,
  non-interactive) until you give them a `target` element id. The clock uses the `Pacific/Auckland` time zone.
- **Colours** — tokens in the `@theme` block of `app/globals.css` (accent is `#49B17F`).

## Behaviour notes

- The profile is always in the server-rendered HTML; the boot screen is an overlay. With JS disabled the
  overlay is hidden via `<noscript>`.
- Any key / click skips the boot sequence. `prefers-reduced-motion` shortens it and removes the scan sweep,
  blinking, the data rain and the node-map animation.
- The portrait frame has a continuous scan treatment (scanlines, sweep, green interference, rare flicker);
  the falling-glyph data rain is canvas-based and only runs while the pointer is over the frame.
- The node-map is a slowly deforming graph. The cursor gently turns it; hovering one of the ten skill nodes
  highlights it, clicking opens a panel (click it again, click elsewhere, or press Esc to close). The ten
  nodes are also reachable by keyboard through visually hidden buttons. It pauses when off-screen or when the
  tab is hidden, and freezes its morph under `prefers-reduced-motion`.

## Deploy

Push to GitHub and import the repo in Vercel — no configuration or environment variables needed.
