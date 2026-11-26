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
