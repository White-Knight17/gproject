import { showcaseCatalog } from './showcase-catalog';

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

  it('uses G·Project as the brand and G-Music as the first program', () => {
    expect(showcaseCatalog.neutral.brandName).toBe('G·Project');
    expect(showcaseCatalog.neutral.documentTitle).toContain('G·Project');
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
  it('offers the three artboard channels without inventing an address', () => {
    expect(showcaseCatalog.contactChannels.map((channel) => channel.kind)).toEqual([
      'email',
      'code',
      'chat',
    ]);
    expect(
      showcaseCatalog.contactChannels.filter((channel) => channel.href !== '#contact'),
    ).toEqual([]);
  });
});

describe('showcaseCatalog applications', () => {
  it('lists G-Music as the first entry so a second program can join the suite', () => {
    expect(showcaseCatalog.apps).toHaveLength(1);
    expect(showcaseCatalog.apps[0]?.id).toBe('g-music');
    expect(showcaseCatalog.apps[0]?.href.length).toBeGreaterThan(0);
  });
});
