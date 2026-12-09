import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App shell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  async function renderAt(url: string): Promise<{
    router: Router;
    fixture: ReturnType<typeof TestBed.createComponent<App>>;
    host: HTMLElement;
  }> {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();

    return { router, fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('frames the routed page with the grain, the skip link, the header and the footer', async () => {
    const { host } = await renderAt('/');

    expect(host.querySelector('svg.grain')).not.toBeNull();
    expect(host.querySelector('.ground')).not.toBeNull();
    expect(host.querySelector('a.skip[href="#main"]')).not.toBeNull();
    expect(host.querySelector('app-site-header header')).not.toBeNull();
    expect(host.querySelector('app-site-footer footer')).not.toBeNull();
    expect(host.querySelector('router-outlet')).not.toBeNull();
  });

  it('redirects the root to the G-Music panel while the ecosystem is not ready to present', async () => {
    const { router, host } = await renderAt('/');

    expect(router.url).toBe('/apps/g-music');
    expect(host.querySelector('app-app-detail')).not.toBeNull();
    expect(host.querySelector('app-portfolio-home')).toBeNull();
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelectorAll('main').length).toBe(1);
  });

  it('serves the preserved G-Music page behind its own route', async () => {
    const { host } = await renderAt('/apps/g-music');

    expect(host.querySelector('app-app-detail')).not.toBeNull();
    expect(host.querySelector('app-hero-emblem svg')).not.toBeNull();
    expect(host.querySelector('app-capability-ladder')).toBeNull();
    expect(host.querySelector('app-media-windows')).toBeNull();
    expect(host.querySelector('app-feature-strip')).not.toBeNull();
    expect(host.querySelector('app-download-cards')).not.toBeNull();
    expect(host.querySelector('app-app-suite')).toBeNull();
  });

  it('redirects the profile route to the G-Music panel for now, keeping the page in the tree', async () => {
    const { router, host } = await renderAt('/about');

    expect(router.url).toBe('/apps/g-music');
    expect(host.querySelector('app-about-page')).toBeNull();
    expect(host.querySelector('app-portfolio-home')).toBeNull();
    expect(host.querySelectorAll('main').length).toBe(1);
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelectorAll('h1').length).toBe(1);
  });

  it('reaches the G-Music player link from the shell header of every route', async () => {
    for (const url of ['/', '/about', '/apps/g-music']) {
      const { host } = await renderAt(url);

      expect(host.querySelector('app-site-header a[href="/apps/g-music"]')).not.toBeNull();
    }
  });

  it('redirects an unknown url to the G-Music panel instead of leaving an empty shell', async () => {
    const { router, host } = await renderAt('/nowhere/at/all');

    expect(router.url).toBe('/apps/g-music');
    expect(host.querySelector('app-app-detail')).not.toBeNull();
    expect(host.querySelector('app-portfolio-home')).toBeNull();
  });

  it('never renders the retired "G Desktop" brand on any page', async () => {
    for (const url of ['/', '/about', '/apps/g-music']) {
      const { host } = await renderAt(url);

      expect(host.textContent).not.toContain('G Desktop');
    }
  });

  it('keeps GitHub and the location off every page: no profile URL, no place claimed', async () => {
    for (const url of ['/', '/about', '/apps/g-music']) {
      const { host } = await renderAt(url);
      const text = host.textContent ?? '';
      const external = Array.from(host.querySelectorAll('a[href]'))
        .map((anchor) => anchor.getAttribute('href') ?? '')
        .filter((href) => !href.startsWith('#') && !href.startsWith('/'));

      expect(text).not.toContain('github.com');
      expect(text).not.toMatch(/\b(located in|based in|ubicad[oa] en)\b/i);
      // The owner email is the only external address any page may publish.
      expect(external.filter((href) => href !== 'mailto:germangiorgio1998@gmail.com')).toEqual([]);
    }
  });

  it('announces the document language once, from the shared services', async () => {
    const { fixture, host } = await renderAt('/');
    const languageButton = Array.from(host.querySelectorAll('button')).find((button) =>
      (button.textContent ?? '').includes('EN / ES'),
    );

    expect(languageButton).toBeDefined();

    languageButton?.click();
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('es');
  });
});
