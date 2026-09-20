# KZ System: Ke Zhang's developer portfolio

A single-page developer portfolio built as a "classified developer record": near-black terminal aesthetic, thin
borders, bracketed system labels and a single green accent (`#49B17F`). Next.js 16 (App Router), React 19, TypeScript
and Tailwind CSS 4, with one serverless API route that emails visitor messages to the site owner.

## Overview

**What it is.** A personal portfolio for Ke Zhang, a software developer focused on backend and AI-agent work. It
presents a profile, biography, working principles, tech stack, open-source activity, selected projects and a working
contact form.

**Purpose.** Give recruiters and collaborators a fast, memorable summary, a downloadable CV, direct links (GitHub,
LinkedIn, email) and a way to send a message without leaving the page.

**Design concept.** The page is styled as a system readout. Every section has a `[ LABEL / 00N ]` header and a
numbered nav entry, content sits in bordered cells on a dark grid, and a boot sequence plays before the profile is
revealed. Motion is restrained and always subordinate to the content.

**Interactive features.** Boot screen with scan-line reveal, scan-effect portrait with hover "data rain", an animated
NODE_MAP of ten soft skills, a live contribution heatmap, hover data rain on project cards and buttons, a
click-to-copy email, a location glitch easter egg, scroll-spy navigation and a validated contact form that sends
real email.

## Tech Stack

Everything below is present in `package.json` or the source. There is no database and no separate backend service.

| Area | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) 16.3.5 (App Router, Route Handlers) |
| UI library | React 19.2 |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 4 via `@tailwindcss/postcss`, plus one global stylesheet (`app/globals.css`) |
| Animation | [Motion](https://motion.dev) 13 (`motion/react`), CSS keyframes, hand-written Canvas 2D |
| Icons | `lucide-react` (interface icons), `developer-icons` (technology logos), custom SVGs (AI wireframe icons) |
| Fonts | Geist and Geist Mono through `next/font/google` (self-hosted at build time) |
| Email | [Resend](https://resend.com) HTTP API, called with plain `fetch` (no SDK) |
| Linting | ESLint 9 with `eslint-config-next` (core-web-vitals + TypeScript) |
| Hosting | Docker container on Azure Container Apps, built and deployed by GitHub Actions (see [Deployment & CI/CD](#deployment--cicd)) |

## Technology Responsibilities

| Technology | Responsible for |
| --- | --- |
| **Next.js** | Routing, static prerendering of the page, the `/api/contact` Route Handler, font loading, image handling, metadata |
| **React** | Component architecture, UI rendering, hooks for interactive behaviour |
| **TypeScript** | Type safety across components, data files and the API; validation types are shared by browser and server |
| **Tailwind CSS** | All styling and responsive layout. Design tokens and custom utilities (`t-label`, `frame-corners`, `scanlines`, ...) live in `app/globals.css` |
| **Motion** | The boot-to-profile transition, section reveal stagger, the info-panel enter/exit and reduced-motion handling |
| **Canvas 2D** | The three effects that would be too heavy as DOM: NODE_MAP, the contribution heatmap and the data rain |
| **Route Handler (`app/api/contact`)** | Server-side validation, abuse protection and email sending for the message form |
| **Resend** | Delivering each message to the owner's inbox, with the visitor set as `Reply-To` |
| **`developer-icons` / `lucide-react`** | Technology logos in TECH_STACK and interface icons everywhere else |

## Features

Sections appear on the page in this order. The numbers are fixed labels shared by section headers and the top nav.

| Order | Section | # | What it does |
| --- | --- | --- | --- |
| 1 | DEVELOPER_PROFILE | 001 | Scan-effect portrait (scanlines, sweep, flicker, hover data rain, subtle zoom), the HIGH-VALUE TARGET overlay, name, barcode and metadata rows |
| 1 | BIOGRAPHY | 002 | Headline, two paragraphs, **DOWNLOAD CV** button and the warning callout |
| 1 | PRINCIPLES | 003 | Six working principles in a numbered two-column list |
| 1 | PERFORMANCE_DATA | 004 | Four metrics and the interactive **NODE_MAP** |
| 2 | CONTACT | 008 | Four cells: copy-to-clipboard email, GitHub and LinkedIn links (new tab), location with a hover glitch easter egg |
| 3 | OPEN_SOURCE | 006 | Static contribution stats and the animated **CONTRIBUTION_MAP** heatmap (sample pattern, not live GitHub data) |
| 4 | SELECTED_PROJECTS | 007 | Four project cards (poster, tags, GitHub and live links, hover data rain) |
| 5 | TECH_STACK | 005 | Six categories of technologies with icons; the AI category is highlighted |
| 6 | MESSAGE | 009 | Contact form that emails the owner |

(Order 1 is the top block: DEVELOPER_PROFILE on the left, BIOGRAPHY / PRINCIPLES / PERFORMANCE_DATA stacked on the right.)

Cross-cutting behaviour:

- **Boot sequence.** A boot screen plays on every load and any key or click skips it. The profile is always in the
  server HTML (it is only hidden and `inert` during boot), so content is indexable and works without JavaScript.
- **NODE_MAP.** A deterministic, slowly morphing graph on one canvas. Ten nodes are interactive soft skills: they are
  always animated (steady glow and a staggered sonar ping); hover only adds a faint accent and never changes size;
  click opens a readout panel placed in the corner opposite the node. Keyboard and screen-reader users get hidden
  buttons for the same ten skills.
- **Contribution map.** Cells fade between intensity levels at independent random times, with occasional brief flares.
  It pauses off-screen and in background tabs.
- **Data rain.** One shared canvas effect used on the portrait, project cards, project buttons and tech cards. It runs
  only while the pointer is over its host element.
- **Top navigation.** Sticky numbered nav with scroll-spy (highlight follows the section in view), smooth scrolling,
  and a live New Zealand clock.
- **Contact form.** Client and server validation, honeypot, minimum-fill-time check, rate limiting, same-origin check,
  loading / success / error states and a form reset on success.
- **Responsive.** Layouts are checked from 320px to 1920px wide; grids collapse gracefully and text never overflows.
- **Accessibility.** Semantic landmarks and headings, `aria-live` status messages, keyboard access to canvas
  interactions, and `prefers-reduced-motion` support throughout (see [Behaviour notes](#behaviour-notes)).

## Project Structure

Files use the `@/` import alias, which maps to the repository root (see `tsconfig.json`). There is no `src/` folder.

```text
.
├── app/                         Next.js App Router
│   ├── layout.tsx               Root layout: fonts, metadata, background layers, <noscript> fallback
│   ├── page.tsx                 The single page; decides section ORDER
│   ├── globals.css              Design tokens, custom utilities, keyframes, atmosphere layers
│   ├── icon.svg                 Favicon
│   └── api/contact/route.ts     POST /api/contact (validates, rate-limits, sends email)
│
├── components/
│   ├── layout/                  Page chrome and shell
│   │   ├── SystemShell.tsx      Boot -> profile phase, reveal stagger, reduced-motion config
│   │   ├── BootScreen.tsx       Boot sequence and scan-line exit
│   │   ├── SystemNav.tsx        Sticky numbered nav, location, clock
│   │   ├── SystemFooter.tsx
│   │   ├── SystemBackground.tsx Fixed grid / noise / scanline layers
│   │   └── SectionHeader.tsx    `[ LABEL / 00N ]` header used by every section
│   ├── sections/                One component per page section (thin: data + widgets)
│   │   └── DeveloperProfile, Biography, Principles, PerformanceData, TechStack,
│   │       Contact, OpenSource, SelectedProjects, Message
│   ├── widgets/                 Interactive, stateful pieces used inside sections
│   │   ├── NodeMap.tsx          Canvas knowledge graph (PERFORMANCE_DATA)
│   │   ├── NodeInfoPanel.tsx    Readout panel for a selected node
│   │   ├── ContributionMap.tsx  Canvas heatmap (OPEN_SOURCE)
│   │   ├── ContactCells.tsx     Email / link / location cells (CONTACT)
│   │   └── MessageForm.tsx      Form UI (MESSAGE)
│   ├── ui/                      Small reusable primitives and effects
│   │   └── ScanlineImage, DataRain, Barcode, StatusIndicator, TickRule
│   └── icons/AiIcons.tsx        Custom wireframe SVG icons for the AI category
│
├── data/                        All editable content (no logic)
│   └── profile, contact, projects, techStack, softSkills, principles,
│       openSource, navigation, system
│
├── hooks/                       Reusable client-side behaviour
│   ├── useActiveSection.ts      Scroll-spy for the nav
│   ├── useLocalTime.ts          Ticking clock for a time zone
│   ├── useCopyToClipboard.ts    Clipboard with legacy fallback and "copied" flag
│   ├── useTextGlitch.ts         Hover glitch through decoy strings
│   └── useContactForm.ts        Form state machine (values, errors, status)
│
├── services/
│   └── contactService.ts        Browser client for POST /api/contact
│
├── lib/
│   ├── cn.ts                    Class-name joiner
│   ├── motion.ts                Shared Motion variants and easing
│   ├── network.ts               Deterministic graph generator for NODE_MAP
│   ├── contactValidation.ts     Contact-form rules (shared by browser AND server)
│   └── server/                  Server-only code (never import from client components)
│       ├── contactEmail.ts      Compose and send the email through Resend
│       ├── rateLimit.ts         In-memory sliding-window limiter
│       └── requestGuards.ts     Client IP and same-origin helpers
│
├── public/
│   ├── cv/Ke_Zhang_CV.pdf       Downloaded by the DOWNLOAD CV button
│   └── images/                  profile.png and projects/*.svg posters
│
├── .env.example                 Environment variable template
├── next.config.ts               Next.js config (dev indicator disabled)
├── eslint.config.mjs · postcss.config.mjs · tsconfig.json · package.json
└── AGENTS.md · CLAUDE.md        Notes for AI coding agents (Next.js 16 differs from older versions)
```

**Responsibilities at a glance**

- `data/` holds content only. To change wording, links, projects or numbers, edit these files.
- `components/sections/` compose data and widgets into a page section. They contain layout, not behaviour.
- `components/widgets/` contain the interactive behaviour, delegating logic to `hooks/`, `services/` and `lib/`.
- `lib/server/` and `app/api/` are the only code that reads secrets. Nothing under `components/`, `hooks/` or
  `services/` may import from `lib/server/`.

## Getting Started

Requires Node.js 20.9 or newer (a Next.js 16 requirement) and npm.

```bash
npm install
cp .env.example .env.local   # then fill in RESEND_API_KEY (see below)
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

There is no automated test suite. Quality gates are TypeScript (`npx tsc --noEmit`), ESLint and `npm run build`; see
[Verifying changes](#verifying-changes).

## Environment Variables

All are server-only (read in `lib/server/contactEmail.ts`). Never prefix them with `NEXT_PUBLIC_`. `.env.local` is
git-ignored; `.env.example` is the committed template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Resend API key. Without it the form shows MESSAGE FAILED and the server logs `[contact] ... RESEND_API_KEY is not configured`. |
| `CONTACT_TO_EMAIL` | No | Recipient. Defaults to the address in `data/contact.ts`. |
| `CONTACT_FROM_EMAIL` | No | Sender address, on a domain verified in Resend. Default is Resend's shared `onboarding@resend.dev`, which can only deliver to the email the Resend account was created with. |
| `RESEND_API_URL` | No | Overrides the API endpoint. Intended for pointing tests at a local mock. |

Minimal `.env.local` (placeholder shown; use your own key and never commit this file):

```bash
RESEND_API_KEY=your_resend_api_key_here
```

Restart the dev server after changing `.env.local`; Next.js only reads it at startup.

**Secrets policy.** `.env*` is git-ignored (only `.env.example` is committed, with placeholders). The key is read only
from `process.env.RESEND_API_KEY` in `lib/server/contactEmail.ts`, is never sent to the browser, and is scrubbed
from anything logged. Never write a real key into the README, source files or `.env.example`.

## Contact Form Email Flow

```text
MessageForm (UI)
  -> useContactForm        trims + validates (lib/contactValidation), tracks status
  -> contactService        POST /api/contact  { name, email, company, message, website, elapsedMs }
  -> app/api/contact       origin -> content-type -> rate limit -> size -> bot traps -> validate again
  -> lib/server/contactEmail   compose plain-text email, POST to Resend
  -> owner's inbox         Reply-To = visitor
```

- **Validation** (`lib/contactValidation.ts`): name, email and message required; company optional; values trimmed;
  limits of 100 / 254 / 150 / 3000 characters; one syntactically valid email; control characters rejected. The same
  module runs in the browser and on the server, and the server never trusts the client.
- **Anti-spam:** a hidden `website` honeypot input and a minimum fill time (`elapsedMs`) make bots receive a fake
  success without any email being sent; a per-IP limit of 5 requests per 10 minutes and an overall limit of 60 per hour;
  a same-origin check; a 16 KB body cap; JSON-only requests. The limiter is in memory, so on serverless hosting each
  warm instance has its own counters. It stops floods and casual scripts but is not a hard global quota; use a shared
  store such as Upstash Redis if you need one.
- **Email:** plain text only (visitor input is never rendered as HTML), subject
  `[Portfolio] New message from <Name>` with control characters stripped, and an Auckland plus UTC timestamp.
- **Errors:** provider and configuration errors are logged on the server with a `[contact]` prefix; the visitor only
  ever sees a generic MESSAGE FAILED.

## Editing Content

| To change | Edit |
| --- | --- |
| Name, role, metadata, biography, warning text, metrics, CV path | `data/profile.ts` |
| Portrait | Replace `public/images/profile.png` (a transparent-background PNG works best) or change `image` in `data/profile.ts` |
| CV | Replace `public/cv/Ke_Zhang_CV.pdf`; set `cv.href` to `null` to show the button disabled |
| Email, GitHub, LinkedIn, location, glitch decoys | `data/contact.ts` |
| Projects (text, tags, posters, links) | `data/projects.ts`. Posters are 16:5 (1600 x 500 px recommended) in `public/images/projects/`; a missing `github`/`demo` renders a disabled button; `tech: null` shows a placeholder tag |
| Tech stack | `data/techStack.ts`. Logos come from `developer-icons` (`"mono"` / `"invert"` styles for logos that are too dark); AI icons are in `components/icons/AiIcons.tsx`; items without an icon keep a dashed placeholder |
| Soft skills (NODE_MAP) | `data/softSkills.ts` (keep exactly ten) |
| Principles | `data/principles.ts` |
| Open-source stats | `data/openSource.ts` (hard-coded; the heatmap is a sample pattern, see `components/widgets/ContributionMap.tsx`) |
| Nav labels / location clock | `data/navigation.ts` |
| System name, version, boot lines | `data/system.ts` |
| Section order | `app/page.tsx` (numbers stay the same) |
| Colours, fonts, animations | `@theme` block and utilities in `app/globals.css` |

## Behaviour Notes

- **Reduced motion.** With `prefers-reduced-motion`, the boot is shortened, blinking and scan animations stop, the data
  rain and location glitch are disabled, and NODE_MAP freezes its morph. The contribution heatmap keeps a
  half-speed gentle fade (it is opacity fading, not movement).
- **Performance.** All canvases cap device-pixel ratio at 2, throttle their frame rate, and pause when off-screen or
  when the tab is hidden. No canvas creates per-element DOM nodes.
- **No JavaScript.** A `<noscript>` rule in `app/layout.tsx` hides the boot overlay and reveals the profile.
- **Next.js 16.** This version differs from older releases. Read the relevant guide in `node_modules/next/dist/docs/`
  before changing framework-level code (see `AGENTS.md`). The `LayoutProps` global type used by `app/layout.tsx`
  is generated by Next.js; run `npx next typegen` if it is missing.
- **Dev indicator.** The Next.js dev "N" badge is disabled in `next.config.ts` (`devIndicators: false`).

## Verifying Changes

```bash
npx tsc --noEmit    # types
npm run lint        # ESLint
npm run build       # production build
```

For UI or form changes, also check manually: the page at several widths (320, 768, 1440), the boot skip, nav scroll-spy,
the contact form (empty submit, invalid email, success, failure) and, with `RESEND_API_KEY` set, that the email arrives.

## Deployment & CI/CD

The app runs as a Docker container. `Dockerfile` is a three-stage build (`deps` → `builder` → `runner`) on
`node:24-alpine`: dependencies are installed once and reused, `npm run build` runs in the `builder` stage, and the
`runner` stage copies only `public/`, `.next/`, `node_modules/` and `package.json` before running `npm start` on
port 3000. `.dockerignore` keeps `node_modules`, `.next`, `.git`, `.github` and any `.env*` file out of the build
context.

Two independent GitHub Actions workflows run on every push to `main`:

- **CI** (`.github/workflows/ci.yml`) — also runs on pull requests into `main`. Installs with `npm ci`, then runs
  `npm run lint` and `npm run build` as a correctness check.
- **CD** (`.github/workflows/cd.yml`) — push to `main` only. Authenticates to Azure with `azure/login` over GitHub
  OIDC (federated credentials via `AZURE_CLIENT_ID` / `AZURE_TENANT_ID` / `AZURE_SUBSCRIPTION_ID` repository
  secrets, so no long-lived Azure password is stored), builds the Docker image, tags it with the commit SHA
  (`github.sha`), pushes it to Azure Container Registry, then runs `az containerapp update` to point the Azure
  Container App at the new image, which creates a new revision.

```text
git push main
  -> CI     npm ci -> lint -> next build                        (validates the commit)
  -> CD     az login (OIDC) -> docker build -> tag with commit SHA
            -> push to Azure Container Registry
            -> az containerapp update -> new Container App revision
```

CI and CD are separate workflows triggered by the same push event, not a `needs:` chain — CD does not wait on CI's
result. In practice a broken production build still blocks deployment, because CD's own `docker build` step runs
`next build` inside the image via the Dockerfile; a lint-only failure, however, would not stop CD.

The Container App is configured with a minimum of 1 replica, so it never scales to zero — this avoids a cold start
on the first request after a period of no traffic.

There is no automated test suite (see [Getting Started](#getting-started)), so neither pipeline runs tests.

For the app itself, add `RESEND_API_KEY` (and optionally `CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL`) to wherever the
Container App's environment variables are configured; see [Environment Variables](#environment-variables). To send
from your own address, verify a domain in Resend and set `CONTACT_FROM_EMAIL`.
