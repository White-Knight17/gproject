import { STORAGE_KEYS } from './browser';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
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
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    if (savedStorage !== undefined) {
      Object.defineProperty(globalThis, 'localStorage', savedStorage);
      savedStorage = undefined;
    }
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('persists and reads the theme under the key the pre-paint script uses', () => {
    expect(STORAGE_KEYS.theme).toBe('gproject.theme');
  });

  it('starts dark when nothing is stored', () => {
    const service = new ThemeService();

    expect(service.theme()).toBe('dark');
    expect(service.isLight()).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('toggles to light, persists it and paints the document element', () => {
    const service = new ThemeService();

    service.toggle();

    expect(service.theme()).toBe('light');
    expect(service.isLight()).toBe(true);
    expect(localStorage.getItem('gproject.theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('toggles back to dark and persists the change', () => {
    const service = new ThemeService();
    service.setTheme('light');

    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem('gproject.theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('honours a persisted light theme on construction', () => {
    localStorage.setItem('gproject.theme', 'light');

    const service = new ThemeService();

    expect(service.theme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('ignores a stored value that is not a theme', () => {
    localStorage.setItem('gproject.theme', 'midnight');

    const service = new ThemeService();

    expect(service.theme()).toBe('dark');
  });

  it('still constructs when storage access throws', () => {
    breakStorage();

    const service = new ThemeService();

    expect(service.theme()).toBe('dark');
  });

  it('does not throw when toggling with storage disabled', () => {
    breakStorage();
    const service = new ThemeService();

    expect(() => service.toggle()).not.toThrow();
    expect(service.theme()).toBe('light');
  });
});
