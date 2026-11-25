import {
  resolveApps,
  resolveCapabilities,
  resolveContactChannels,
  resolveMediaSlots,
  resolveRoadmapActs,
  resolveSpecRows,
} from './resolvers';
import type {
  AppSummary,
  Capability,
  ContactChannel,
  MediaSlot,
  RoadmapAct,
  SpecRow,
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
