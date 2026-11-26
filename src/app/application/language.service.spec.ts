import { STORAGE_KEYS } from './browser';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let savedStorage: PropertyDescriptor | undefined;

  function breakStorage(): void {
    savedStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get(): never {
        throw new Error('storage denied');
      },
    });
  }

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    if (savedStorage !== undefined) {
      Object.defineProperty(globalThis, 'localStorage', savedStorage);
      savedStorage = undefined;
    }
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('persists and reads the language under the key the pre-paint script uses', () => {
    expect(STORAGE_KEYS.language).toBe('gproject.lang');
  });

  it('starts in English when nothing is stored', () => {
    const service = new LanguageService();

    expect(service.language()).toBe('en');
    expect(service.isSpanish()).toBe(false);
    expect(document.documentElement.lang).toBe('en');
  });

  it('resolves copy through t(), switching to Spanish on toggle', () => {
    const service = new LanguageService();
    const kicker = service.catalog.strings.hero.kicker;

    expect(service.t(kicker)).toBe('G·Production · a suite of Linux programs');

    service.toggle();

    expect(service.language()).toBe('es');
    expect(service.t(kicker)).toBe('G·Production · una suite de programas Linux');
  });

  it('persists the toggle and paints the document language', () => {
    const service = new LanguageService();

    service.toggle();

    expect(localStorage.getItem('gproject.lang')).toBe('es');
    expect(document.documentElement.lang).toBe('es');
    expect(service.isSpanish()).toBe(true);
  });

  it('honours a persisted Spanish selection on construction', () => {
    localStorage.setItem('gproject.lang', 'es');

    const service = new LanguageService();

    expect(service.language()).toBe('es');
    expect(document.documentElement.lang).toBe('es');
  });

  it('ignores a stored value that is not a language', () => {
    localStorage.setItem('gproject.lang', 'fr');

    const service = new LanguageService();

    expect(service.language()).toBe('en');
  });

  it('resolves the capability ladder through the language signal', () => {
    const service = new LanguageService();

    expect(service.capabilities()[0]?.title).toBe('Library, read by itself');
    expect(service.capabilities()).toHaveLength(10);

    service.setLanguage('es');

    expect(service.capabilities()[0]?.title).toBe('Biblioteca que se lee sola');
    expect(service.specRows()[0]?.label).toBe('Plataforma');
    expect(service.roadmapActs()[0]?.title).toBe('Publicado en la 3.0');
    expect(service.mediaSlots()[0]?.title).toBe('Grabación de pantalla');
    expect(service.contactChannels()[0]?.action).toBe('Escribime');
    expect(service.apps()[0]?.tagline).toBe(
      'Reproductor nativo de Linux: carpetas, etiquetas, tu propio dispositivo de audio.',
    );
  });

  it('keeps the technical fields of the roadmap when the language changes', () => {
    const service = new LanguageService();

    service.setLanguage('es');

    expect(service.roadmapActs().map((act) => act.source)).toEqual([
      'CHANGELOG.md · v3.0.0',
      'odd/tasks/',
      'docs/ROADMAP.md',
    ]);
    expect(service.contactChannels().map((channel) => channel.href)).toEqual([
      'mailto:germangiorgio1998@gmail.com',
      '#contact',
      '#contact',
    ]);
  });

  it('resolves the profile blocks through the same language signal', () => {
    const service = new LanguageService();

    expect(service.capabilityFamilies()).toHaveLength(4);
    expect(service.otherWork()).toHaveLength(4);
    expect(service.about().stack).toHaveLength(7);
    expect(service.about().experience[0]?.period).toBe('October 2023 – present');

    service.setLanguage('es');

    expect(service.capabilityFamilies()[0]?.title).toBe('Arquitectura y backend');
    expect(service.capabilityFamilies()[0]?.technologies[0]).toBe('Clean Architecture');
    expect(service.otherWork()[0]?.summary).toContain('notificaciones');
    expect(service.about().experience[0]?.period).toBe('Octubre 2023 – presente');
    expect(service.about().languages[1]?.level).toBe('Lectura técnica y traducción');
    expect(service.catalog.strings.aboutPage.experienceLabel.es).toBe('Experiencia');
  });

  it('still constructs when storage access throws', () => {
    breakStorage();

    const service = new LanguageService();

    expect(service.language()).toBe('en');
  });
});

describe('LanguageService portfolio', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  it('resolves the applications index, its chips and the support sections through the language', () => {
    const service = new LanguageService();
    const statuses = service.catalog.strings.portfolio.statuses;

    expect(service.portfolioApps()[0]?.statusLabel).toBe(statuses.shipping.en);
    expect(service.contributions()[0]?.title).toBe(
      service.catalog.portfolio.contributions[0]?.title.en,
    );
    expect(service.cafecito().action).toBe(service.catalog.portfolio.cafecito.action.en);

    service.setLanguage('es');

    expect(service.portfolioApps()[0]?.statusLabel).toBe(statuses.shipping.es);
    expect(service.contributions()[0]?.title).toBe(
      service.catalog.portfolio.contributions[0]?.title.es,
    );
    expect(service.cafecito().action).toBe(service.catalog.portfolio.cafecito.action.es);
  });

  it('derives each card route from the slug, so a new program is a catalog entry', () => {
    const service = new LanguageService();

    expect(service.portfolioApps().map((app) => app.href)).toEqual(
      service.catalog.portfolio.apps.map((app) => `/apps/${app.slug}`),
    );
  });
});
