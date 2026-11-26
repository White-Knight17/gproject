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

  it('renders the portfolio home at the root route', async () => {
    const { host } = await renderAt('/');

    expect(host.querySelector('app-portfolio-home')).not.toBeNull();
    expect(host.querySelector('main#main')).not.toBeNull();
    expect(host.querySelectorAll('header').length).toBe(1);
    expect(host.querySelectorAll('main').length).toBe(1);
    expect(host.querySelectorAll('footer').length).toBe(1);
  });

  it('serves the preserved G-Music page behind its own route', async () => {
    const { host } = await renderAt('/apps/g-music');

    expect(host.querySelector('app-app-detail')).not.toBeNull();
    expect(host.querySelector('app-hero-emblem svg')).not.toBeNull();
    expect(host.querySelector('app-capability-ladder')).not.toBeNull();
    expect(host.querySelector('app-media-windows')).not.toBeNull();
    expect(host.querySelector('a.back[href="/"]')).not.toBeNull();
  });

  it('redirects an unknown url to the home screen instead of leaving an empty shell', async () => {
    const { router, host } = await renderAt('/nowhere/at/all');

    expect(router.url).toBe('/');
    expect(host.querySelector('app-portfolio-home')).not.toBeNull();
    expect(host.querySelector('app-app-detail')).toBeNull();
  });

  it('never renders the retired "G Desktop" brand on either page', async () => {
    const home = await renderAt('/');

    expect(home.host.textContent).not.toContain('G Desktop');

    const detail = await renderAt('/apps/g-music');

    expect(detail.host.textContent).not.toContain('G Desktop');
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
