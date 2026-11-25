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

    expect(service.t(kicker)).toBe('G·Project · a suite of Linux programs');

    service.toggle();

    expect(service.language()).toBe('es');
    expect(service.t(kicker)).toBe('G·Project · una suite de programas Linux');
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
      '#contact',
      '#contact',
      '#contact',
    ]);
  });

  it('still constructs when storage access throws', () => {
    breakStorage();

    const service = new LanguageService();

    expect(service.language()).toBe('en');
  });
});
