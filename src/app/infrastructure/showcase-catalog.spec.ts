import { OWNER_NAME_PLACEHOLDER, showcaseCatalog } from './showcase-catalog';

function collectLocalizedTexts(
  value: unknown,
  path: string,
  found: { path: string; en: string; es: string }[] = [],
): { path: string; en: string; es: string }[] {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectLocalizedTexts(item, `${path}[${index}]`, found));
    return found;
  }

  if (value === null || typeof value !== 'object') {
    return found;
  }

  const record = value as Record<string, unknown>;

  if (typeof record['en'] === 'string' && typeof record['es'] === 'string') {
    found.push({ path, en: record['en'], es: record['es'] });
    return found;
  }

  for (const [key, child] of Object.entries(record)) {
    collectLocalizedTexts(child, `${path}.${key}`, found);
  }

  return found;
}

function collectStrings(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') {
    found.push(value);
    return found;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectStrings(item, found));
    return found;
  }

  if (value === null || typeof value !== 'object') {
    return found;
  }

  for (const child of Object.values(value as Record<string, unknown>)) {
    collectStrings(child, found);
  }

  return found;
}

describe('showcaseCatalog copy', () => {
  const localized = collectLocalizedTexts(showcaseCatalog, 'catalog');

  it('is a bilingual catalog, not a sample', () => {
    expect(localized.length).toBeGreaterThanOrEqual(100);
  });

  it('has both languages filled in for every localized string', () => {
    const empty = localized
      .filter((entry) => entry.en.trim().length === 0 || entry.es.trim().length === 0)
      .map((entry) => entry.path);

    expect(empty).toEqual([]);
  });

  it('never presents G Desktop as the brand', () => {
    const offenders = collectStrings(showcaseCatalog).filter((text) => text.includes('G Desktop'));

    expect(offenders).toEqual([]);
  });

  it('uses G·Production as the brand and G-Music as the first program', () => {
    expect(showcaseCatalog.neutral.brandName).toBe('G·Production');
    expect(showcaseCatalog.neutral.documentTitle).toContain('G·Production');
    expect(showcaseCatalog.apps[0]?.name).toBe('G-Music');
    expect(showcaseCatalog.neutral.languageToggle).toBe('EN / ES');
  });
});

describe('showcaseCatalog spec sheet', () => {
  it('lists the eight specimen rows of the artboard', () => {
    expect(showcaseCatalog.specRows).toHaveLength(8);
    expect(showcaseCatalog.specRows.map((row) => row.label.en)).toEqual([
      'Platform',
      'Shell',
      'Core',
      'Interface',
      'Audio',
      'Library',
      'Themes',
      'Version',
    ]);
  });
});

describe('showcaseCatalog capabilities', () => {
  it('carries the ten numbered capabilities of the programme', () => {
    expect(showcaseCatalog.capabilities).toHaveLength(10);
    expect(showcaseCatalog.capabilities.map((capability) => capability.act)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it('gives every capability a unique id', () => {
    const ids = showcaseCatalog.capabilities.map((capability) => capability.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('backs every capability with a non-empty source file', () => {
    const missing = showcaseCatalog.capabilities
      .filter((capability) => capability.source.trim().length === 0)
      .map((capability) => capability.id);

    expect(missing).toEqual([]);
  });

  it('resolves every capability title and body in both languages', () => {
    const missing = showcaseCatalog.capabilities
      .filter(
        (capability) =>
          capability.title.en.trim().length === 0 ||
          capability.title.es.trim().length === 0 ||
          capability.body.en.trim().length === 0 ||
          capability.body.es.trim().length === 0 ||
          capability.tag.en.trim().length === 0 ||
          capability.tag.es.trim().length === 0,
      )
      .map((capability) => capability.id);

    expect(missing).toEqual([]);
  });
});

describe('showcaseCatalog roadmap', () => {
  it('presents the three acts in order with their states', () => {
    expect(showcaseCatalog.roadmapActs.map((act) => act.act)).toEqual([1, 2, 3]);
    expect(showcaseCatalog.roadmapActs.map((act) => act.state)).toEqual([
      'shipped',
      'in-progress',
      'planned',
    ]);
  });

  it('gives every act a unique id, a source and at least one item', () => {
    const ids = showcaseCatalog.roadmapActs.map((act) => act.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(showcaseCatalog.roadmapActs.filter((act) => act.source.trim().length === 0)).toEqual([]);
    expect(showcaseCatalog.roadmapActs.filter((act) => act.items.length === 0)).toEqual([]);
  });
});

describe('showcaseCatalog media slots', () => {
  it('reserves one recording and two stills', () => {
    expect(showcaseCatalog.mediaSlots).toHaveLength(3);
    expect(showcaseCatalog.mediaSlots.filter((slot) => slot.kind === 'video')).toHaveLength(1);
    expect(showcaseCatalog.mediaSlots.filter((slot) => slot.kind === 'image')).toHaveLength(2);
  });

  it('keeps every slot honest: pending or in capture, never a fake asset', () => {
    const states = showcaseCatalog.mediaSlots.map((slot) => slot.status);

    expect(states).toEqual(['in-capture', 'pending', 'pending']);
  });

  it('gives every slot a unique id', () => {
    const ids = showcaseCatalog.mediaSlots.map((slot) => slot.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('showcaseCatalog contact channels', () => {
  it('publishes the owner email as the only live channel', () => {
    expect(showcaseCatalog.contactChannels.map((channel) => channel.kind)).toEqual([
      'email',
      'code',
      'chat',
    ]);

    const email = showcaseCatalog.contactChannels.find((channel) => channel.kind === 'email');

    expect(email?.href).toBe('mailto:germangiorgio1998@gmail.com');
  });

  it('keeps the two channels the owner has not supplied on the in-page anchor', () => {
    const pending = showcaseCatalog.contactChannels.filter((channel) => channel.kind !== 'email');

    expect(pending.length).toBe(2);
    expect(pending.filter((channel) => channel.href !== '#contact')).toEqual([]);
  });

  it('names no other address: no profile, no second mail, no place', () => {
    const strings = collectStrings(showcaseCatalog).join('\n');

    expect(strings).not.toContain('github.com');
    expect(strings).not.toContain('http://');
    expect(strings).not.toContain('https://');
    expect(strings).not.toMatch(/\b(located in|based in|ubicad[oa] en)\b/i);
  });
});

describe('showcaseCatalog applications', () => {
  it('lists G-Music as the first entry so a second program can join the suite', () => {
    expect(showcaseCatalog.apps).toHaveLength(1);
    expect(showcaseCatalog.apps[0]?.id).toBe('g-music');
    expect(showcaseCatalog.apps[0]?.href.length).toBeGreaterThan(0);
  });
});

describe('showcaseCatalog portfolio', () => {
  const portfolio = showcaseCatalog.portfolio;

  it('keeps the owner identity an explicit placeholder, never an invented name', () => {
    expect(portfolio.ownerDisplayName).toBe(OWNER_NAME_PLACEHOLDER);
    expect(portfolio.ownerDisplayName.trim().length).toBeGreaterThan(0);
  });

  it('lists G-Music first and exactly one future program, marked planned', () => {
    expect(portfolio.apps[0]?.slug).toBe('g-music');
    expect(portfolio.apps[0]?.status).toBe('shipping');
    expect(portfolio.apps[0]?.hasPage).toBe(true);

    const planned = portfolio.apps.filter((app) => app.status === 'planned');

    expect(planned).toHaveLength(1);
    expect(planned[0]?.hasPage).toBe(false);
    expect(planned[0]?.name.en).toContain('Next program');
  });

  it('gives every program a unique slug, a blurb, a status and a reserved image slot', () => {
    const slugs = portfolio.apps.map((app) => app.slug);
    const slots = portfolio.apps.map((app) => app.imageSlotId);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(slots).size).toBe(slots.length);

    for (const app of portfolio.apps) {
      expect(app.blurb.en.trim().length).toBeGreaterThan(0);
      expect(app.blurb.es.trim().length).toBeGreaterThan(0);
      expect(app.name.es.trim().length).toBeGreaterThan(0);
      expect(app.imageSlotId.trim().length).toBeGreaterThan(0);
    }
  });

  it('publishes contributions and a cafecito entry with placeholder anchors only', () => {
    expect(portfolio.contributions.length).toBeGreaterThan(0);

    for (const entry of [...portfolio.contributions, portfolio.cafecito]) {
      expect(entry.href.startsWith('#')).toBe(true);
      expect(entry.href).not.toContain('http');
      expect(entry.title.en.trim().length).toBeGreaterThan(0);
      expect(entry.title.es.trim().length).toBeGreaterThan(0);
      expect(entry.action.en.trim().length).toBeGreaterThan(0);
    }
  });

  it('states the owner-supplies note in both languages', () => {
    const note = showcaseCatalog.strings.portfolio.ownerSupplies;

    expect(note.en.trim().length).toBeGreaterThan(0);
    expect(note.es.trim().length).toBeGreaterThan(0);
    expect(note.en).not.toBe(note.es);
  });
});

describe('showcaseCatalog capability families', () => {
  const families = showcaseCatalog.portfolio.capabilitiesOverview;

  it('states the four families of the profile, in order', () => {
    expect(families.map((family) => family.id)).toEqual([
      'architecture-backend',
      'devops-infrastructure',
      'frontend',
      'ai-solutions',
    ]);
  });

  it('gives every family a title, a summary, evidence and the work behind it, in both idioms', () => {
    for (const family of families) {
      expect(family.title.en.trim().length).toBeGreaterThan(0);
      expect(family.title.es.trim().length).toBeGreaterThan(0);
      expect(family.summary.en.trim().length).toBeGreaterThan(0);
      expect(family.summary.es.trim().length).toBeGreaterThan(0);
      expect(family.evidence.en.trim().length).toBeGreaterThan(0);
      expect(family.evidence.es.trim().length).toBeGreaterThan(0);
      expect(family.evidenceSource.trim().length).toBeGreaterThan(0);
      expect(family.summary.en).not.toBe(family.summary.es);
    }
  });

  it('publishes exactly the technologies the profile establishes, adding none', () => {
    expect(families[0]?.technologies).toEqual([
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
    ]);

    expect(families[1]?.technologies).toEqual([
      'Docker',
      'Docker Compose',
      'Kubernetes',
      'GitHub Actions',
      'CI/CD',
      'n8n',
      'Ubuntu Server',
      'Arch Linux',
      'On-premise homelab',
    ]);

    expect(families[2]?.technologies).toEqual([
      'Angular 21+',
      'TypeScript',
      'Tailwind CSS v4',
      'SCSS',
      'Server-side rendering',
      'Angular Material',
      'GSAP',
    ]);

    expect(families[3]?.technologies).toEqual([
      'AI agents',
      'Custom skills',
      'Prompt engineering',
      'Model Context Protocol',
      'LLM APIs (OpenAI, Claude)',
      'Self-built evaluation harness',
    ]);
  });

  it('points the infrastructure evidence at the homelab, never at a cloud account', () => {
    const infrastructure = families.find((family) => family.id === 'devops-infrastructure');

    expect(infrastructure?.evidence.en).toContain('Intel i3');
    expect(infrastructure?.evidence.en).toContain('Forgejo');
    expect(infrastructure?.evidence.en).toContain('Navidrome');
    expect(infrastructure?.evidence.es).toContain('Intel i3');
  });
});

describe('showcaseCatalog other work', () => {
  const work = showcaseCatalog.portfolio.otherWork;

  it('lists the four projects of the profile, in order', () => {
    expect(work.map((entry) => entry.id)).toEqual([
      'centaurus-bot',
      'cyclop-bot',
      'perfil-gg',
      'homelab',
    ]);
    expect(work.map((entry) => entry.title)).toEqual([
      'Centaurus Bot',
      'Cyclop-Bot',
      'Perfil-GG',
      'Homelab',
    ]);
  });

  it('gives every entry a summary, a non-empty stack and a note saying what it demonstrates', () => {
    for (const entry of work) {
      expect(entry.summary.en.trim().length).toBeGreaterThan(0);
      expect(entry.summary.es.trim().length).toBeGreaterThan(0);
      expect(entry.stack.length).toBeGreaterThan(0);
      expect(entry.note.en.trim().length).toBeGreaterThan(0);
      expect(entry.note.es.trim().length).toBeGreaterThan(0);
    }
  });

  it('invents no participation metric and no date', () => {
    const strings = ([] as string[]).concat(
      ...work.map((entry) => [
        entry.summary.en,
        entry.summary.es,
        entry.note.en,
        entry.note.es,
        ...entry.stack,
      ]),
    ).join('\n');

    expect(strings).not.toMatch(/\d+\s*(stars?|downloads?|users?|estrellas?|descargas?|usuarios?)/i);
    expect(strings).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('keeps the GitHub Actions pipeline a technology, never a profile address', () => {
    const stacks = work.flatMap((entry) => entry.stack);

    expect(stacks).toContain('GitHub Actions');
    expect(stacks.filter((item) => item.includes('github.com'))).toEqual([]);
  });
});

describe('showcaseCatalog about profile', () => {
  const about = showcaseCatalog.portfolio.about;

  it('states a profile paragraph in both languages', () => {
    expect(about.profile.en.trim().length).toBeGreaterThan(0);
    expect(about.profile.es.trim().length).toBeGreaterThan(0);
  });

  it('carries the two experience periods with their roles and bullets', () => {
    expect(about.experience.map((entry) => entry.id)).toEqual(['present', 'before-2023']);
    expect(about.experience[0]?.period.en).toBe('October 2023 – present');
    expect(about.experience[1]?.period.en).toBe('Before October 2023');

    for (const entry of about.experience) {
      expect(entry.role.en.trim().length).toBeGreaterThan(0);
      expect(entry.role.es.trim().length).toBeGreaterThan(0);
      expect(entry.bullets.length).toBeGreaterThan(0);

      for (const bullet of entry.bullets) {
        expect(bullet.en.trim().length).toBeGreaterThan(0);
        expect(bullet.es.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('places the homelab, the AI work, Centaurus, Cyclop-Bot and Perfil-GG in the current period', () => {
    const current = about.experience[0]?.bullets.map((bullet) => bullet.en).join(' ') ?? '';

    for (const work of ['homelab', 'AI', 'Centaurus Bot', 'Cyclop-Bot', 'Perfil-GG']) {
      expect(current).toContain(work);
    }
  });

  it('states the education lines and the languages of the profile', () => {
    expect(about.education.map((entry) => entry.id)).toEqual([
      'analista-en-sistemas',
      'testing-and-ai',
      'self-taught',
    ]);
    expect(about.education[0]?.title.en).toBe('Analista en Sistemas');
    expect(about.education[0]?.period?.en).toBe('2020');
    expect(about.education[1]?.title.en).toContain('Testing and AI-assisted development');

    expect(about.languages.map((entry) => entry.id)).toEqual(['spanish', 'english']);
    expect(about.languages[0]?.level.en).toBe('Native');
    expect(about.languages[1]?.level.en).toBe('Technical reading and translation');
  });

  it('groups the complete stack: one group per family plus testing, tools and methods', () => {
    const families = showcaseCatalog.portfolio.capabilitiesOverview;
    const stack = about.stack;

    expect(stack.length).toBe(7);
    expect(stack.slice(4).map((group) => group.id)).toEqual(['testing', 'tools', 'methods']);
    expect(stack.slice(0, 4).map((group) => group.items)).toEqual(
      families.map((family) => [...family.technologies]),
    );
    expect(stack.slice(0, 4).map((group) => group.label)).toEqual(
      families.map((family) => family.title),
    );
    expect(stack[4]?.items.length).toBeGreaterThan(0);
    expect(stack[4]?.label.en.trim().length).toBeGreaterThan(0);
    expect(stack[4]?.label.es.trim().length).toBeGreaterThan(0);
  });
});

describe('showcaseCatalog ecosystem', () => {
  const ecosystem = showcaseCatalog.portfolio.ecosystem;

  it('maps the real ecosystem: the house at the centre and three groups of real work', () => {
    expect(ecosystem.center.name.en).toBe('G·Production');
    expect(ecosystem.groups.map((group) => group.id)).toEqual([
      'applications',
      'infrastructure',
      'automation-ai',
    ]);
    expect(
      ecosystem.groups.flatMap((group) => group.nodes.map((node) => node.name.en)),
    ).toEqual([
      'G-Music',
      'Forgejo',
      'Nextcloud',
      'Navidrome',
      'Taskview',
      'n8n',
      'Centaurus Bot',
      'Cyclop-Bot',
      'AI workflows',
    ]);
  });

  it('translates the group labels and the generic node, and keeps proper names as they are', () => {
    for (const group of ecosystem.groups) {
      expect(group.label.en.trim().length).toBeGreaterThan(0);
      expect(group.label.es.trim().length).toBeGreaterThan(0);
      expect(group.label.en).not.toBe(group.label.es);
    }

    for (const name of ['G·Production', 'G-Music', 'Forgejo', 'n8n', 'Cyclop-Bot']) {
      const node = [ecosystem.center, ...ecosystem.groups.flatMap((group) => group.nodes)].find(
        (entry) => entry.name.en === name,
      );

      expect(node, `no node named ${name}`).toBeDefined();
      expect(node?.name.es).toBe(name);
    }

    expect(ecosystem.groups[2]?.nodes[2]?.name.es).not.toBe('AI workflows');
  });

  it('gives every node a unique id', () => {
    const ids = [ecosystem.center, ...ecosystem.groups.flatMap((group) => group.nodes)].map(
      (node) => node.id,
    );

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('states the ecosystem heading in both languages', () => {
    const copy = showcaseCatalog.strings.portfolio.ecosystem;

    for (const text of [copy.kicker, copy.title, copy.titleEmphasis, copy.intro]) {
      expect(text.en.trim().length).toBeGreaterThan(0);
      expect(text.es.trim().length).toBeGreaterThan(0);
      expect(text.en).not.toBe(text.es);
    }
  });
});

describe('showcaseCatalog positioning', () => {
  it('presents the owner as a full-stack developer and DevOps engineer', () => {
    expect(showcaseCatalog.strings.portfolio.role.en).toBe('Full-Stack Developer & DevOps');
    expect(showcaseCatalog.strings.portfolio.role.es).toBe('Desarrollador Full-Stack & DevOps');
  });

  it('keeps the owner display name exactly as the placeholder constant', () => {
    expect(showcaseCatalog.portfolio.ownerDisplayName).toBe(OWNER_NAME_PLACEHOLDER);
  });
});
