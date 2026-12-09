# G-Music panel: single-product focus

Header: refocus the umbrella site on the G-Music player page while the
ecosystem is not ready. Seven owner-ordered section changes, all presentation.

## Specs

- S1 (navbar principal): "Navbar-Principal. G-project en el centro y en las
  esquinas los botones/ titulos que ya esta ahora."
- S2 (navbar secundario fuera): "navbar secundario: Eliminar, no me parece
  tracendente un viaje de items. Me gustaria que el usuario deba bajar y
  conocer el programa. No mas que eso, y borrar tambien el boton 'volver al
  portafolio'."
- S3 (hero simple): "HERO: ficha tecnica muy extensa, nada de versiones, nada
  de shell. QUe sea sencillo, indique que podes conectar por Navidrome,
  motor, musica local, radio y soundcloud/audius."
- S4 (diez números fuera): "Esa lista de 'diez numeros' se elimina. Muy feo.
  sera reemplazado por un body mas serio que muestre una imagen a la derecha y
  una breve description de esa funcion, la que sigue seria al inverso, o sea,
  una imagen ahora a la izquierda y la descripcion de la derecha"
- S5 (actos → descargas): "Actos sera reemplazado por tarjetas de descargas
  que indicaran: -Appimage -rpm -deb Con botones de descargas con efectos de
  hover."
- S6 (casa fuera, encargo → botones): "en el apartado de 'La casa' se
  elimina y 'encargo sera modificado por botones de cafecito, linkedl,
  pagina mia oficial(despues te paso mi logo), Que seria donaciones, que
  puedan ver quien soy, ect."
- S7 (footer): "Footer. mejoralo si es posible"

Verified in the product repo (read-only): `.deb` exists in the release
contract (CHANGELOG); radio, SoundCloud and Audius are shipped features;
Navidrome/OpenSubsonic is the documented extension.

Constraints: no invented URLs, handles, logos or download links — buttons
ship with clearly marked placeholder links until the owner supplies the real
addresses (S5, S6). No screenshots exist yet, so S4 image slots are clearly
marked placeholders (AGENTS.md media rule). Components removed from the page
stay in the tree (precedent: "no vamos a borrar").

## Tasks

- T1 — S1: done — site-header: nav chip left, brand center, tools right.
- T2 — S2: done — context bar, page index and every back link removed.
- T3 — S3: done — hero lede + meta: Rust engine, local folders, Navidrome,
  radio, SoundCloud & Audius; no versions, no shell.
- T4 — S4: done — new `feature-strip` (3 alternating rows, marked
  placeholders) replaces the specimen sheet on the page.
- T5 — S5: done — new `download-cards` (AppImage/rpm/deb, hover-lit buttons,
  honest note) replaces the acts section on the page.
- T6 — S6: done — app-suite off the page; contact channels are cafecito,
  linkedin, official page, all with in-page placeholder hrefs.
- T7 — S7: done — footer: brand block + email and download links.
- T8 — done — 344/344 tests, `ng build` green.
- T9 — done — S2/L5: capability ladder and media-windows off the page.
- T10 — done — S5/L5: downloads heading centered (kicker, title, intro).
- T11 — done — S8/L5: motion pass.
- L7: slice boundary recorded — the branch accumulates well past the
  ~400-line reviewable slice (17 commits since main); this feature ships as
  chore 381d642 (deps) + feat 2e9f275 (panel focus). Delivery shape on
  publish: the owner pushes; consider a chained-PR split if reviewed on a
  forge that shows one diff. Feature strip: rows slide in from their
  own image side, placeholder waves draw on scroll (anime.js onScroll,
  10 s failsafe, reduced-motion renders the drawn state). Downloads: centered
  gold rule draws under the heading, cards rise with a settle, arrow nudges
  on hover. No new dependencies; house tokens and the reveal directive own
  all triggers.

## Log

- L1: owner request, verbatim in Specs above (7 numbered points).
- L2: verified product facts in `../musicbeebeat`: deb bundle in the release
  contract; radio, SoundCloud, Audius shipped; Navidrome documented.
- L3: email moved from the contact channels to the footer (owner-supplied
  `neutral.ownerEmail`); contact buttons hold only the three the owner named.
- L4: heroMeta/lede rewritten; specimen and roadmap-acts components stay in
  the tree, only the page stopped using them (owner precedent: no delete).
- L5: owner follow-up, verbatim: "No eliminaste este apartado [imágenes del
  programa y ventanas] Todo eso se queda afuera. Luego quiero que [descargas]
  Este apartado se centre el titulo. Tambien quiero que agregues e uses muchas
  animaciones usando las skill. sin descuidar noslop-desing."
- L6: S2 widened — the programme ladder and the media-windows section also
  leave the page (components stay in the tree). S5 gains a centered heading.
  New S8: motion pass with the project's anime.js surface, reduced-motion
  honored, no new dependencies.
