import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

interface TransitionSpy {
  readonly calls: number;
}

/**
 * Installs a `document.startViewTransition` that starts and settles at once, so a
 * navigation driven by the Router completes inside the test. `calls` counts how
 * many transitions the Router asked for.
 */
function stubViewTransition(): TransitionSpy {
  let calls = 0;

  const transition = {
    ready: Promise.resolve(),
    updateCallbackDone: Promise.resolve(),
    finished: Promise.resolve(),
  };

  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    writable: true,
    value: (update: () => unknown) => {
      calls += 1;
      update();
      return transition;
    },
  });

  return {
    get calls(): number {
      return calls;
    },
  };
}

function removeViewTransition(): void {
  delete (document as { startViewTransition?: unknown }).startViewTransition;
}

describe('appConfig', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
    removeViewTransition();
  });

  /**
   * The view-transition feature instance is created once, in `appConfig`, and the
   * Router consumes its `skipInitialTransition` flag on the first navigation it
   * runs. This suite's first navigation therefore plays the role of the cold
   * load, which is why this case runs before the others.
   */
  it('enables the router view transitions and skips the initial navigation', async () => {
    const transition = stubViewTransition();
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/');
    expect(transition.calls).toBe(0);

    await router.navigateByUrl('/about');
    expect(transition.calls).toBe(1);

    await router.navigateByUrl('/apps/next-program');
    expect(transition.calls).toBe(2);

    fixture.destroy();
  });

  it('lands on every route with the transition feature enabled', async () => {
    stubViewTransition();
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    const host = fixture.nativeElement as HTMLElement;

    const tour = [
      { url: '/', final: '/apps/g-music', selector: 'app-app-detail' },
      { url: '/about', final: '/apps/g-music', selector: 'app-app-detail' },
      { url: '/apps/g-music', final: '/apps/g-music', selector: 'app-app-detail' },
    ] as const;

    for (const { url, final, selector } of tour) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(router.url).toBe(final);
      expect(host.querySelector(selector)).not.toBeNull();
      expect(host.querySelectorAll('main').length).toBe(1);
    }

    fixture.destroy();
  });

  it('names the routed page region for the transition, and leaves the shell outside it', async () => {
    stubViewTransition();
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    const host = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = host.querySelector('.page-view');
    expect(page).not.toBeNull();
    // The header, the grain and the footer are siblings of the named page, so a
    // route change cannot move them.
    expect(page?.querySelector('app-app-detail')).not.toBeNull();
    expect(page?.querySelector('app-site-header')).toBeNull();
    expect(page?.querySelector('app-site-footer')).toBeNull();

    fixture.destroy();
  });
});
