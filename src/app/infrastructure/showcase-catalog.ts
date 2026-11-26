import type { ShowcaseCatalog } from '../domain/models';

/**
 * PLACEHOLDER — the owner replaces this with the real first name and surname.
 *
 * S10 forbids inventing an identity, so the signature on the home screen shows
 * this string and the hero carries a visible note saying both the name and the
 * portrait are placeholders. Editing this constant is the whole replacement.
 */
export const OWNER_NAME_PLACEHOLDER = 'Your Name';

/**
 * The single content source of the showcase.
 *
 * Copy is transcribed verbatim from `design/g-music-showcase/06-hybrid-project.html`
 * (`data-en` / `data-es`). Nothing here is invented: capabilities, acts and sources
 * come from the product repository, and the contact channels keep the artboard's
 * honest `#contact` placeholder until the owner supplies real addresses.
 */
export const showcaseCatalog: ShowcaseCatalog = {
  neutral: {
    brandName: 'G·Project',
    documentTitle: 'G·Project — G-Music',
    heroMeta: 'G-Music v3.0.0 · Flatpak · .rpm · .AppImage',
    specimenBadge: 'G-Music · 3.0.0',
    specimenFoot: 'Flatpak org.duckdns.whitegitea.GMusic · runtime org.gnome.Platform 51',
    languageToggle: 'EN / ES',
    signature: '— G·Project',
    footerStack: 'Angular · Tailwind · Tauri 2',
  },

  strings: {
    skip: {
      en: 'Skip to the content',
      es: 'Ir al contenido',
    },
    nav: {
      label: { en: 'Sections', es: 'Secciones' },
      programme: { en: 'Programme', es: 'Programa' },
      windows: { en: 'Windows', es: 'Ventanas' },
      acts: { en: 'Acts', es: 'Actos' },
      commission: { en: 'Commission', es: 'Encargo' },
    },
    tools: {
      language: { en: 'Language: English / Spanish', es: 'Idioma: inglés / español' },
      theme: { en: 'Light theme', es: 'Tema claro' },
    },
    hero: {
      kicker: {
        en: 'G·Project · a suite of Linux programs',
        es: 'G·Project · una suite de programas Linux',
      },
      title: { en: 'One roof, one playbill,', es: 'Un techo, un programa,' },
      titleEmphasis: {
        en: 'G-Music opens the season.',
        es: 'G-Music abre la temporada.',
      },
      lede: {
        en: 'G·Project is the house. Every Linux program I ship takes this roof and this playbill, starting with G-Music: folder scanning and tags, covers and an artist rail, playback through your own ALSA device, ratings that drive the search, and eighteen themes — Night by default.',
        es: 'G·Project es la casa. Cada programa Linux que publique entra bajo este techo y este programa, empezando por G-Music: escaneo de carpetas y etiquetas, portadas y riel de artistas, reproducción por tu propio dispositivo ALSA, puntajes que mueven la búsqueda y dieciocho temas — Night por defecto.',
      },
      primaryAction: { en: 'Commission a piece', es: 'Encargá una pieza' },
      secondaryAction: { en: "Today's programme", es: 'El programa de hoy' },
      emblemAlt: {
        en: 'Stained-glass arch with a gold G, a celadon treble clef and a rose',
        es: 'Arco de vitral con una G dorada, una clave de sol celadón y una rosa',
      },
    },
    specimen: {
      heading: { en: 'Specimen sheet', es: 'Ficha técnica' },
    },
    programme: {
      kicker: { en: 'The programme', es: 'El programa' },
      title: { en: 'Ten numbers,', es: 'Diez números,' },
      titleEmphasis: { en: 'all in season.', es: 'todos en escena.' },
      intro: {
        en: 'Every number below ships in G-Music 3.0. The file at the end of each line is where the product repository establishes it; the future keeps its own act, further down the bill.',
        es: 'Cada número de abajo está en G-Music 3.0. El archivo al final de cada línea es donde el repositorio del producto lo respalda; el futuro tiene su propio acto, más abajo en el programa.',
      },
    },
    windows: {
      kicker: { en: 'Windows', es: 'Ventanas' },
      title: { en: 'Reserved,', es: 'Reservadas,' },
      titleEmphasis: { en: 'and honestly empty.', es: 'y honestamente vacías.' },
      intro: {
        en: 'One screen recording and two stills are in capture from a real session. The windows keep their final size; nothing is staged inside them, and no play button pretends otherwise.',
        es: 'Una grabación de pantalla y dos capturas se están tomando de una sesión real. Las ventanas mantienen su tamaño final; adentro no hay nada montado, y ningún botón de reproducción finge lo contrario.',
      },
      stampInCapture: { en: 'In capture', es: 'En captura' },
      stampPending: { en: 'Pending', es: 'Pendiente' },
      recordingCaption: {
        en: 'library → editor → transport',
        es: 'biblioteca → editor → transporte',
      },
      libraryCaption: { en: 'screenshot', es: 'captura' },
      editorCaption: { en: 'screenshot', es: 'captura' },
    },
    acts: {
      kicker: { en: 'Acts', es: 'Actos' },
      title: { en: 'Three acts,', es: 'Tres actos,' },
      titleEmphasis: { en: 'sourced, not promised.', es: 'con fuente, no prometidos.' },
      intro: {
        en: 'Taken from the changelog, the task documents in odd/tasks/ and the roadmap file. No date appears here that the project has not announced itself.',
        es: 'Tomado del changelog, de los documentos de tareas en odd/tasks/ y del archivo de roadmap. Acá no aparece ninguna fecha que el proyecto no haya anunciado.',
      },
    },
    house: {
      kicker: { en: 'The house', es: 'La casa' },
      title: { en: 'Built to hold', es: 'Hecha para alojar' },
      titleEmphasis: { en: 'more than one program.', es: 'más de un programa.' },
      intro: {
        en: 'The suite grows by adding a name to this ledger, not by rebuilding the house. G-Music is the first entry; the next one arrives when it is ready to be shown, not before.',
        es: 'La suite crece agregando un nombre a este registro, no rehaciendo la casa. G-Music es la primera entrada; la siguiente llega cuando esté lista para mostrarse, no antes.',
      },
      nextLabel: { en: 'Next', es: 'Próximo' },
      nextTitle: { en: 'Not announced', es: 'Sin anunciar' },
      nextNote: {
        en: 'The house is already built for it.',
        es: 'La casa ya está hecha para recibir al próximo.',
      },
      everyProgramLabel: { en: 'Every program', es: 'Cada programa' },
      everyProgramTitle: { en: 'Linux only, on purpose', es: 'Sólo Linux, a propósito' },
      everyProgramNote: {
        en: 'Same roof, same playbill, no second platform to maintain.',
        es: 'Mismo techo, mismo programa, sin una segunda plataforma que mantener.',
      },
    },
    commission: {
      kicker: { en: 'Commission', es: 'Encargo' },
      title: { en: 'A player today,', es: 'Un reproductor hoy,' },
      titleEmphasis: { en: 'your program next.', es: 'tu programa mañana.' },
      intro: {
        en: 'I build Linux software end to end: Rust core, Tauri shell, Angular interface, Flatpak delivery. Open to freelance work and full-time roles.',
        es: 'Construyo software para Linux de punta a punta: núcleo Rust, shell Tauri, interfaz Angular, entrega Flatpak. Abierto a freelance y a tiempo completo.',
      },
      note: {
        en: 'No address is shown here: the owner supplies the email, repository and chat links before this page publishes. Until then these buttons lead back to this section.',
        es: 'Acá no hay direcciones: el dueño define el correo, los repositorios y el chat antes de publicar la página. Mientras tanto, estos botones vuelven a esta sección.',
      },
    },
    footer: {
      suite: {
        en: 'G-Music — first program in the suite',
        es: 'G-Music — primer programa de la suite',
      },
      linux: { en: 'Linux only, on purpose', es: 'Sólo Linux, a propósito' },
    },
    portfolio: {
      kicker: { en: 'Portfolio · G·Project', es: 'Portafolio · G·Project' },
      role: {
        en: 'Solo developer · Linux software, built to be installed',
        es: 'Desarrollador solo · software Linux, hecho para instalarse',
      },
      intro: {
        en: 'I build Linux programs end to end: Rust core, Tauri shell, Angular interface, Flatpak delivery. G·Project is the roof they all sit under, and G-Music is the first one out of the door.',
        es: 'Construyo programas para Linux de punta a punta: núcleo Rust, shell Tauri, interfaz Angular, entrega Flatpak. G·Project es el techo bajo el que viven todos, y G-Music es el primero en salir a escena.',
      },
      suiteStatus: {
        en: 'One program shipping · one in preparation · nothing else announced',
        es: 'Un programa en escena · uno en preparación · nada más anunciado',
      },
      identityNote: {
        en: 'The signature and the portrait are placeholders: the owner supplies both before this page publishes.',
        es: 'La firma y el retrato son marcadores de posición: el dueño entrega ambos antes de publicar esta página.',
      },
      photoPending: { en: 'Portrait pending', es: 'Retrato pendiente' },
      photoAlt: {
        en: 'Portrait of the developer — pending',
        es: 'Retrato del desarrollador — pendiente',
      },
      statuses: {
        shipping: { en: 'Shipping', es: 'Publicado' },
        inDevelopment: { en: 'In development', es: 'En desarrollo' },
        planned: { en: 'Planned', es: 'Planeado' },
      },
      apps: {
        kicker: { en: 'The applications', es: 'Las aplicaciones' },
        title: { en: 'One program in season,', es: 'Un programa en temporada,' },
        titleEmphasis: { en: 'the next seat reserved.', es: 'la próxima butaca reservada.' },
        intro: {
          en: 'Every card below is a program of the suite. G-Music is the one that ships and has its own page; the other card is a reserved seat, not an announced product.',
          es: 'Cada tarjeta de abajo es un programa de la suite. G-Music es el que se publica y tiene su propia página; la otra tarjeta es una butaca reservada, no un producto anunciado.',
        },
      },
      seeMore: { en: 'See more', es: 'Ver más' },
      imagePending: { en: 'Capture pending', es: 'Captura pendiente' },
      notAnnounced: { en: 'Not announced yet', es: 'Sin anunciar todavía' },
      notAnnouncedBody: {
        en: 'The seat is reserved and the page exists so the address never rots; the program itself is not announced, so there is nothing to show yet.',
        es: 'La butaca está reservada y la página existe para que la dirección no quede muerta; el programa no está anunciado, así que todavía no hay nada que mostrar.',
      },
      about: {
        kicker: { en: 'About', es: 'Sobre esto' },
        title: { en: 'What this is,', es: 'Qué es esto,' },
        titleEmphasis: { en: 'and where it stands.', es: 'y en qué punto está.' },
        intro: {
          en: 'G·Project is the umbrella for my Linux programs: one roof, one playbill, and one honest page per program. Each page says what the program does today and what it is still missing.',
          es: 'G·Project es el paraguas de mis programas Linux: un techo, un programa de mano y una página honesta por programa. Cada página dice lo que el programa hace hoy y lo que todavía le falta.',
        },
      },
      aboutNowLabel: { en: 'Right now', es: 'Ahora mismo' },
      aboutNow: {
        en: 'G-Music 3.0.0 is shipped and being polished from daily use. This site is growing into the portfolio that lists every program as it arrives. No date below was announced by anyone but the project itself.',
        es: 'G-Music 3.0.0 está publicado y se pule desde el uso diario. Este sitio está creciendo hasta ser el portafolio que lista cada programa cuando llega. Ninguna fecha de abajo la anunció nadie más que el proyecto.',
      },
      contributions: {
        kicker: { en: 'Contributions', es: 'Contribuciones' },
        title: { en: 'Support the suite,', es: 'Apoyá la suite,' },
        titleEmphasis: { en: 'not just the first program.', es: 'no sólo el primer programa.' },
        intro: {
          en: 'Bug reports, translations and money all count. The addresses belong to the owner; the buttons below stay on this page until they exist.',
          es: 'Reportes de errores, traducciones y dinero, todo suma. Las direcciones son del dueño; los botones de abajo se quedan en esta página hasta que existan.',
        },
      },
      cafecito: {
        kicker: { en: 'Cafecito', es: 'Cafecito' },
        title: { en: 'Buy a coffee,', es: 'Invitá un café,' },
        titleEmphasis: { en: 'keep the lights on.', es: 'mantené las luces prendidas.' },
        intro: {
          en: 'One-off support for the Linux work, if the coffee route is the one the owner opens.',
          es: 'Apoyo puntual al trabajo en Linux, si el café es la vía que el dueño abre.',
        },
      },
      ownerSupplies: {
        en: 'No address is shown yet: the owner supplies the email, repository, chat and funding links before this page publishes. Until then these buttons return to this note.',
        es: 'Todavía no hay direcciones: el dueño entrega el correo, los repositorios, el chat y los enlaces de apoyo antes de publicar esta página. Mientras tanto, estos botones vuelven a esta nota.',
      },
      contact: {
        kicker: { en: 'Contact', es: 'Contacto' },
        title: { en: 'Tell me what', es: 'Contame qué' },
        titleEmphasis: { en: 'you want built.', es: 'querés construir.' },
        intro: {
          en: 'I build Linux software end to end: Rust core, Tauri shell, Angular interface, Flatpak delivery. Open to freelance work and full-time roles.',
          es: 'Construyo software Linux de punta a punta: núcleo Rust, shell Tauri, interfaz Angular, entrega Flatpak. Abierto a freelance y a tiempo completo.',
        },
        note: {
          en: 'No address is shown here: the owner supplies the email, repository and chat links before this page publishes. Until then these buttons lead back to this section.',
          es: 'Acá no hay direcciones: el dueño define el correo, los repositorios y el chat antes de publicar la página. Mientras tanto, estos botones vuelven a esta sección.',
        },
      },
      backHome: { en: 'Back to the portfolio', es: 'Volver al portafolio' },
      appContextLabel: { en: 'Program', es: 'Programa' },
      notFound: {
        title: { en: 'No such program', es: 'No existe ese programa' },
        body: {
          en: 'This address does not match any program in the suite. The programs that exist are listed on the portfolio home.',
          es: 'Esta dirección no coincide con ningún programa de la suite. Los programas que existen están listados en el inicio del portafolio.',
        },
        action: { en: 'Back to the portfolio', es: 'Volver al portafolio' },
      },
    },
  },

  specRows: [
    {
      label: { en: 'Platform', es: 'Plataforma' },
      value: { en: 'Linux', es: 'Linux' },
      note: { en: 'Flatpak · .rpm · .AppImage', es: 'Flatpak · .rpm · .AppImage' },
    },
    {
      label: { en: 'Shell', es: 'Shell' },
      value: { en: 'Tauri 2', es: 'Tauri 2' },
    },
    {
      label: { en: 'Core', es: 'Núcleo' },
      value: { en: 'Rust', es: 'Rust' },
      note: {
        en: 'rodio · symphonia · lofty · reqwest',
        es: 'rodio · symphonia · lofty · reqwest',
      },
    },
    {
      label: { en: 'Interface', es: 'Interfaz' },
      value: { en: 'Angular 22', es: 'Angular 22' },
    },
    {
      label: { en: 'Audio', es: 'Audio' },
      value: { en: 'ALSA', es: 'ALSA' },
      note: { en: 'exclusive mode via libasound', es: 'modo exclusivo vía libasound' },
    },
    {
      label: { en: 'Library', es: 'Biblioteca' },
      value: { en: 'Local folders', es: 'Carpetas locales' },
      note: {
        en: 'Navidrome / OpenSubsonic, optional',
        es: 'Navidrome / OpenSubsonic, opcional',
      },
    },
    {
      label: { en: 'Themes', es: 'Temas' },
      value: { en: '18', es: '18' },
      note: { en: 'Night by default', es: 'Night por defecto' },
    },
    {
      label: { en: 'Version', es: 'Versión' },
      value: { en: '3.0.0', es: '3.0.0' },
    },
  ],

  capabilities: [
    {
      id: 'library',
      act: 1,
      title: { en: 'Library, read by itself', es: 'Biblioteca que se lee sola' },
      body: {
        en: 'Folder scanning with tag parsing, album covers and an artist rail; the track table sorts on any column you point at.',
        es: 'Escaneo de carpetas con lectura de etiquetas, portadas y riel de artistas; la tabla de pistas ordena por cualquier columna.',
      },
      tag: { en: 'metainfo.xml', es: 'metainfo.xml' },
      source: 'metainfo.xml',
    },
    {
      id: 'alsa-device',
      act: 2,
      title: { en: 'The device, and nothing else', es: 'El dispositivo, y nada más' },
      body: {
        en: 'Playback through your ALSA device: exclusive mode via libasound, explicit device selection, multichannel downmix.',
        es: 'Reproducción por tu dispositivo ALSA: modo exclusivo vía libasound, elección explícita de dispositivo, downmix multicanal.',
      },
      tag: { en: 'metainfo.xml', es: 'metainfo.xml' },
      source: 'metainfo.xml',
    },
    {
      id: 'ratings',
      act: 3,
      title: { en: 'Stars that search', es: 'Estrellas que buscan' },
      body: {
        en: 'The star rating is a search key: it drives what gets selected, not just what looks tidy in the list.',
        es: 'El puntaje de estrellas es una clave de búsqueda: decide qué se selecciona, no sólo qué se ve prolijo en la lista.',
      },
      tag: { en: 'CHANGELOG.md · v3.0.0', es: 'CHANGELOG.md · v3.0.0' },
      source: 'CHANGELOG.md · v3.0.0',
    },
    {
      id: 'listening-memory',
      act: 4,
      title: { en: 'A memory of listening', es: 'Una memoria de escucha' },
      body: {
        en: 'Playlists and smart playlists, play history and skip counters — the player remembers what you actually do.',
        es: 'Playlists y playlists inteligentes, historial de reproducción y contadores de skip — el reproductor recuerda lo que hacés de verdad.',
      },
      tag: { en: 'CHANGELOG.md', es: 'CHANGELOG.md' },
      source: 'CHANGELOG.md',
    },
    {
      id: 'tag-editor',
      act: 5,
      title: { en: 'Tags, edited in place', es: 'Etiquetas, en el lugar' },
      body: {
        en: 'Cover, custom tags and sort order in one editor; the organize-files action then moves files where the tags say.',
        es: 'Portada, etiquetas propias y orden en un mismo editor; la acción de organizar archivos mueve después los archivos donde indican las etiquetas.',
      },
      tag: { en: 'CHANGELOG.md · v3.0.0', es: 'CHANGELOG.md · v3.0.0' },
      source: 'CHANGELOG.md · v3.0.0',
    },
    {
      id: 'send-to',
      act: 6,
      title: { en: 'Send To', es: 'Enviar a' },
      body: {
        en: 'From the row menu: convert a copy for another device, or sync it to one.',
        es: 'Desde el menú de la fila: convertís una copia para otro dispositivo o la sincronizás con uno.',
      },
      tag: { en: 'CHANGELOG.md · v3.0.0', es: 'CHANGELOG.md · v3.0.0' },
      source: 'CHANGELOG.md · v3.0.0',
    },
    {
      id: 'waveform',
      act: 7,
      title: { en: 'The envelope, drawn', es: 'La envolvente, dibujada' },
      body: {
        en: 'The transport bar draws the waveform envelope; shuffle, bookmarks and Ctrl+P live on the keyboard.',
        es: 'La barra de transporte dibuja la envolvente de la forma de onda; shuffle, marcadores y Ctrl+P viven en el teclado.',
      },
      tag: { en: 'CHANGELOG.md · v3.0.0', es: 'CHANGELOG.md · v3.0.0' },
      source: 'CHANGELOG.md · v3.0.0',
    },
    {
      id: 'decks',
      act: 8,
      title: { en: 'Decks, fader, tone', es: 'Bandejas, fader, tono' },
      body: {
        en: 'Two-deck DJ view with a crossfader and Auto-DJ rules, plus equalizer and crossfade for the sound.',
        es: 'Vista DJ de dos bandejas con crossfader y reglas de Auto-DJ, más ecualizador y crossfade para el sonido.',
      },
      tag: { en: 'CHANGELOG.md', es: 'CHANGELOG.md' },
      source: 'CHANGELOG.md',
    },
    {
      id: 'beyond-the-album',
      act: 9,
      title: { en: 'Beyond the album', es: 'Más allá del disco' },
      body: {
        en: 'Podcasts, radio and Deezer or SoundCloud previews beside the library; Navidrome/OpenSubsonic is optional, never in the middle.',
        es: 'Podcasts, radio y previews de Deezer o SoundCloud junto a la biblioteca; Navidrome/OpenSubsonic es opcional, nunca en el medio.',
      },
      tag: { en: 'metainfo.xml', es: 'metainfo.xml' },
      source: 'metainfo.xml',
    },
    {
      id: 'themes',
      act: 10,
      title: { en: 'Eighteen costumes', es: 'Dieciocho vestuarios' },
      body: {
        en: 'Night by default; Tokyo Night, Gruvbox, Nord, Kanagawa, C64, Famicom, Neo Geo, Forest and more, to eighteen.',
        es: 'Night por defecto; Tokyo Night, Gruvbox, Nord, Kanagawa, C64, Famicom, Neo Geo, Forest y más, hasta dieciocho.',
      },
      tag: { en: 'design/system.md', es: 'design/system.md' },
      source: 'design/system.md',
    },
  ],

  roadmapActs: [
    {
      id: 'shipped',
      act: 1,
      state: 'shipped',
      label: { en: 'Act I · shipped', es: 'Acto I · en escena' },
      title: { en: 'Shipped in 3.0', es: 'Publicado en la 3.0' },
      items: [
        {
          en: 'Tag editor: cover, custom tags, sort',
          es: 'Editor de etiquetas: portada, etiquetas propias, orden',
        },
        {
          en: 'Ratings that drive selection',
          es: 'Puntajes que deciden la selección',
        },
        { en: 'Send To: convert or sync', es: 'Enviar a: convertir o sincronizar' },
        {
          en: 'Waveform envelope in the transport',
          es: 'Envolvente de forma de onda en el transporte',
        },
        { en: 'Shuffle, bookmarks, Ctrl+P', es: 'Shuffle, marcadores, Ctrl+P' },
      ],
      source: 'CHANGELOG.md · v3.0.0',
    },
    {
      id: 'rehearsing',
      act: 2,
      state: 'in-progress',
      label: { en: 'Act II · rehearsing', es: 'Acto II · ensayando' },
      title: { en: 'In progress', es: 'En curso' },
      items: [
        {
          en: 'DJ view refinements: two decks, fader, pilot',
          es: 'Ajustes de la vista DJ: dos bandejas, fader, piloto',
        },
        {
          en: 'Crossfade skip, visible queue, album expander, multi-artist play',
          es: 'Crossfade skip, cola visible, expansor de álbum, reproducción multiartista',
        },
        {
          en: 'Self-hosted Flatpak repository',
          es: 'Repositorio Flatpak propio',
        },
        {
          en: 'AppImage that integrates itself',
          es: 'AppImage que se integra solo',
        },
        {
          en: 'Three fixes from daily use',
          es: 'Tres arreglos del uso diario',
        },
      ],
      source: 'odd/tasks/',
    },
    {
      id: 'unwritten',
      act: 3,
      state: 'planned',
      label: { en: 'Act III · unwritten', es: 'Acto III · sin escribir' },
      title: { en: 'Planned', es: 'Planeado' },
      items: [
        { en: 'Quick wins', es: 'Victorias rápidas' },
        { en: 'Medium work', es: 'Trabajo medio' },
        {
          en: 'Large audio work — the last frontier',
          es: 'Trabajo grande de audio — la última frontera',
        },
        {
          en: 'Infrastructure and quality',
          es: 'Infraestructura y calidad',
        },
      ],
      source: 'docs/ROADMAP.md',
    },
  ],

  mediaSlots: [
    {
      id: 'screen-recording',
      kind: 'video',
      status: 'in-capture',
      title: { en: 'Screen recording', es: 'Grabación de pantalla' },
      note: { en: '16:9 · nothing recorded yet', es: '16:9 · sin metraje todavía' },
    },
    {
      id: 'library-table',
      kind: 'image',
      status: 'pending',
      title: { en: 'Library table', es: 'Tabla de biblioteca' },
      note: { en: '16:10 · pending', es: '16:10 · pendiente' },
    },
    {
      id: 'tag-editor',
      kind: 'image',
      status: 'pending',
      title: { en: 'Tag editor', es: 'Editor de etiquetas' },
      note: { en: '16:10 · pending', es: '16:10 · pendiente' },
    },
  ],

  contactChannels: [
    {
      id: 'email',
      kind: 'email',
      label: { en: 'Email', es: 'Correo' },
      action: { en: 'Write to me', es: 'Escribime' },
      href: '#contact',
    },
    {
      id: 'code',
      kind: 'code',
      label: { en: 'Code', es: 'Código' },
      action: { en: 'Repositories', es: 'Repositorios' },
      href: '#contact',
    },
    {
      id: 'chat',
      kind: 'chat',
      label: { en: 'Chat', es: 'Chat' },
      action: { en: 'Talk it through', es: 'Charlarlo' },
      href: '#contact',
    },
  ],

  apps: [
    {
      id: 'g-music',
      name: 'G-Music',
      tagline: {
        en: 'Native Linux player: folders, tags, your own audio device.',
        es: 'Reproductor nativo de Linux: carpetas, etiquetas, tu propio dispositivo de audio.',
      },
      status: {
        en: 'First program · in season · v3.0.0',
        es: 'Primer programa · en temporada · v3.0.0',
      },
      href: '#programme',
    },
  ],

  portfolio: {
    ownerDisplayName: OWNER_NAME_PLACEHOLDER,
    apps: [
      {
        slug: 'g-music',
        name: { en: 'G-Music', es: 'G-Music' },
        blurb: {
          en: 'Native Linux player: folder scanning and tags, covers and an artist rail, your own ALSA device, ratings that drive the search, eighteen themes.',
          es: 'Reproductor nativo de Linux: escaneo de carpetas y etiquetas, portadas y riel de artistas, tu propio dispositivo ALSA, puntajes que mueven la búsqueda, dieciocho temas.',
        },
        status: 'shipping',
        imageSlotId: 'g-music-library',
        hasPage: true,
      },
      {
        slug: 'next-program',
        name: { en: 'Next program', es: 'Próximo programa' },
        blurb: {
          en: 'A second Linux program is in preparation. It is not announced yet, so it gets a reserved seat and no promises.',
          es: 'Un segundo programa Linux está en preparación. Todavía no está anunciado, así que tiene una butaca reservada y ninguna promesa.',
        },
        status: 'planned',
        imageSlotId: 'next-program',
        hasPage: false,
      },
    ],
    contributions: [
      {
        id: 'reports',
        title: { en: 'Bug reports', es: 'Reportes de errores' },
        body: {
          en: 'A reproducible defect in a released version is the most useful contribution there is.',
          es: 'Un defecto reproducible en una versión publicada es la contribución más útil que existe.',
        },
        action: { en: 'Send a report', es: 'Enviar un reporte' },
        href: '#contributions-note',
      },
      {
        id: 'translations',
        title: { en: 'Translations', es: 'Traducciones' },
        body: {
          en: 'The interface speaks English and Spanish today; more languages are welcome.',
          es: 'La interfaz habla inglés y español hoy; más idiomas son bienvenidos.',
        },
        action: { en: 'Offer a language', es: 'Ofrecer un idioma' },
        href: '#contributions-note',
      },
      {
        id: 'funding',
        title: { en: 'Funding', es: 'Financiamiento' },
        body: {
          en: 'One-off or recurring support for the Linux work, once the owner opens a channel.',
          es: 'Apoyo puntual o recurrente al trabajo en Linux, cuando el dueño abra un canal.',
        },
        action: { en: 'See the note', es: 'Ver la nota' },
        href: '#contributions-note',
      },
    ],
    cafecito: {
      id: 'cafecito',
      title: { en: 'Cafecito', es: 'Cafecito' },
      body: {
        en: 'One coffee, one evening of work on the suite.',
        es: 'Un café, una noche de trabajo en la suite.',
      },
      action: { en: 'Buy a coffee', es: 'Invitar un café' },
      href: '#cafecito-note',
    },
  },
};
