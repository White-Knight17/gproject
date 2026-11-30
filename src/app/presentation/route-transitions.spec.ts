import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from '../app';
import { routes } from '../app.routes';

const NAME_PROPERTY = 'view-transition-name';

/**
 * The shell-level half of the transition contract: which names a document
 * actually carries, route by route.
 *
 * jsdom cannot compute a view transition (there is no pseudo-element tree and no
 * `document.startViewTransition`), so these tests read the names the components
 * publish as inline styles — the input the browser turns into snapshots — and
 * prove the document never names two elements the same. `view-transition-names.spec.ts`
 * covers the other half, the document-level rules that animate those names.
 */
describe('route transitions', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.lang = 'en';
  });

  async function render(url: string): Promise<HTMLElement> {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  function transitionNamesIn(host: HTMLElement): string[] {
    return Array.from(host.querySelectorAll<HTMLElement>('*'))
      .map((element) => element.style.getPropertyValue(NAME_PROPERTY))
      .filter((name) => name !== '');
  }

  it('never names two elements of one document the same, on any route', async () => {
    for (const url of ['/', '/about', '/apps/g-music', '/apps/does-not-exist']) {
      const names = transitionNamesIn(await render(url));

      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('gives the home card and the program hero the same name, so one becomes the other', async () => {
    const home = transitionNamesIn(await render('/'));
    const program = transitionNamesIn(await render('/apps/g-music'));

    expect(home).toContain('app-g-music');
    expect(program).toContain('app-g-music');
    expect(home.filter((name) => name.startsWith('app-'))).toEqual(['app-g-music']);
    expect(program.filter((name) => name.startsWith('app-'))).toEqual(['app-g-music']);
  });

  it('names nothing at all under reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    expect(transitionNamesIn(await render('/'))).toEqual([]);
    expect(transitionNamesIn(await render('/apps/g-music'))).toEqual([]);
  });

  it('names nothing at all in the explicit still state', async () => {
    document.documentElement.setAttribute('data-motion', 'still');

    expect(transitionNamesIn(await render('/'))).toEqual([]);
    expect(transitionNamesIn(await render('/apps/g-music'))).toEqual([]);
  });

  it('keeps the curtain outside the routed page, so it can sweep while the page turns', async () => {
    const host = await render('/');

    expect(host.querySelector('.curtain')).not.toBeNull();
    expect(host.querySelector('.page-view .curtain')).toBeNull();
    expect(host.querySelector('.curtain')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('lands on the program page and back home with no View Transitions API at all', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('app-applications-index')).not.toBeNull();

    await router.navigateByUrl('/apps/g-music');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(host.querySelector('app-capability-ladder')).not.toBeNull();
    expect(host.querySelector('app-applications-index')).toBeNull();

    await router.navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(host.querySelector('app-applications-index')).not.toBeNull();
    expect(host.querySelector('app-capability-ladder')).toBeNull();
  });
});
