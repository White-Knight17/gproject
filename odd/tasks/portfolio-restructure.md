# portfolio-restructure — from one page to a portfolio

Grows `g-project` from a single G-Music page into the owner's portfolio: a home screen
that introduces the person and the suite, an applications index, and one page per
program. The existing art-nouveau page becomes the G-Music detail page; it is moved, not
rewritten (S9). Design language stays: art-nouveau playbill, `G·Production` brand, dark
default with warm-paper light, EN/ES.

## Specs

**S1 — The home screen is a portfolio, not a product page.**
Owner's words: "el principal que prácticamente muestre mi nombre, apellido, el proyecto,
cómo va y cómo sería un portfolio". Home presents the person (name, surname, role), the
suite and its progress.

**S2 — A section that lists the applications, present and future.**
Owner's words: "una sección en el cual mostraras las aplicaciones y algunas aplicaciones
a futuro. Obviamente, empezando con Gmusic". G-Music is the first entry; upcoming
programs appear as clearly marked future entries, never as shipped ones.

**S3 — Each application entry shows an image and a short blurb, with a "see more" button.**
Owner's words: "quería mostrar la imagen y un tipo diálogo, y que al ingresar que haya un
botón donde decir ver más y usar lo que vos creaste acá como página principal". The button
navigates to that application's own page.

**S4 — One route per application, so new programs are additions.**
Owner's words: "Así lo dividimos por secciones, en el cual sería el que vos hiciste ahora,
Gmusic, y hacer otros apartados más." Adding a program must not touch existing pages.

**S5 — Navigation from the home screen into every application.**
Owner's words: "Una pantalla principal en que después ahí pueda navegar con todas las
aplicaciones que voy sumando".

**S6 — Sections beyond the apps: contributions, cafecito and similar.**
Owner's words: "ahí puedo crear un apartado como contribuciones, cafecito y todo lo
demás". These need the owner's real links; until supplied they are rendered as prepared
sections with no invented addresses.

**S7 — Contact on the home screen and again on each application page.**
Owner's words: "que me puedan contactar en la pantalla principal y después hacerlo aparte
cada uno de los aplicaciones o programas que voy creando".

**S8 — New animation on the home screen: a cursive line that writes itself.**
Owner's words: "crear unas par de animaciones más nuevas. Ojo, las animaciones están
actualmente muy buenas. Agregar para el apartado principal, como tipo, no sé si puedes
conseguir una tipografía que sea tipo, qué sé yo, cursiva y que vaya escribiendo de a
poco, viste, en el inicio y dando como una linda intro". Must honour
`prefers-reduced-motion` and never gate content behind the animation. A cursive face
requires a licensed font; no handwriting or script face exists on the owner's system, so
bundling one is a decision the owner makes (see L2).

**S9 — The existing G-Music page is kept, not rebuilt.**
Owner's words: "a decir verdad, la página que vos has creado está fantástica". The current
composition (hero, emblem, specimen, capability ladder, media windows, roadmap acts,
suite ledger, contact card) moves behind its own route; only a back-link and the shared
shell are added around it.

**S10 — No invented identity.**
The name, surname, role, contributions links and cafecito link are supplied by the owner.
Until then the home screen must not show a fabricated name, handle or funding address.

## Tasks

| ID | Task | Route | Commit |
| --- | --- | --- | --- |
| T1 | Routing shell: `/` home, `/apps/:id` detail, 404 fallback, shared header/footer | parent | — |
| T2 | Home hero: name, surname, role, suite status, new writing animation | worker | — |
| T3 | Applications index: image slot, blurb, status, "see more" per app | worker | — |
| T4 | Home sections: about/status, contributions, cafecito, contact | worker | — |
| T5 | Move the art-nouveau composition to the G-Music route (reuse, back link) | worker | — |
| T6 | Motion pass: writing intro + card hover morph, reduced-motion safe | worker | — |
| T7 | EN/ES for every new string; catalog grows, no hardcoded copy | worker | — |
| T8 | Verification: build, tests, both themes, 360px, keyboard, reduced motion | parent | — |

## Log

**L1** — Owner request (verbatim): "Bueno, vamos a lo que yo quería proponer en realidad,
porque lo que yo quería no es solamente Gmusic. Quería que tuviese un apartado Hero, una
sección en el cual mostraras las aplicaciones y algunas aplicaciones a futuro. Obviamente,
empezando con Gmusic, que prácticamente quería mostrar la imagen y un tipo diálogo, y que
al ingresar que haya un botón donde decir ver más y usar lo que vos creaste acá como
página principal. Así lo dividimos por secciones, en el cual sería el que vos hiciste
ahora, Gmusic, y hacer otros apartados más. Y el principal que prácticamente muestre mi
nombre, apellido, el proyecto, cómo va y cómo sería un portfolio, vamos a decirlo. porque
a decir verdad, la página que vos has creado está fantástica, pero me gustaría más que
haya algo más atrás. ¿Qué quiero decir? Una pantalla principal en que después ahí pueda
navegar con todas las aplicaciones que voy sumando y ahí puedo crear un apartado como
contribuciones, cafecito y todo lo demás, y ahí que me puedan contactar en la pantalla
principal y después hacerlo aparte cada uno de los aplicaciones o programas que voy
creando o voy realizando. Me gustaría que también tuvieses algún apartado o alguna cosita
muy importante, crear unas par de animaciones más nuevas. Ojo, las animaciones están
actualmente muy buenas. Agregar para el apartado principal, como tipo, no sé si puedes
conseguir una tipografía que sea tipo, qué sé yo, cursiva y que vaya escribiendo de a
poco, viste, en el inicio y dando como una linda intro, podríamos decir."

**L2** — Facts gathered before planning: `src/app/app.routes.ts` is empty (single-page
composition today); the installed fonts include only italic cuts of Red Hat Display/Text,
so there is **no cursive or handwriting face on the system**; the current page is one
root component with presentation children that can be lifted behind a route unchanged.

**L3** — Owner decisions on the open questions: (a) the writing intro is an **SVG stroke
drawing** of the name, not a bundled font — no script or handwriting face exists on the
system and bundling one was declined; (b) **cafecito and contributions stay as prepared
sections with a visible owner-supplies note** until real links exist; (c) the portrait is a
**reserved photo frame**, pending the owner's image, never a stock stand-in.

**L4** — Structure landed (`9230a49`): `App` is the shell (grain, ground, skip link,
`SiteHeader`, `router-outlet`, `SiteFooter`); `/` renders `PortfolioHome`, `/apps/:slug`
renders `AppDetail`, `**` redirects home. The art-nouveau composition moved unchanged to
the G-Music route. `hero-signature` is the reserved slot for S8: it takes the display name
and renders per-letter ink reveal today. Verification: `ng build` exit 0 (lazy chunks
`app-detail` 37.96 kB, `portfolio-home` 22.98 kB), `ng test` 18 files / 138 tests green,
`tsc --noEmit` clean for app and spec. Outstanding: the SVG stroke signature (needs the
real name), the owner's photo, and the funding links.

**L5** — Theme change animation. Toggling the theme now paints through the View Transitions API:
`ThemeService.stageReveal()` publishes `--theme-reveal-x/y/radius` on the document element before the
snapshot, and `::view-transition-new(root)` is clipped to a circle that grows from the toggle to the
farthest viewport corner (radius measured, not guessed). The old snapshot stays still underneath, so
there is no cross-fade. The header passes the pointer position; keyboard activation falls back to the
button's centre. Reduced motion and platforms without the API commit the theme instantly, and repeated
requests for the active theme are ignored. Evidence: `ng test` 18 files / 143 tests green (4 new cases:
the transition runs, the circle is staged, reduced motion skips it, a same-theme request is a no-op),
`ng build` exit 0, and the compiled stylesheet contains `theme-reveal` / `view-transition-new`.

**S13 — The portfolio sells the person, not only the program.**
The CV (reviewed by the parent, not copied into the repo) shows a full-stack profile far wider
than the current copy states: NestJS backend with Clean/Hexagonal architecture, DevOps with Docker,
Kubernetes, GitHub Actions and an on-premise homelab, Angular with SSR and GSAP, and AI Solutions
with custom skills, MCP and a self-built evaluation harness. The home screen must carry that breadth
as **capabilities with evidence**, never as an unanchored keyword list.

**S14 — Two new sections on the home screen: capabilities and other work.**
Four capability families, each naming its technologies and the real work behind them (Architecture &
backend, DevOps & infrastructure, Frontend, AI solutions). A second section lists the other projects
with context: Centaurus Bot, Cyclop-Bot, Perfil-GG and the self-hosted homelab. Every claim comes
from the CV; no invented metrics.

**S15 — A dedicated `/about` page.**
Profile, experience with dates, education, languages and the complete grouped stack. The home stays
compact; the detail lives here.

**S16 — Positioning and published contact.**
The hero presents **"Desarrollador Full-Stack & DevOps" / "Full-Stack Developer & DevOps"**. Published
contact is the owner's **email only**; GitHub, the previous portfolio site and the location stay off
the page until the owner says otherwise. The `mailto:` is the single live channel; the other two
channel slots keep their owner-supplies note instead of a fake address.

**L6** — Owner instruction (verbatim): "Primero necesitos que me conozcas. quiero que revises mi cv que
esta /home/bigboss/Documentos/Obsidian/CV/German Giorgio.pdf. Ya que te basas en lo que hice en el
gmusic, y para que vean que tengo mas conocimientos y asi tambien poder venderme y que me puedan
contratar mejor." Decisions taken with the owner: publish the email only; add capabilities and other
work; structure home + `/about`; position as Full-Stack & DevOps. Not taken: GitHub link, previous
portfolio link, location, CV download, education on the home screen. The parent read the CV read-only
and transcribed the facts into the catalog; the PDF itself is not added to the repository.

**L7** — S13-S16 landed. Catalog gained four capability families (architecture & backend, DevOps &
infrastructure, frontend, AI solutions — each with its technology list and an evidence line), four
other-work entries (Centaurus Bot, Cyclop-Bot, Perfil-GG, homelab), a `stackGroups` block and an
`about` block with two experience periods, three education lines and two languages. The email channel
is live as `mailto:`; GitHub, the previous portfolio site and the location stay off the page. The hero
positioning is `Desarrollador Full-Stack & DevOps`. New route `/about` (lazy, declared before
`apps/:slug`) and two home sections (`capabilities-overview`, `other-work`); the old about/progress
block became Progress and links to the profile page; the shell header gained a `/about` link.
The parent added the two stack groups the CV carries but the brief omitted — **Testing & QA**
(Playwright, Vitest, unit, integration, test harness) and **Tools & version control** (Git, GitHub,
Forgejo, npm, Bun, UML, Neovim) — taking the grouped stack from five to seven.
Evidence: `ng test` 21 files / 193 tests green, `ng build` exit 0, `tsc --noEmit` clean (app and spec),
and no `github.com/White`, `vercel.app` or location string anywhere in `src/`.

**S17 — An animated ecosystem map, expressed through anime.js.**
Owner's words: "vamos a mejorar un poco mas para que sea mas vistoso la pagina… Cargue/arme unas skill
sobre anime.js… lo vamos hacer que la pagina se vea profecional y mostrar un hermoso ecocistema."
The home gains a node map of the real ecosystem: G·Production at the centre, G-Music, the self-hosted
homelab services (Forgejo, Nextcloud, Navidrome, Taskview, n8n), the two bots (Centaurus, Cyclop) and
Perfil-GG, with connectors drawn on scroll and nodes entering in sequence. Every node is a real
project or service; nothing is invented to fill the diagram. The map never carries information alone:
a plain list of the same nodes is always available to assistive technology, and on narrow screens the
diagram degrades to that list.

**S18 — Motion intensity: expressive, with route transitions.**
Owner's answer: "Expresivo + transiciones de ruta". Timeline choreography, SVG drawing, staggered
entrances, subtle pointer response, and a transition between routes. Nothing bounces, spins or delays
reading. Reduced motion receives final values instantly, never hidden content.

**L8** — Decision and dependency: the owner authorised `animejs@4.5.0` (MIT). It is imported by subpath
(`animejs/animation`, `/timeline`, `/scope`, `/svg`, `/utils`, `/events`) so only the used surface
ships, and it is registered inside `createScope()` with `revert()` on destroy. Baseline before the
change: initial 291.36 kB raw / 80.25 kB transfer against a 500 kB warning budget.

**L9** — Ecosystem map landed (`S17` + motion half of `S18`): `presentation/motion.ts` is the single
motion surface (reduced-motion predicate, `createScope` wrapper that reverts on destroy, timing and
ease mirrored from the CSS tokens), and `EcosystemMap` renders the nine real nodes as a nested list
with an `aria-hidden` connector SVG that draws on scroll. `HeroEmblem` now enters as one overlapping
timeline (arch+trellis → G → clef → rose) and `HeroSignature` settles each glyph through anime.js.
Evidence: `ng test` 24 files / 214 tests green, `ng build` exit 0 at 293.98 kB raw / 80.93 kB transfer
(+2.62 kB raw against the 291.36 kB baseline; anime.js lands in the lazy home chunk), `tsc --noEmit`
clean, and no v3 API anywhere (`anime({`, `anime.timeline(`, `anime.stagger(` all absent).
`Perfil-GG` is deliberately **not** a node: it is a previous portfolio, not part of the running
ecosystem, so S17's node list is corrected here to the nine services and programs that actually exist.
Route transitions and pointer response (the rest of `S18`) are assigned to the next slice.

**L10** — The owner's intro landed: `HeroSignature` runs one timeline in which the first non-space glyph
falls from −200 px, lands, squashes and bounces twice, and the remaining glyphs assemble on the first
impact, finishing at 1400 ms for a 17-glyph name. The entrance flash was removed by publishing the
hidden state before the paint: `motion-gate.css` hides only the animating parts while the host carries
`data-motion="pending"`, which each constructor sets, and the gate is dropped in the same task that
writes the real start values. `RevealDirective` had the same defect and now adds its class in the
constructor. `ThemeService` ignores a second toggle while a circle is open and releases the reveal
geometry, `--theme-reveal-animation` and `--page-in/out` on every outcome (settled, rejected `finished`,
rejected `ready`, or no promise). The parent then moved `appReveal` off the hero wrapper onto the
individual lines, because the parent's 700 ms fade landed the impact at partial opacity.
The header returned to the layout the owner preferred — profile link left, wordmark centred, tools
right — centred by equal flex growth on both halves instead of by grid columns.
Evidence: `ng test` 28 files / 244 tests green, `ng build` exit 0 at 300.41 kB raw / 82.50 kB transfer
(+0.40 kB against 300.01 kB), `tsc --noEmit` clean, no v3 anime.js API, engine-level run of the
choreography confirming the 1400 ms total and the squash at impact.
