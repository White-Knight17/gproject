# AGENTS.md — G·Production

Read this file before any work in this repository. It is the durable context that
outlives a single session; feature specs live in `odd/tasks/<feature>.md`.

## 1. Context and intent

- **Owner:** a solo developer. This is portfolio work: the public face of a suite of
  applications, built to enter the tech industry.
- **Platform:** apps are **Linux-exclusive** by design. No Windows/macOS targets, no
  cross-platform compromises. Copy and visuals should own that: Linux is a feature,
  not an apology.
- **Audience:** developers, potential employers, and potential clients who may want to
  hire the owner. The site has to look like real shipped software, not a template.
- **Repository role:** `g-project` is **the umbrella web presence** for the suite. It
  presents every app under one roof; more programs will be added over time.
- **Flagship app:** **G-Music**, a music player, is the first and currently best app.
  It makes the first impression and sets the quality bar for everything else.

### Sibling repositories

G-Music (the product name is `G-Music`; the source folder is named `musicbeebeat`) lives
outside this repository:

```
/home/bigboss/Documentos/forgejo/musicbeebeat
```

That is the **reference implementation** for everything this site claims. It is
**read-only from here**: read it to describe the product accurately, never modify it
from this repository. Naming a file outside this repository requires asking the owner
first, with the absolute path.

Key sources inside it, when a claim needs evidence:

| Source | What it establishes |
| --- | --- |
| `flatpak/org.duckdns.whitegitea.GMusic.metainfo.xml` | canonical summary, features, contacts |
| `CHANGELOG.md` | what actually shipped, per version |
| `docs/ROADMAP.md` | what is planned, in the owner's own buckets |
| `odd/tasks/*.md` | work in progress |
| `design/system.md` | brand tokens (palette, type, radius) |

### Verified product facts

G-Music is a **native Linux desktop music player**: Tauri 2 shell, Rust audio core
(rodio/symphonia, lofty, reqwest), Angular 22 web UI. Local-first: it scans the user's
music folders, reads tags, and plays them; Navidrome/OpenSubsonic is an optional
extension. Shipped: library browsing and playback, sortable track table, album covers,
artist rail, ratings that drive search, playlists and smart playlists, play history,
skip counters, tag editor (cover / custom tags / sort), organize-files moves, Send To
(convert a copy or sync a device), shuffle, bookmarks, waveform in the transport bar,
podcasts, equalizer, crossfade, Auto-DJ rule set, two-deck DJ view, exclusive audio
mode via libasound, device selection, 18 themes with Night as default. Distribution:
Flatpak (`org.duckdns.whitegitea.GMusic`, GNOME runtime 51), `.rpm`, `.AppImage`.
Version 3.0.0.

Re-verify in the sibling repo before publishing any of it; this list is a map, not a
substitute for the source. **Never state a capability the changelog and metainfo do not
support.**

## 2. Product requirements (standing)

- **Showcase page(s) for G-Music:** what it does, its capabilities, and what is coming.
- **Media section:** real screenshots and video demos. The owner records them; assets
  land in `public/media/` with stable, descriptive names (`g-music-library.webp`,
  `g-music-demo-01.mp4`). Until assets exist, use clearly marked placeholders — never
  a fake screenshot and never an invented feature to fill space.
- **Contact section:** visible contact buttons so a visitor can reach and hire the
  owner. Channel values are supplied by the owner. **Never invent an email, handle,
  URL, or form endpoint.**
- **Theme:** dark is the default, light is available. Selection persists, and the page
  must not flash the wrong theme on load.
- **Visual direction: modern and striking, deliberately NOT minimalist.** Avoid the
  worn-out flat/minimal look: no empty hero with one centered paragraph, no gray
  cards on gray background, no generic gradient blob. Depth, texture, strong type,
  purposeful motion, considered detail.

### Chosen visual direction: "nocturnal neon + glass"

Decided by the owner. Build inside this direction; do not drift back to default
Tailwind looks.

- **Base:** G-Music's own Night palette, not an unrelated one — `#101215` app
  background, `#15181c` panels, `#191c21` chrome, text `#d7dce2`, dim `#9aa4ae`,
  borders `#262b32` / `#343b44`.
- **Neon accents:** the product's green `#46c07a` / `#5ad68e` is the signature accent;
  electric cyan and a violet are the *secondary* neon used for gradient depth and
  section identity. Warm gold `#f2c14e` (the product's star color) is reserved for the
  primary call to action and for rating-like highlights.
- **Surfaces:** glass panels (translucent fill + backdrop blur + 1px lit border +
  colored shadow) over a textured dark ground. Never glass on flat gray.
- **Type:** a geometric/technical display face for headlines paired with monospace for
  technical details (formats, versions, flags). Body text stays highly legible.
- **Motion:** masked reveals, staggered entrances, button hover magnetism, and a morph
  of the player mockup between states. Every animation respects
  `prefers-reduced-motion`.
- **Restraint:** glow is a highlight, never the structure. If everything glows, nothing
  does — hierarchy carries the page.
- **Motion:** a real part of the design — reveals, fades, morphs, transitions between
  states and routes. Deliberate and performant; always honor
  `prefers-reduced-motion`.

## 3. Stack

- Angular 22, standalone components, signals, zoneless.
- Tailwind CSS 4 through PostCSS (`.postcssrc.json` → `@tailwindcss/postcss`).
  Utilities first; global CSS only for tokens and base layers.
- Vitest + jsdom for unit tests (`ng test`).
- TypeScript strict mode.
- **Package manager: `bun`.** `bun.lock` is the lockfile of record. Do not run `npm
  install` / `pnpm` here — mixing managers is how `node_modules` and the lockfile
  drift apart. Ask before adding a dependency.

## 4. Architecture rules (clean architecture)

Layers, with a strict inward dependency direction:

```
presentation → application → domain
infrastructure → application (adapters implement domain/application ports)
```

- `domain/` — models, value objects, pure rules. **No Angular imports, no HTTP, no DOM.**
- `application/` — use cases and orchestration; depends on domain only.
- `infrastructure/` — data access, adapters, static content sources.
- `presentation/` — components, routes, view state.

Non-negotiables:

- **Logic and markup never mix.** Logic in `.ts`, markup in `.html`. **No inline
  `template:`, no `styles:` blocks.** `app.ts` + `app.html` is the pattern to follow.
- Components hold view state only. Business rules belong in domain/application and are
  unit-tested there.
- One concern per file. Shallow barrels, if any.
- Prefer typed, explicit data over `any` and over implicit template context.

## 5. Styling and UX rules

- Design tokens (palette, spacing, radii, motion durations) live in **one** place as
  CSS custom properties, consumed by Tailwind and by the `dark` class strategy.
- Both themes must pass contrast; focus-visible states are mandatory on every
  interactive element.
- Semantic landmarks (`header`/`main`/`footer`/`nav`), real heading order, `alt` text on
  every image, labels on every control.
- Responsive from 360px up; media (video/screenshots) never causes layout shift.
- Copy is English. The owner writes in Spanish; repository-facing text and UI copy stay
  English unless the owner asks otherwise for a specific artifact.

## 6. Skills to use

Design and motion work is skill-driven, not improvised. Load the skill before choosing
a visual direction:

| Need | Skill |
| --- | --- |
| Design directions, mockups, artboards, design system | `gentle-design` |
| UX, hierarchy, layout critique, responsive | `gentle-ui-design` |
| Motion tokens, easing, durations, reduced motion | `motion-principles` |
| Route/page transitions, crossfade, FLIP, shared elements | `motion-page-transitions` |
| Hover/pointer effects, tilt, spotlight, magnetic | `motion-pointer-effects` |
| Animated counters, stroke draw, charts, morphs | `motion-data-viz` |
| Angular components, signals, DI, styling | `ng-components`, `ng-signals`, `ng-di`, `ng-ui-styling` |
| Angular animations and smooth scroll | `ng-animations` |
| Test-first work | `test-driven-development` |

### Design workflow

- Visual exploration happens **before** implementation, in `design/<slug>/`, following
  the `gentle-design` skill: one self-contained HTML artboard per direction (`01-…`,
  `02-…`), plus a `design.json` manifest, then `gentle_design` `open` to show the canvas.
- Artboards are system-font, offline, no CDN — they are exploration, not production.
- Only the artboard the owner chooses gets implemented in Angular. The others stay as
  alternatives; never rewrite them.
- Implementation follows `AGENTS.md` §4: presentation components call application use
  cases, which own the content model; templates in `.html`, logic in `.ts`.

## 7. Workflow

1. Read this file, then the relevant `odd/tasks/<feature>.md`.
2. Large or multi-session work gets a feature document with numbered `S#` specs that
   quote the owner's words verbatim, plus tasks and a log. Requirements are never
   paraphrased away.
3. Behavior changes are test-first where a deterministic test applies; run the focused
   test and the suite before claiming a change works.
4. Commit in reviewable slices, Conventional Commits, tests and docs with the behavior.
   Never commit or push unless the owner asks.
5. Report what was verified, what was not, and the next step.

## 8. Never

- Invent product facts, features, benchmarks, testimonials, or contact details.
- Ship a placeholder as if it were real content.
- Modify `../G-Music`, or read/write outside this repository without naming the path
  and asking.
- Bundle fonts, images, or media with unclear licensing.
- Add animation or UI dependencies without asking first.
- Reintroduce minimalist "default template" aesthetics for speed.
