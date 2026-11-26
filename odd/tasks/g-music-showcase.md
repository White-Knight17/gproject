# g-music-showcase — public showcase for G-Music

Umbrella repo: `g-project` (Angular 22 + Tailwind 4 + Vitest, bun).
Product presented: **G-Music**, the native Linux music player at
`/home/bigboss/Documentos/forgejo/musicbeebeat` (read-only reference; see `AGENTS.md`).
Design direction chosen by the owner: **nocturnal neon + glass** (`AGENTS.md` §2).

## Specs

**S1 — A dignified presentation of the player, with its real capabilities and its future.**
Owner's words: "darle una presentacion digna", "mostrar las capacidades del mismo y las cosas a
futuras que se va a incorporar", "una pagina moderna que permita ver bien lo que hace".
Every capability shown must be backed by the product repo (CHANGELOG/metainfo); nothing invented.

**S2 — Dark default, light available.**
Owner's words: "Que tenga la pagina dark(default)/light." Dark is the default state; the light
theme is a first-class second theme, not an afterthought. The chosen theme persists and the page
must not flash the wrong theme on load. Both themes meet contrast requirements.

**S3 — Modern and striking, explicitly not minimalist.**
Owner's words: "Quiero una pagina moderna y vistoza, que no sea minimalista ya que esta muy quemado
eso." The identity source is the project's own logo (`img/LOGO.png`: an illuminated gold `G`
interlaced with a celadon treble clef and an oxblood rose) and the engraved `G Desktop` plate
(`img/G.jpg`: black line engraving, roses, olive and oak, aged paper). Two families exist in
`design/g-music-showcase/`: "nocturnal neon + glass" (01-03) and the logo-derived ornamental
family (04 engraved plate, 05 nouveau playbill). The owner decides which family ships.

**S4 — Real media, honest placeholders until then.**
Owner's words: "Voy a tratar de grabar un par de videos y poder hacer una muestra, o fotos del
mismo." A screenshot/video section exists from the start; while assets are missing it shows a
clearly labelled pending state, never a fabricated screenshot and never a fake feature.

**S5 — Contact buttons so visitors can reach and hire the owner.**
Owner's words: "quiero tambien que tenga botones de contacto del mismo para que me puedan contactar
y trabajar con ellos." Channels are supplied by the owner; an invented email, handle or endpoint is
a defect, not a placeholder.

**S6 — Angular with Tailwind, logic separated from markup, clean architecture.**
Owner's words: "Vamos usar tailwind para acelerar", "Quiero que tambien lo componentes este
dividido la logica por un lado y html por el otro", "Arquitectura limpia."
Logic in `.ts`, markup in `.html`, no inline `template:`/`styles:`. Layering per `AGENTS.md` §4:
`presentation → application → domain`, adapters in `infrastructure`.

**S7 — G-project is the umbrella for more programs.**
Owner's words: "MIentras tanto `G-project` Va abarcar mas programas." The content model is a list
of applications, with G-Music as the first entry; adding a second app must not require a rewrite.

**S8 — Motion is part of the design, from morph to fade.**
Owner's words: "Tienes skill de diseños en que puedes usar que abarca morph hasta fade in."
Reveals, staggered entrances, hover magnetism, and a morph of the player mockup. Every animation
honours `prefers-reduced-motion` and is never the only signal of a state change.

**S9 — Linux-exclusive identity, aimed at entering the tech industry.**
Owner's words: "se trata de mis app exclusivos para linux", "quiero entrar al mundo del tech".
Linux is positioned as a deliberate choice, and the site reads as shipped software from a
solo developer, not a template.

**S10 — Bilingual copy, English and Spanish.**
Owner's answer: "Bilingüe EN/ES". Every user-facing string has an English and a Spanish version,
switchable in place, with the choice persisted; the document language follows the selection.
Artboards 04, 05 and 06 implement the switch; artboards 01-03 remain English-only and are kept as
alternatives only.

**S11 — The brand is `G·Production`, never `G Desktop`.**
Owner's words: "no pongas g desktop. si no project. porque desktop es un proyecto temprano y va ser
algo para el futuro". `G Desktop` may exist later as its own app; it must not appear as the site
brand, wordmark, nav label or footer. The wordmark is `G·Production`, `G-Music` is its first app, and
future programs are listed as coming to the same suite.

**S12 — Final direction: hybrid, anchored in artboard 05.**
Owner's words: "COmbina con los 2, 4 y 5, pero basandote mucho mas el diseño de lost items el 5".
Artboard `06-hybrid-project.html` is the shipping direction: the art-nouveau playbill structure of
05 (arches, stained-glass emblem drawn on load, playbill numbering, acts), the engraved-plate craft
of 04 (aged paper grain, double gold rules, serif oldstyle, oxblood + celadon + gold), and the
technical rigour of 02 (spec sheet and numbered capability ladder with sources). Artboards 01-05
remain alternatives and are never overwritten.

## Tasks

| ID | Task | Route | Commit |
| --- | --- | --- | --- |
| T1 | Design artboards in `design/g-music-showcase/` (3 structural directions, one direction family) | parent + `gentle-design` | — |
| T2 | Theme system: tokens as CSS vars, dark default, persisted toggle, no flash | parent | — |
| T3 | Content model in `domain`/`application` (apps, capabilities, roadmap, media, channels) | parent | — |
| T4 | App shell, navigation, hero with the player illustration | parent | — |
| T5 | Capabilities section driven by the content model | parent | — |
| T6 | Media gallery with honest pending states | parent | — |
| T7 | Roadmap section (shipping / in progress / next) | parent | — |
| T8 | Contact section with owner-supplied channels | parent | — |
| T9 | Accessibility, responsive, reduced-motion and both-theme pass | parent | — |
| T10 | Suite index so a second app can be listed without a rewrite | parent | — |
| T11 | Artboard 06: hybrid direction (05 structure + 04 craft + 02 rigour), brand `G·Production` | worker | — |

## Log

**L1** — Original request (verbatim): "Vamos a crear el agent.md para que tenga una idea siempre y
lo dejemos anotado. Practicamente se trata de mis app exclusivos para linux. y que quiero entrar al
mundo del tech. Empezando con un proyecto que estuve haciendo que es un reproductor de musica que
esta bastante bien y darle una presentacion digna. tambien mostrar las capacidades del mismo y las
cosas a futuras que se va a incorporar. Esto esta en otra carpeta que esta en la misma carpeta de
forgejo, 'G-Music'. Me gustaria una pagina moderna que permita ver bien lo que hace. Voy a tratar de
grabar un par de videos y poder hacer una muestra, o fotos del mismo. MIentras tanto 'G-project' Va
abarcar mas programas. Vamos usar tailwind para acelerar. Quiero que tambien lo componentes este
dividido la logica por un lado y html por el otro. Arquitectura limpia. Tienes skill de diseños en
que puedes usar que abarca morph hasta fade in. quiero tambien que tenga botones de contacto del
mismo para que me puedan contactar y trabajar con ellos. Que tenga la pagina dark(default)/light.
Quiero una pagina moderna y vistoza, que no sea minimalista ya que esta muy quemado eso. Si
necesitas diseños, me lo puedes pedir."

**L2** — Owner decisions: (a) read the product repo read-only — path `../G-Music` did not exist, the
actual folder is `musicbeebeat`, and the product name inside it is `G-Music`; (b) visual direction
"Nocturno neón + glass"; (c) `bun` is the package manager of record, `angular.json`
`cli.packageManager` aligned to `bun`.

**L3** — Evidence gathered from the product repo (read-only): product name `G-Music`, Tauri 2 +
Rust (rodio/symphonia/lofty) + Angular 22, version 3.0.0, Flatpak `org.duckdns.whitegitea.GMusic`
(GNOME 51), `.rpm` and `.AppImage`; brand tokens from `design/system.md` (Night `#101215`, accent
`#46c07a`, star `#f2c14e`, Inter/system-ui, radius 3-5px, 18 themes, Night default); roadmap
buckets in `docs/ROADMAP.md`; in-progress work in `odd/tasks/`. **No screenshots or videos exist in
the repo yet**, and the project homepage/bugtracker URLs are LAN-only (`192.168.1.100`), so public
download links and contact channels must come from the owner.

**L4** — Design: `design/g-music-showcase/` holds three structural directions inside the chosen
family; the owner picks one, the others remain alternatives.
**L5** — Artboards written: `design/g-music-showcase/01-platter-stage.html` (product-first, illustrated
console in the hero), `02-signal-ladder.html` (information-first, spec sheet + numbered capability
ladder), `03-cinema-stage.html` (atmosphere-first, full-bleed neon stage with a floating device
frame), plus `design.json`. All three: dark default with a working light theme, honest media
pending states, contact channels named but not invented, motion honouring
`prefers-reduced-motion`, no external URLs or fonts. Content is limited to capabilities verified in
the product repo (L3). Awaiting the owner's pick before T2 onward.

**L6** — Owner feedback (verbatim): "No tenes otros diseños que no sean tan formales. mmm, te deje
una carpeta "img" contiene 2 imagenes para que veas el logo y me digas si se te ocurre una pagina
inspirandote con eso". Response: `img/LOGO.png` is an illuminated gold `G` interlaced with a celadon
treble clef and an oxblood rose; `img/G.jpg` is an engraved `G Desktop` plate on aged paper (roses,
olive, oak, "FOUNDED" banner). Two logo-derived directions were added: `04-engraved-plate.html`
(aged paper, gold rules, serif, coiled grain; capabilities as a book index; correspondence card) and
`05-nouveau-playbill.html` (art nouveau arches, celadon/gold/rose, drawn-in emblem, playbill framing
of capabilities, windows for media, acts for the roadmap). Both implement the EN/ES switch from S10
and keep the honest pending media and unnamed contact channels. The owner has not picked a direction
yet; T1 stays open until then.

**L7** — Owner decision (verbatim): "COmbina con los 2, 4 y 5,pero basandote mucho mas el diseño de
lost items el 5. Eso si, no pongas g desktop. si no project. porque desktop es un proyecto temprano y
va ser algo para el futuro". Requirements: S11 (brand `G·Production`, `G Desktop` reserved for a future
app), S12 (hybrid artboard 06 anchored in 05). New task T11. Language from L6 stands: bilingual EN/ES.

**L8** — Implementation started (S6, S12). Slice 1 (foundation) landed: `src/styles.css` tokens from
artboard 06, pre-paint theme/lang script in `src/index.html`, `src/app/domain/{models,language,resolvers}.ts`,
`src/app/infrastructure/showcase-catalog.ts` (117 bilingual pairs transcribed verbatim),
`src/app/application/{browser,theme.service,language.service}.ts`. Evidence: 70 tests green in Vitest
(jsdom), `tsc --noEmit` clean for app and spec, PostCSS emits all tokens, pre-paint script verified for
empty/corrupt/throwing storage.

**L9** — Toolchain defect found and repaired: `@angular/compiler-cli@22.3.0` requires
`typescript >=6.0 <6.1`, but the working tree had `typescript ~7.0.2` (from an uncommitted edit;
`HEAD` had `~6.0.2`). `ng build`/`ng test` failed in `readConfiguration` before compiling anything.
Owner authorised the pin: `package.json` back to `~6.0.2`, `bun install` → typescript 6.0.3.

**L10** — Slice 2 (presentation) landed: `SiteHeader`, `Hero` + `HeroEmblem` (inline art-nouveau SVG with
stroke draw-in), `Specimen`, `CapabilityLadder` (ten rungs, each citing its source), `MediaWindows`
(three arch windows, all pending/in-capture), `RoadmapActs` (three curtains by state), `AppSuite`
(house ledger, T10), `ContactCard` (three channels to `#contact` + owner-supplies note), `SiteFooter`,
plus a reusable `[appReveal]` directive and the page composition in `app.ts`/`app.html`/`app.css`.
Every string resolves through `LanguageService`; presentation imports no catalog or resolver.
Section id is `#contact` (catalog hrefs and the artboard both use it), not `#commission`.

**L11** — Verification: `bunx ng test --watch=false` → 15 files / 101 tests passed, exit 0 (the parent
replaced the two scaffold assertions in `src/app/app.spec.ts` that still expected "Hello, g-project");
`bunx ng build` → exit 0, main 272.49 kB raw / 71.24 kB transfer, styles 10.71 kB / 2.79 kB;
`tsc --noEmit` clean for app and spec. Contrast measured on token pairs: dark text 14.83:1, dim 10.20:1,
muted 7.53:1; light text 12.33:1, dim 6.03:1, muted 4.90:1 — all AA for body text.
Not verified: a real browser render (no headless browser installed), so layout at 360/768/1440,
arch radii, grain blending and motion timing are verified by construction only.

**L12** — Records: branch `feat/g-music-showcase` off `main` (`0205c8d`), three work-unit commits —
`f810f1f` foundation (tokens, pre-paint script, catalog, content model, services, TS pin, bun),
`de99a59` presentation (page composition from artboard 06), `a87a159` docs (AGENTS.md, this document,
six artboards, logo assets). Slice boundary: 8232 authored changed lines, well past the ~400-line
review slice, so the three commits are the review units and each stands alone.
Delivery (push / PR / merge) is the owner's decision and has not been taken.
