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

  describe('reveal circle', () => {
    let staged: ReturnType<typeof vi.fn> | undefined;

    function stubViewTransition(): ReturnType<typeof vi.fn> {
      const spy = vi.fn((update: () => void) => {
        update();
        return {};
      });
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: spy,
      });
      staged = spy;
      return spy;
    }

    afterEach(() => {
      if (staged !== undefined) {
        delete (document as { startViewTransition?: unknown }).startViewTransition;
        staged = undefined;
      }
      for (const property of [
        '--theme-reveal-x',
        '--theme-reveal-y',
        '--theme-reveal-radius',
        '--theme-reveal-animation',
        '--page-in',
        '--page-out',
      ]) {
        document.documentElement.style.removeProperty(property);
      }
    });

    it('keeps the theme circle and the route transition from animating together', async () => {
      let finish: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });

      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: (update: () => void) => {
          update();
          return { finished };
        },
      });

      const service = new ThemeService();

      service.toggle({ x: 10, y: 10 });

      const style = document.documentElement.style;
      expect(style.getPropertyValue('--theme-reveal-animation')).toBe('theme-reveal');
      expect(style.getPropertyValue('--page-in')).toBe('none');
      expect(style.getPropertyValue('--page-out')).toBe('none');

      finish();
      await finished;
      await Promise.resolve();

      expect(style.getPropertyValue('--theme-reveal-animation')).toBe('');
      expect(style.getPropertyValue('--page-in')).toBe('');
      expect(style.getPropertyValue('--page-out')).toBe('');
    });

    it('plays the change through the view transition when the platform offers it', () => {
      const spy = stubViewTransition();
      const service = new ThemeService();

      service.toggle({ x: 120, y: 40 });

      expect(spy).toHaveBeenCalledTimes(1);
      expect(service.theme()).toBe('light');
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('stages the circle centre and a radius that reaches the farthest corner', () => {
      // The geometry is staged for the snapshot and released when the circle
      // settles, so it is observed while the transition is still open.
      const finished = new Promise<void>(() => undefined);
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: (update: () => void) => {
          update();
          return { finished };
        },
      });

      const service = new ThemeService();

      service.toggle({ x: 120, y: 40 });

      const style = document.documentElement.style;
      expect(style.getPropertyValue('--theme-reveal-x')).toBe('120px');
      expect(style.getPropertyValue('--theme-reveal-y')).toBe('40px');

      const radius = Number.parseFloat(style.getPropertyValue('--theme-reveal-radius'));
      expect(radius).toBeGreaterThanOrEqual(
        Math.max(window.innerWidth - 120, window.innerHeight - 40),
      );
    });

    it('switches instantly when motion is reduced, without a view transition', () => {
      const spy = stubViewTransition();
      // jsdom does not ship matchMedia, so it is defined and removed around the case
      // instead of spied on; the service tolerates its absence.
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: () => ({ matches: true }) as MediaQueryList,
      });

      try {
        const service = new ThemeService();

        service.toggle({ x: 10, y: 10 });

        expect(spy).not.toHaveBeenCalled();
        expect(service.theme()).toBe('light');
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      } finally {
        delete (window as { matchMedia?: unknown }).matchMedia;
      }
    });

    it('does nothing when the requested theme is already active', () => {
      const spy = stubViewTransition();
      const service = new ThemeService();

      service.setTheme('dark');

      expect(spy).not.toHaveBeenCalled();
      expect(service.theme()).toBe('dark');
    });

    it('ignores a second request while a circle is still open', async () => {
      let finish: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const spy = vi.fn((update: () => void) => {
        update();
        return { finished };
      });
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: spy,
      });

      const service = new ThemeService();

      service.toggle({ x: 10, y: 10 });
      service.toggle({ x: 10, y: 10 });

      expect(spy).toHaveBeenCalledTimes(1);
      expect(service.theme()).toBe('light');

      // The guard is released with the circle, so the next click works again.
      finish();
      await finished;
      await Promise.resolve();

      service.toggle({ x: 10, y: 10 });

      expect(spy).toHaveBeenCalledTimes(2);
      expect(service.theme()).toBe('dark');
    });

    it('clears the circle geometry and both transition surfaces once it settles', async () => {
      let finish: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: (update: () => void) => {
          update();
          return { finished };
        },
      });

      const service = new ThemeService();

      service.toggle({ x: 30, y: 60 });

      const style = document.documentElement.style;
      expect(style.getPropertyValue('--theme-reveal-x')).toBe('30px');

      finish();
      await finished;
      await Promise.resolve();

      for (const property of [
        '--theme-reveal-x',
        '--theme-reveal-y',
        '--theme-reveal-radius',
        '--theme-reveal-animation',
        '--page-in',
        '--page-out',
      ]) {
        expect(style.getPropertyValue(property)).toBe('');
      }
    });

    it('clears everything when the platform hands back no promise at all', () => {
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: (update: () => void) => {
          update();
          return undefined;
        },
      });

      const service = new ThemeService();

      service.toggle({ x: 8, y: 9 });

      const style = document.documentElement.style;
      for (const property of [
        '--theme-reveal-x',
        '--theme-reveal-y',
        '--theme-reveal-radius',
        '--theme-reveal-animation',
        '--page-in',
        '--page-out',
      ]) {
        expect(style.getPropertyValue(property)).toBe('');
      }

      // Nothing is left armed, so the next navigation still turns the page.
      expect(service.theme()).toBe('light');
    });

    it('clears everything when the transition rejects, including a rejected `ready`', async () => {
      const failure = new Error('transition refused');
      let rejectReady: (error: Error) => void = () => undefined;
      const ready = new Promise<void>((_resolve, reject) => {
        rejectReady = reject;
      });
      // A `finished` that never settles: only the rejected `ready` can release the
      // properties here, which is exactly the platform failure this guards.
      const finished = new Promise<void>(() => undefined);

      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: (update: () => void) => {
          update();
          return { ready, finished };
        },
      });

      const service = new ThemeService();

      service.toggle({ x: 4, y: 5 });

      const style = document.documentElement.style;
      expect(style.getPropertyValue('--theme-reveal-animation')).toBe('theme-reveal');

      rejectReady(failure);
      await ready.catch(() => undefined);
      await Promise.resolve();

      for (const property of [
        '--theme-reveal-x',
        '--theme-reveal-y',
        '--theme-reveal-radius',
        '--theme-reveal-animation',
        '--page-in',
        '--page-out',
      ]) {
        expect(style.getPropertyValue(property)).toBe('');
      }
    });
  });
});
