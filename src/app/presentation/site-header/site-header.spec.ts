import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import { SiteHeader } from './site-header';

function buttonsIn(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll('button'));
}

function buttonLabelled(host: HTMLElement, text: string): HTMLButtonElement {
  const found = buttonsIn(host).find((button) => (button.textContent ?? '').includes(text));

  if (found === undefined) {
    throw new Error(`No button exposes the label "${text}"`);
  }

  return found;
}

describe('SiteHeader', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [SiteHeader], providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(): { fixture: ReturnType<typeof TestBed.createComponent<SiteHeader>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('carries the G Project wordmark and links back to the top of the page', () => {
    const { host } = render();
    const brand = host.querySelector('.brand');

    expect(brand?.textContent?.trim()).toBe('G Project');
    expect(brand?.getAttribute('href')).toBe('#main');
    expect(host.textContent).not.toContain('G Desktop');
  });

  it('links the G-Music player panel from the shell, the only program live today', () => {
    const { host } = render();
    const nav = host.querySelector('nav');
    const links = Array.from(nav?.querySelectorAll('a[href]') ?? []) as HTMLAnchorElement[];

    expect(nav).not.toBeNull();
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/apps/g-music']);
    expect(links[0]?.textContent?.trim()).toBe('→ G-Music player');
  });

  it('offers no dead in-page anchor: the only fragment link is the main landmark', () => {
    const { host } = render();
    const fragments = Array.from(host.querySelectorAll('a[href^="#"]')).map((anchor) =>
      anchor.getAttribute('href'),
    );

    expect(fragments).toEqual(['#main']);
  });

  it('names the shell navigation and translates it with the rest of the header', () => {
    const language = TestBed.inject(LanguageService);
    const { fixture, host } = render();

    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(
      language.catalog.strings.nav.site.en,
    );

    buttonLabelled(host, 'EN / ES').click();
    fixture.detectChanges();

    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(
      language.catalog.strings.nav.site.es,
    );
    expect(host.querySelector('nav a')?.textContent?.trim()).toBe(
      language.catalog.strings.nav.player.es,
    );
  });

  it('flips the document theme and its own aria-pressed when the theme toggle is clicked', () => {
    const { fixture, host } = render();
    const themeButton = buttonLabelled(host, 'Light theme');

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(themeButton.getAttribute('aria-pressed')).toBe('false');

    themeButton.click();
    fixture.detectChanges();

    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(buttonLabelled(host, 'Light theme').getAttribute('aria-pressed')).toBe('true');
  });

  it('switches the document language and every header label to Spanish', () => {
    const { fixture, host } = render();

    buttonLabelled(host, 'EN / ES').click();
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('es');
    expect(buttonLabelled(host, 'Idioma: inglés / español').getAttribute('aria-pressed')).toBe('true');
    expect(host.textContent).toContain('Tema claro');
    expect(host.textContent).not.toContain('Light theme');
  });
});
