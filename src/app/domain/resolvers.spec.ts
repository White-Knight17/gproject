import {
  findPortfolioApp,
  resolveAbout,
  resolveCapabilityFamilies,
  resolveOtherWork,
  resolveApps,
  resolveCapabilities,
  resolveContactChannels,
  resolveMediaSlots,
  resolvePortfolioApps,
  resolveRoadmapActs,
  resolveSpecRows,
  resolveSupportEntries,
} from './resolvers';
import type {
  About,
  AppSummary,
  CapabilityFamily,
  Capability,
  ContactChannel,
  MediaSlot,
  OtherWorkEntry,
  PortfolioApp,
  RoadmapAct,
  SpecRow,
  SupportEntry,
} from './models';

describe('resolveCapabilities', () => {
  const capabilities: readonly Capability[] = [
    {
      id: 'library',
      act: 1,
      title: { en: 'Library, read by itself', es: 'Biblioteca que se lee sola' },
      body: { en: 'Folder scanning.', es: 'Escaneo de carpetas.' },
      tag: { en: 'metainfo.xml', es: 'metainfo.xml' },
      source: 'metainfo.xml',
    },
  ];

  it('resolves the copy to plain strings and keeps the technical fields', () => {
    expect(resolveCapabilities(capabilities, 'es')).toEqual([
      {
        id: 'library',
        act: 1,
        title: 'Biblioteca que se lee sola',
        body: 'Escaneo de carpetas.',
        tag: 'metainfo.xml',
        source: 'metainfo.xml',
      },
    ]);
  });

  it('resolves to English when asked for en', () => {
    expect(resolveCapabilities(capabilities, 'en')[0]?.title).toBe('Library, read by itself');
  });
});

describe('resolveSpecRows', () => {
  const rows: readonly SpecRow[] = [
    { label: { en: 'Audio', es: 'Audio' }, value: { en: 'ALSA', es: 'ALSA' } },
    {
      label: { en: 'Themes', es: 'Temas' },
      value: { en: '18', es: '18' },
      note: { en: 'Night by default', es: 'Night por defecto' },
    },
  ];

  it('keeps the optional note and omits it when absent', () => {
    const resolved = resolveSpecRows(rows, 'es');

    expect(resolved[0]).toEqual({ label: 'Audio', value: 'ALSA' });
    expect(resolved[0]).not.toHaveProperty('note');
    expect(resolved[1]).toEqual({
      label: 'Temas',
      value: '18',
      note: 'Night por defecto',
    });
  });
});

describe('resolveRoadmapActs', () => {
  const acts: readonly RoadmapAct[] = [
    {
      id: 'shipped',
      act: 1,
      state: 'shipped',
      label: { en: 'Act I · shipped', es: 'Acto I · en escena' },
      title: { en: 'Shipped in 3.0', es: 'Publicado en la 3.0' },
      items: [
        { en: 'Ratings that drive selection', es: 'Puntajes que deciden la selección' },
        { en: 'Send To: convert or sync', es: 'Enviar a: convertir o sincronizar' },
      ],
      source: 'CHANGELOG.md · v3.0.0',
    },
  ];

  it('resolves every list item and keeps the act state', () => {
    expect(resolveRoadmapActs(acts, 'es')).toEqual([
      {
        id: 'shipped',
        act: 1,
        state: 'shipped',
        label: 'Acto I · en escena',
        title: 'Publicado en la 3.0',
        items: ['Puntajes que deciden la selección', 'Enviar a: convertir o sincronizar'],
        source: 'CHANGELOG.md · v3.0.0',
      },
    ]);
  });
});

describe('resolveMediaSlots', () => {
  const slots: readonly MediaSlot[] = [
    {
      id: 'screen-recording',
      kind: 'video',
      status: 'in-capture',
      title: { en: 'Screen recording', es: 'Grabación de pantalla' },
      note: { en: '16:9 · nothing recorded yet', es: '16:9 · sin metraje todavía' },
    },
  ];

  it('keeps kind and status while resolving the copy', () => {
    expect(resolveMediaSlots(slots, 'en')).toEqual([
      {
        id: 'screen-recording',
        kind: 'video',
        status: 'in-capture',
        title: 'Screen recording',
        note: '16:9 · nothing recorded yet',
      },
    ]);
  });
});

describe('resolveContactChannels', () => {
  const channels: readonly ContactChannel[] = [
    {
      id: 'email',
      kind: 'email',
      label: { en: 'Email', es: 'Correo' },
      action: { en: 'Write to me', es: 'Escribime' },
      href: '#contact',
    },
  ];

  it('resolves the label and keeps the href', () => {
    expect(resolveContactChannels(channels, 'es')).toEqual([
      {
        id: 'email',
        kind: 'email',
        label: 'Correo',
        action: 'Escribime',
        href: '#contact',
      },
    ]);
  });
});

describe('resolveApps', () => {
  const apps: readonly AppSummary[] = [
    {
      id: 'g-music',
      name: 'G-Music',
      tagline: { en: 'Native Linux player.', es: 'Reproductor nativo de Linux.' },
      status: { en: 'First program', es: 'Primer programa' },
      href: '#programme',
    },
  ];

  it('keeps the program name and resolves the copy', () => {
    expect(resolveApps(apps, 'es')).toEqual([
      {
        id: 'g-music',
        name: 'G-Music',
        tagline: 'Reproductor nativo de Linux.',
        status: 'Primer programa',
        href: '#programme',
      },
    ]);
  });
});

describe('resolvePortfolioApps', () => {
  const statuses = {
    shipping: { en: 'Shipping', es: 'Publicado' },
    inDevelopment: { en: 'In development', es: 'En desarrollo' },
    planned: { en: 'Planned', es: 'Planeado' },
  };

  const apps: readonly PortfolioApp[] = [
    {
      slug: 'g-music',
      name: { en: 'G-Music', es: 'G-Music' },
      blurb: { en: 'Native player.', es: 'Reproductor nativo.' },
      status: 'shipping',
      imageSlotId: 'g-music-library',
      hasPage: true,
    },
    {
      slug: 'next',
      name: { en: 'Next program', es: 'Próximo programa' },
      blurb: { en: 'Reserved seat.', es: 'Butaca reservada.' },
      status: 'planned',
      imageSlotId: 'next-program',
      hasPage: false,
    },
  ];

  it('derives the route and the localized status chip of every entry', () => {
    expect(resolvePortfolioApps(apps, statuses, 'es')).toEqual([
      {
        slug: 'g-music',
        name: 'G-Music',
        blurb: 'Reproductor nativo.',
        status: 'shipping',
        statusLabel: 'Publicado',
        imageSlotId: 'g-music-library',
        href: '/apps/g-music',
        hasPage: true,
      },
      {
        slug: 'next',
        name: 'Próximo programa',
        blurb: 'Butaca reservada.',
        status: 'planned',
        statusLabel: 'Planeado',
        imageSlotId: 'next-program',
        href: '/apps/next',
        hasPage: false,
      },
    ]);
  });
});

describe('findPortfolioApp', () => {
  const apps: readonly PortfolioApp[] = [
    {
      slug: 'g-music',
      name: { en: 'G-Music', es: 'G-Music' },
      blurb: { en: 'Native player.', es: 'Reproductor nativo.' },
      status: 'shipping',
      imageSlotId: 'g-music-library',
      hasPage: true,
    },
  ];

  it('finds the routed program by slug', () => {
    expect(findPortfolioApp(apps, 'g-music')?.slug).toBe('g-music');
  });

  it('reports an unknown or missing slug honestly instead of guessing a program', () => {
    expect(findPortfolioApp(apps, 'does-not-exist')).toBeNull();
    expect(findPortfolioApp(apps, null)).toBeNull();
  });
});

describe('resolveSupportEntries', () => {
  const entries: readonly SupportEntry[] = [
    {
      id: 'reports',
      title: { en: 'Bug reports', es: 'Reportes de errores' },
      body: { en: 'Open an issue.', es: 'Abrí un issue.' },
      action: { en: 'Send a report', es: 'Enviar un reporte' },
      href: '#contributions-note',
    },
  ];

  it('resolves the copy and keeps the placeholder anchor', () => {
    expect(resolveSupportEntries(entries, 'es')).toEqual([
      {
        id: 'reports',
        title: 'Reportes de errores',
        body: 'Abrí un issue.',
        action: 'Enviar un reporte',
        href: '#contributions-note',
      },
    ]);
  });
});

describe('resolveCapabilityFamilies', () => {
  const families: readonly CapabilityFamily[] = [
    {
      id: 'devops-infrastructure',
      title: { en: 'DevOps & infrastructure', es: 'DevOps e infraestructura' },
      summary: { en: 'Pipelines and a server at home.', es: 'Pipelines y un servidor en casa.' },
      technologies: ['Docker', 'GitHub Actions'],
      evidence: {
        en: 'A bare-metal server runs Forgejo in containers.',
        es: 'Un servidor bare-metal corre Forgejo en contenedores.',
      },
      evidenceSource: 'Homelab',
    },
  ];

  it('keeps the technologies and the evidence source, resolving only the copy', () => {
    expect(resolveCapabilityFamilies(families, 'es')).toEqual([
      {
        id: 'devops-infrastructure',
        title: 'DevOps e infraestructura',
        summary: 'Pipelines y un servidor en casa.',
        technologies: ['Docker', 'GitHub Actions'],
        evidence: 'Un servidor bare-metal corre Forgejo en contenedores.',
        evidenceSource: 'Homelab',
      },
    ]);
  });
});

describe('resolveOtherWork', () => {
  const entries: readonly OtherWorkEntry[] = [
    {
      id: 'cyclop-bot',
      title: 'Cyclop-Bot',
      summary: { en: 'An open-source bot.', es: 'Un bot de código abierto.' },
      stack: ['NestJS', 'Prisma', 'MongoDB'],
      note: { en: 'It ships its own data layer.', es: 'Publica su propia capa de datos.' },
    },
  ];

  it('keeps the project name and the stack untranslated', () => {
    expect(resolveOtherWork(entries, 'es')).toEqual([
      {
        id: 'cyclop-bot',
        title: 'Cyclop-Bot',
        summary: 'Un bot de código abierto.',
        stack: ['NestJS', 'Prisma', 'MongoDB'],
        note: 'Publica su propia capa de datos.',
      },
    ]);
  });
});

describe('resolveAbout', () => {
  const about: About = {
    profile: { en: 'Full-stack developer.', es: 'Desarrollador full-stack.' },
    experience: [
      {
        id: 'present',
        period: { en: 'October 2023 – present', es: 'Octubre 2023 – presente' },
        role: { en: 'Developer & DevOps', es: 'Desarrollador y DevOps' },
        bullets: [
          { en: 'Homelab on reused hardware.', es: 'Homelab sobre hardware reutilizado.' },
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
        id: 'self-taught',
        title: { en: 'Self-taught', es: 'Autodidacta' },
        detail: { en: 'Ongoing.', es: 'Continuo.' },
      },
    ],
    languages: [
      {
        id: 'spanish',
        name: { en: 'Spanish', es: 'Español' },
        level: { en: 'Native', es: 'Nativo' },
      },
    ],
    stack: [
      {
        id: 'frontend',
        label: { en: 'Frontend', es: 'Frontend' },
        items: ['Angular 21+', 'TypeScript'],
      },
    ],
  };

  it('resolves the profile, the periods, the bullets, the languages and the stack', () => {
    expect(resolveAbout(about, 'es')).toEqual({
      profile: 'Desarrollador full-stack.',
      experience: [
        {
          id: 'present',
          period: 'Octubre 2023 – presente',
          role: 'Desarrollador y DevOps',
          bullets: ['Homelab sobre hardware reutilizado.'],
        },
      ],
      education: [
        {
          id: 'analista-en-sistemas',
          title: 'Analista en Sistemas',
          period: '2020',
          detail: 'Título en análisis de sistemas.',
        },
        {
          id: 'self-taught',
          title: 'Autodidacta',
          detail: 'Continuo.',
        },
      ],
      languages: [{ id: 'spanish', name: 'Español', level: 'Nativo' }],
      stack: [{ id: 'frontend', label: 'Frontend', items: ['Angular 21+', 'TypeScript'] }],
    });
  });

  it('omits the period of an education line that has none', () => {
    const resolved = resolveAbout(about, 'en');

    expect(resolved.education[0]).toHaveProperty('period', '2020');
    expect(resolved.education[1]).not.toHaveProperty('period');
  });
});
