import type {
  About,
  CapabilityFamily,
  Ecosystem,
  OtherWorkEntry,
  ShowcaseCatalog,
  StackGroup,
} from '../domain/models';

/**
 * PLACEHOLDER — the owner replaces this with the real first name and surname.
 *
 * S10 forbids inventing an identity, so the signature on the home screen shows
 * this string and the hero carries a visible note saying both the name and the
 * portrait are placeholders. Editing this constant is the whole replacement.
 */
export const OWNER_NAME_PLACEHOLDER = 'Germán A. Giorgio';

/**
 * The single content source of the showcase.
 *
 * Copy is transcribed verbatim from `design/g-music-showcase/06-hybrid-project.html`
 * (`data-en` / `data-es`). Nothing here is invented: capabilities, acts and sources
 * come from the product repository, and the contact channels keep the artboard's
 * honest `#contact` placeholder until the owner supplies real addresses.
 */
/**
 * The four technology families of the profile (S13), with the work behind each.
 *
 * `technologies` is the complete list the profile establishes: nothing is added
 * to make a family look wider. `evidence` and `evidenceSource` keep it anchored
 * to a real project, so the home screen never shows a bare keyword list.
 */
const capabilityFamilies: readonly CapabilityFamily[] = [
  {
    id: 'architecture-backend',
    title: { en: 'Architecture & backend', es: 'Arquitectura y backend' },
    summary: {
      en: 'Services built around Clean Architecture and Hexagonal boundaries: modules that can be replaced, patterns that survive the next feature.',
      es: 'Servicios construidos sobre Clean Architecture y fronteras Hexagonales: módulos que se pueden reemplazar, patrones que sobreviven a la próxima función.',
    },
    technologies: [
      'Clean Architecture',
      'Hexagonal',
      'Microservices',
      'Modular architecture',
      'Design patterns',
      'NestJS',
      'Express',
      'Node.js',
      'REST',
      'WebSockets',
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'Prisma',
      'Mongoose',
      'Drizzle',
    ],
    evidence: {
      en: 'Centaurus Bot and Cyclop-Bot: NestJS services that keep domain, adapters and data access apart from each other.',
      es: 'Centaurus Bot y Cyclop-Bot: servicios NestJS que mantienen separados el dominio, los adaptadores y el acceso a datos.',
    },
    evidenceSource: 'Centaurus Bot · Cyclop-Bot',
  },
  {
    id: 'devops-infrastructure',
    title: { en: 'DevOps & infrastructure', es: 'DevOps e infraestructura' },
    summary: {
      en: 'Images, pipelines and a server at home: the same container runs on my desk and on the machine that actually serves it.',
      es: 'Imágenes, pipelines y un servidor en casa: el mismo contenedor corre en mi escritorio y en la máquina que realmente lo sirve.',
    },
    technologies: [
      'Docker',
      'Docker Compose',
      'Kubernetes',
      'GitHub Actions',
      'CI/CD',
      'n8n',
      'Ubuntu Server',
      'Arch Linux',
      'On-premise homelab',
    ],
    evidence: {
      en: 'A bare-metal server built on reused hardware (an Intel i3) runs Forgejo, Nextcloud, Navidrome, Taskview and n8n in containers.',
      es: 'Un servidor bare-metal armado con hardware reutilizado (un Intel i3) corre Forgejo, Nextcloud, Navidrome, Taskview y n8n en contenedores.',
    },
    evidenceSource: 'Homelab · Intel i3',
  },
  {
    id: 'frontend',
    title: { en: 'Frontend', es: 'Frontend' },
    summary: {
      en: 'Angular interfaces that ship as real pages: typed, signal-driven and measured instead of guessed.',
      es: 'Interfaces Angular que se publican como páginas reales: tipadas, con signals y medidas en lugar de supuestas.',
    },
    technologies: [
      'Angular 21+',
      'TypeScript',
      'Tailwind CSS v4',
      'SCSS',
      'Server-side rendering',
      'Angular Material',
      'GSAP',
      'AnimeJS',
      'TreeJS',
    ],
    evidence: {
      en: 'Perfil-GG renders on the server and animates with GSAP; this site is the same stack, written spec first.',
      es: 'Perfil-GG se renderiza en el servidor y anima con GSAP; este sitio usa el mismo stack, escrito desde la especificación.',
    },
    evidenceSource: 'Perfil-GG · this site',
  },
  {
    id: 'ai-solutions',
    title: { en: 'AI solutions', es: 'Soluciones de IA' },
    summary: {
      en: 'Agents that take the repetitive part of the work, with a harness to tell whether they actually helped.',
      es: 'Agentes que se llevan la parte repetitiva del trabajo, con un arnés para saber si de verdad ayudaron.',
    },
    technologies: [
      'AI agents',
      'Custom skills',
      'Prompt engineering',
      'Model Context Protocol',
      'LLM APIs (OpenAI, Claude)',
      'Self-built evaluation harness',
    ],
    evidence: {
      en: 'Autonomous workflows in daily use: custom skills, MCP tools, and an evaluation harness I built to check the output.',
      es: 'Flujos autónomos en uso diario: skills propias, herramientas MCP y un arnés de evaluación que construí para verificar la salida.',
    },
    evidenceSource: 'Daily workflows',
  },
];

/**
 * The complete stack of the profile, grouped: one group per family plus the
 * method group the CV also establishes. The four family groups reuse the very
 * same lists, so the two screens can never drift apart.
 */
const stackGroups: readonly StackGroup[] = [
  ...capabilityFamilies.map((family) => ({
    id: family.id,
    label: family.title,
    items: family.technologies,
  })),
  {
    id: 'testing',
    label: { en: 'Testing & QA', es: 'Testing y QA' },
    items: ['Playwright (E2E)', 'Vitest', 'Unit testing', 'Integration testing', 'Test harness'],
  },
  {
    id: 'tools',
    label: { en: 'Tools & version control', es: 'Herramientas y control de versiones' },
    items: ['Git', 'GitHub', 'Forgejo', 'npm', 'Bun', 'UML', 'Neovim'],
  },
  {
    id: 'methods',
    label: { en: 'Methods & workflow', es: 'Métodos y flujo de trabajo' },
    items: [
      'Agile methods',
      'Code review',
      'Feature branches & pull requests',
      'Spec-driven development assisted by AI agents',
    ],
  },
];

/** The projects outside the suite (S14): what they are, what they use, what they show. */
const otherWork: readonly OtherWorkEntry[] = [
  {
    id: 'centaurus-bot',
    title: 'Centaurus Bot',
    summary: {
      en: 'A Discord, Twitch and YouTube bot: real-time notifications pulled from third-party APIs, and turn-based gamification with leaderboards.',
      es: 'Un bot de Discord, Twitch y YouTube: notificaciones en tiempo real tomadas de APIs de terceros y gamificación por turnos con tablas de posiciones.',
    },
    stack: ['NestJS', 'TypeScript', 'MongoDB', 'Clean Architecture', 'Docker', 'GitHub Actions'],
    note: {
      en: 'What it demonstrates: a modular backend that talks to three platforms at once, ships through a pipeline and keeps the game state consistent.',
      es: 'Lo que demuestra: un backend modular que habla con tres plataformas a la vez, se publica por un pipeline y mantiene coherente el estado del juego.',
    },
  },
  {
    id: 'cyclop-bot',
    title: 'Cyclop-Bot',
    summary: {
      en: 'An open-source bot: image generation of its own, XP and levels, and structured logging that can still be read after the fact.',
      es: 'Un bot de código abierto: generación de imágenes propia, XP y niveles, y registro estructurado que se puede leer después de los hechos.',
    },
    stack: [
      'NestJS',
      'Necord',
      'Prisma',
      'MongoDB',
      'Custom image generation',
      'Winston',
      'Docker Compose',
    ],
    note: {
      en: 'What it demonstrates: publishing an open-source project with its data layer, its logging and its containers kept in order.',
      es: 'Lo que demuestra: publicar un proyecto abierto con su capa de datos, su registro y sus contenedores en orden.',
    },
  },
  {
    id: 'perfil-gg',
    title: 'Perfil-GG',
    summary: {
      en: 'A portfolio built as a real front end: Angular 21 with server-side rendering for SEO, GSAP for the motion, and a Node/Express side.',
      es: 'Un portafolio construido como front end real: Angular 21 con renderizado en servidor para SEO, GSAP para el movimiento y un lado Node/Express.',
    },
    stack: [
      'Angular 21',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'Server-side rendering',
      'GSAP',
    ],
    note: {
      en: 'What it demonstrates: server-side rendering for SEO with a Lighthouse score of 95+ (the owner’s own report), and spec-driven development assisted by AI agents.',
      es: 'Lo que demuestra: renderizado en servidor para SEO con 95+ en Lighthouse (dato del propio dueño) y desarrollo guiado por especificación asistido por agentes de IA.',
    },
  },
  {
    id: 'homelab',
    title: 'Homelab',
    summary: {
      en: 'Self-hosted infrastructure on a bare-metal server built from reused hardware: Forgejo, Nextcloud, Navidrome, Taskview and n8n in containers.',
      es: 'Infraestructura autoalojada en un servidor bare-metal armado con hardware reutilizado: Forgejo, Nextcloud, Navidrome, Taskview y n8n en contenedores.',
    },
    stack: ['Docker', 'Docker Compose', 'Ubuntu Server', 'Arch Linux', 'Bare-metal server'],
    note: {
      en: 'What it demonstrates: the services I depend on run on hardware I own, and I am the one on call when they fail.',
      es: 'Lo que demuestra: los servicios de los que dependo corren en hardware propio, y soy yo quien atiende cuando fallan.',
    },
  },
];

/**
 * The real ecosystem behind the house (S17): the node map the home screen draws.
 *
 * Every node is a program that ships or a service that runs on the owner's own
 * server; nothing is added to fill the diagram. Proper names repeat in both
 * languages, and only the generic label (the automation family's "AI workflows")
 * translates.
 */
const ecosystem: Ecosystem = {
  center: {
    id: 'g-production',
    name: { en: 'G Project', es: 'G Project' },
  },
  groups: [
    {
      id: 'applications',
      label: { en: 'Applications', es: 'Aplicaciones' },
      nodes: [{ id: 'g-music', name: { en: 'G-Music', es: 'G-Music' } }],
    },
    {
      id: 'infrastructure',
      label: { en: 'Infrastructure', es: 'Infraestructura' },
      nodes: [
        { id: 'forgejo', name: { en: 'Forgejo', es: 'Forgejo' } },
        { id: 'nextcloud', name: { en: 'Nextcloud', es: 'Nextcloud' } },
        { id: 'navidrome', name: { en: 'Navidrome', es: 'Navidrome' } },
        { id: 'taskview', name: { en: 'Taskview', es: 'Taskview' } },
        { id: 'n8n', name: { en: 'n8n', es: 'n8n' } },
      ],
    },
    {
      id: 'automation-ai',
      label: { en: 'Automation & AI', es: 'Automatización e IA' },
      nodes: [
        { id: 'centaurus-bot', name: { en: 'Centaurus Bot', es: 'Centaurus Bot' } },
        { id: 'cyclop-bot', name: { en: 'Cyclop-Bot', es: 'Cyclop-Bot' } },
        { id: 'ai-workflows', name: { en: 'AI workflows', es: 'Flujos de IA' } },
      ],
    },
  ],
};

/** The full profile behind `/about` (S15). Every line comes from the CV. */
const about: About = {
  profile: {
    en: 'Full-stack developer working on Linux software, backend services and the infrastructure that runs them. I build with NestJS and Clean Architecture on the server, Angular on the client, Docker and GitHub Actions on the way out, and I keep a homelab where the same stack runs for real.',
    es: 'Desarrollador full-stack trabajando en software Linux, servicios de backend y la infraestructura que los sostiene. Construyo con NestJS y Clean Architecture en el servidor, Angular en el cliente, Docker y GitHub Actions en la salida, y mantengo un homelab donde el mismo stack corre de verdad.',
  },
  experience: [
    {
      id: 'present',
      period: { en: 'October 2023 – present', es: 'Octubre 2023 – presente' },
      role: {
        en: 'Autonomous full-stack developer & DevOps',
        es: 'Desarrollador full-stack y DevOps autónomo',
      },
      bullets: [
        {
          en: 'Self-hosted homelab on a bare-metal server: Forgejo, Nextcloud, Navidrome, Taskview and n8n in containers, on Arch Linux and Ubuntu Server.',
          es: 'Homelab autoalojado en un servidor bare-metal: Forgejo, Nextcloud, Navidrome, Taskview y n8n en contenedores, sobre Arch Linux y Ubuntu Server.',
        },
        {
          en: 'AI solutions in daily use: agents, custom skills, MCP tools and an evaluation harness I built and maintain.',
          es: 'Soluciones de IA en uso diario: agentes, skills propias, herramientas MCP y un arnés de evaluación que construí y mantengo.',
        },
        {
          en: 'Centaurus Bot: Discord, Twitch and YouTube notifications over real-time third-party APIs, plus turn-based gamification.',
          es: 'Centaurus Bot: notificaciones de Discord, Twitch y YouTube sobre APIs de terceros en tiempo real, más gamificación por turnos.',
        },
        {
          en: 'Cyclop-Bot: an open-source bot with Prisma, MongoDB, custom image generation and Winston structured logging.',
          es: 'Cyclop-Bot: un bot de código abierto con Prisma, MongoDB, generación de imágenes propia y registro estructurado con Winston.',
        },
        {
          en: 'Perfil-GG: an Angular portfolio with server-side rendering for SEO, a Lighthouse score of 95+ and GSAP animation.',
          es: 'Perfil-GG: un portafolio Angular con renderizado en servidor para SEO, 95+ en Lighthouse y animación con GSAP.',
        },
      ],
    },
    {
      id: 'before-2023',
      period: { en: 'Before October 2023', es: 'Antes de octubre de 2023' },
      role: {
        en: 'Full-stack developer, projects and open-source contributions',
        es: 'Desarrollador full-stack, proyectos y contribuciones de código abierto',
      },
      bullets: [
        {
          en: 'REST APIs and third-party integrations on modular architectures.',
          es: 'APIs REST e integraciones de terceros sobre arquitecturas modulares.',
        },
        {
          en: 'Web performance work and refactoring of legacy code.',
          es: 'Trabajo de rendimiento web y refactorización de código heredado.',
        },
        {
          en: 'Agile methods, code review, feature branches and pull requests.',
          es: 'Métodos ágiles, revisión de código, ramas de funcionalidad y pull requests.',
        },
      ],
    },
  ],
  education: [
    {
      id: 'analista-en-sistemas',
      title: { en: 'Analista en Sistemas', es: 'Analista en Sistemas' },
      period: { en: '2020', es: '2020' },
      detail: { en: 'Systems analysis degree.', es: 'Título en análisis de sistemas.' },
    },
    {
      id: 'testing-and-ai',
      title: {
        en: 'Testing and AI-assisted development course',
        es: 'Curso de testing y desarrollo asistido por IA',
      },
      detail: { en: 'From zero to production.', es: 'De cero a producción.' },
    },
    {
      id: 'self-taught',
      title: { en: 'Self-taught, continuous', es: 'Autodidacta, continuo' },
      detail: {
        en: 'Software architecture, DevOps and AI solutions, in ongoing self-directed work.',
        es: 'Arquitectura de software, DevOps y soluciones de IA, en trabajo autodirigido y continuo.',
      },
    },
  ],
  languages: [
    {
      id: 'spanish',
      name: { en: 'Spanish', es: 'Español' },
      level: { en: 'Native', es: 'Nativo' },
    },
    {
      id: 'english',
      name: { en: 'English', es: 'Inglés' },
      level: {
        en: 'Technical reading and translation',
        es: 'Lectura técnica y traducción',
      },
    },
  ],
  stack: stackGroups,
};

export const showcaseCatalog: ShowcaseCatalog = {
  neutral: {
    brandName: 'G Project',
    ownerEmail: 'germangiorgio1998@gmail.com',
    documentTitle: 'G Project — G-Music player',
    heroMeta: 'Local music · Rust engine · Navidrome · Radio · SoundCloud & Audius',
    specimenBadge: 'G-Music · 3.0.0',
    specimenFoot: 'Flatpak org.duckdns.whitegitea.GMusic · runtime org.gnome.Platform 51',
    languageToggle: 'EN / ES',
    signature: '— G Project',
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
      site: { en: 'Site', es: 'Sitio' },
      player: { en: '→ G-Music player', es: '→ Reproductor G-Music' },
    },
    tools: {
      language: { en: 'Language: English / Spanish', es: 'Idioma: inglés / español' },
      theme: { en: 'Light theme', es: 'Tema claro' },
    },
    hero: {
      kicker: {
        en: 'G Project · a suite of Linux programs',
        es: 'G Project · una suite de programas Linux',
      },
      title: { en: 'One roof, one playbill,', es: 'Un techo, un programa,' },
      titleEmphasis: {
        en: 'G-Music opens the season.',
        es: 'G-Music abre la temporada.',
      },
      lede: {
        en: 'A native Linux music player. One Rust engine plays your local folders, your Navidrome server, open radio, SoundCloud and Audius.',
        es: 'Un reproductor de música nativo para Linux. Un motor Rust reproduce tus carpetas locales, tu servidor Navidrome, radio abierta, SoundCloud y Audius.',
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
    features: {
      heading: { en: 'How it plays', es: 'Cómo suena' },
      placeholderNote: {
        en: 'Placeholder — the real screenshot arrives with the media pass.',
        es: 'Marcador de posición — la captura real llega con la pasada de medios.',
      },
      rows: [
        {
          id: 'local-library',
          heading: { en: 'Local music, on your machine', es: 'Música local, en tu máquina' },
          body: {
            en: 'Point it at your folders: G-Music scans them, reads the tags, and gives you covers, an artist rail and a sortable table. Nothing leaves your disk.',
            es: 'Apuntalo a tus carpetas: G-Music las escanea, lee las etiquetas y te da portadas, un riel de artistas y una tabla ordenable. Nada sale de tu disco.',
          },
          imageAlt: {
            en: 'Library view placeholder',
            es: 'Marcador de la vista de biblioteca',
          },
        },
        {
          id: 'navidrome',
          heading: { en: 'Your Navidrome server', es: 'Tu servidor Navidrome' },
          body: {
            en: 'Connect through Subsonic/OpenSubsonic and browse your remote library, playlists and covers as if they were local files.',
            es: 'Conectá por Subsonic/OpenSubsonic y navegá tu biblioteca remota, listas y portadas como si fueran archivos locales.',
          },
          imageAlt: {
            en: 'Navidrome view placeholder',
            es: 'Marcador de la vista Navidrome',
          },
        },
        {
          id: 'radio-internet',
          heading: { en: 'Radio and internet sources', es: 'Radio y fuentes de internet' },
          body: {
            en: 'Open radio stations from the Radio Browser directory, and search SoundCloud and Audius from the same window as your library.',
            es: 'Estaciones abiertas del directorio Radio Browser, y búsqueda en SoundCloud y Audius desde la misma ventana que tu biblioteca.',
          },
          imageAlt: {
            en: 'Radio view placeholder',
            es: 'Marcador de la vista de radio',
          },
        },
      ],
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
    downloads: {
      kicker: { en: 'Download', es: 'Descarga' },
      title: { en: 'Take it home', es: 'Llevalo a casa' },
      titleEmphasis: { en: 'in three bundles.', es: 'en tres paquetes.' },
      intro: {
        en: 'G-Music ships as an AppImage, an rpm and a deb. Pick the one your distribution eats.',
        es: 'G-Music se distribuye como AppImage, rpm y deb. Elegí el que tu distribución coma.',
      },
      note: {
        en: 'The download addresses arrive when the owner supplies them; until then each button leads back to this note.',
        es: 'Las direcciones de descarga llegan cuando el dueño las entregue; mientras tanto cada botón vuelve a esta nota.',
      },
      packages: [
        {
          id: 'appimage',
          name: 'AppImage',
          note: { en: 'Runs anywhere, no installation.', es: 'Corre en cualquier lado, sin instalación.' },
          action: { en: 'Download AppImage', es: 'Descargar AppImage' },
          href: '#downloads-note',
        },
        {
          id: 'rpm',
          name: 'rpm',
          note: { en: 'Fedora, openSUSE, RHEL family.', es: 'Fedora, openSUSE, familia RHEL.' },
          action: { en: 'Download rpm', es: 'Descargar rpm' },
          href: '#downloads-note',
        },
        {
          id: 'deb',
          name: 'deb',
          note: { en: 'Debian, Ubuntu and friends.', es: 'Debian, Ubuntu y compañía.' },
          action: { en: 'Download deb', es: 'Descargar deb' },
          href: '#downloads-note',
        },
      ],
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
      kicker: { en: 'Support & contact', es: 'Apoyo & contacto' },
      title: { en: 'Invite a coffee,', es: 'Invitá un café,' },
      titleEmphasis: { en: 'or meet the developer.', es: 'o conocé al desarrollador.' },
      intro: {
        en: 'Donations keep the Linux work going; the profiles show who is behind it. The buttons stay on this page until the owner supplies the real addresses.',
        es: 'Las donaciones sostienen el trabajo en Linux; los perfiles muestran quién está detrás. Los botones se quedan en esta página hasta que el dueño entregue las direcciones reales.',
      },
      note: {
        en: 'No Cafecito, LinkedIn or official-page address is live yet: the owner supplies those links before this section publishes.',
        es: 'Todavía no hay dirección de Cafecito, LinkedIn ni página oficial: el dueño las entrega antes de publicar esta sección.',
      },
    },
    footer: {
      suite: {
        en: 'G-Music — first program in the suite',
        es: 'G-Music — primer programa de la suite',
      },
      linux: { en: 'Linux only, on purpose', es: 'Sólo Linux, a propósito' },
      contactLink: { en: 'Write to me', es: 'Escribime' },
      downloadsLink: { en: 'Download G-Music', es: 'Descargar G-Music' },
    },
    portfolio: {
      kicker: { en: 'Portfolio · White Knight', es: 'Portafolio · White Knight' },
      role: {
        en: 'Full-Stack Developer & DevOps',
        es: 'Desarrollador Full-Stack & DevOps',
      },
      intro: {
        en: 'I build Linux programs end to end: Rust core, Tauri shell, Angular interface, Flatpak delivery. G Project is the roof they all sit under, and G-Music is the first one out of the door.',
        es: 'Construyo programas para Linux de punta a punta: núcleo Rust, shell Tauri, interfaz Angular, entrega Flatpak. G Project es el techo bajo el que viven todos, y G-Music es el primero en salir a escena.',
      },
      suiteStatus: {
        en: 'One program shipping · one in preparation · nothing else announced',
        es: 'Un programa en escena · uno en preparación · nada más anunciado',
      },
      photoPending: { en: 'Portrait pending', es: 'Retrato pendiente' },
      photoAlt: {
        en: 'Portrait of the developer',
        es: 'Retrato del desarrollador',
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
      capabilities: {
        kicker: { en: 'Capabilities', es: 'Capacidades' },
        title: { en: 'Four families,', es: 'Cuatro familias,' },
        titleEmphasis: {
          en: 'each with the work behind it.',
          es: 'cada una con el trabajo detrás.',
        },
        intro: {
          en: 'Not a keyword list. Every family below names the stack it uses and points at the project or the machine where that stack actually runs.',
          es: 'No es una lista de palabras clave. Cada familia de abajo nombra el stack que usa y señala el proyecto o la máquina donde ese stack corre de verdad.',
        },
      },
      otherWork: {
        kicker: { en: 'Other work', es: 'Otro trabajo' },
        title: { en: 'More than', es: 'Más que' },
        titleEmphasis: { en: 'one suite.', es: 'una sola suite.' },
        intro: {
          en: 'Bots, a portfolio and the server underneath all of it. Each card says what the project is, what it is built with, and what it demonstrates.',
          es: 'Bots, un portafolio y el servidor que sostiene todo. Cada tarjeta dice qué es el proyecto, con qué está construido y qué demuestra.',
        },
      },
      ecosystem: {
        kicker: { en: 'The ecosystem', es: 'El ecosistema' },
        title: { en: 'One house,', es: 'Una casa,' },
        titleEmphasis: {
          en: 'a whole workshop behind it.',
          es: 'un taller completo detrás.',
        },
        intro: {
          en: 'G Project at the centre: the programs I publish, the services I self-host and the automation that runs between them. Every node below is a real project or a service running on my own server.',
          es: 'G Project al centro: los programas que publico, los servicios que autoalojo y la automatización que corre entre ellos. Cada nodo de abajo es un proyecto real o un servicio que corre en mi propio servidor.',
        },
      },
      progress: {
        kicker: { en: 'Progress', es: 'Progreso' },
        title: { en: 'What this house is,', es: 'Qué es esta casa,' },
        titleEmphasis: { en: 'and where it stands.', es: 'y en qué punto está.' },
        intro: {
          en: 'G Project is the umbrella for my Linux programs: one roof, one playbill, and one honest page per program. Each page says what the program does today and what it is still missing.',
          es: 'G Project es el paraguas de mis programas Linux: un techo, un programa de mano y una página honesta por programa. Cada página dice lo que el programa hace hoy y lo que todavía le falta.',
        },
      },
      aboutLink: { en: 'Read the full profile', es: 'Leer el perfil completo' },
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
        en: 'No funding or repository address is shown yet: the owner supplies those links before these sections publish. Until then these buttons return to this note.',
        es: 'Todavía no hay direcciones de repositorio ni de financiamiento: el dueño las entrega antes de publicar estas secciones. Mientras tanto, estos botones vuelven a esta nota.',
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
          en: 'The email is live. The repository and chat links arrive when the owner supplies them; until then those two channels lead back to this section.',
          es: 'El correo está activo. Los enlaces de repositorio y chat llegan cuando el dueño los entregue; mientras tanto esos dos canales vuelven a esta sección.',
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
    aboutPage: {
      kicker: { en: 'Profile', es: 'Perfil' },
      title: { en: 'Full-stack,', es: 'Full-stack,' },
      titleEmphasis: {
        en: 'from the database to the server room.',
        es: 'desde la base de datos hasta el cuarto de servidores.',
      },
      intro: {
        en: 'Backend services, Angular interfaces, containers and the machine they run on. This page is the long version of the home screen: the periods, the education and the whole stack in one place.',
        es: 'Servicios de backend, interfaces Angular, contenedores y la máquina donde corren. Esta página es la versión larga del inicio: los períodos, la formación y todo el stack en un mismo lugar.',
      },
      profileLabel: { en: 'Profile', es: 'Perfil' },
      experienceLabel: { en: 'Experience', es: 'Experiencia' },
      educationLabel: { en: 'Education', es: 'Formación' },
      languagesLabel: { en: 'Languages', es: 'Idiomas' },
      stackLabel: { en: 'Stack', es: 'Stack' },
      backHome: { en: 'Back to the portfolio', es: 'Volver al portafolio' },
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
      id: 'cafecito',
      kind: 'cafecito',
      label: { en: 'Cafecito', es: 'Cafecito' },
      action: { en: 'Invite a coffee', es: 'Invitar un café' },
      href: '#contact',
    },
    {
      id: 'linkedin',
      kind: 'linkedin',
      label: { en: 'LinkedIn', es: 'LinkedIn' },
      action: { en: 'See who I am', es: 'Ver quién soy' },
      href: '#contact',
    },
    {
      id: 'official',
      kind: 'site',
      label: { en: 'Official page', es: 'Página oficial' },
      action: { en: 'The logo arrives soon', es: 'El logo llega pronto' },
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
    capabilitiesOverview: capabilityFamilies,
    otherWork,
    about,
    ecosystem,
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
