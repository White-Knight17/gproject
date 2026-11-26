import { TestBed } from '@angular/core/testing';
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
    TestBed.configureTestingModule({ imports: [SiteHeader] });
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

  it('carries the G·Production wordmark and links back to the top of the page', () => {
    const { host } = render();
    const brand = host.querySelector('.brand');

    expect(brand?.textContent?.trim()).toBe('G·Production');
    expect(brand?.getAttribute('href')).toBe('#main');
    expect(host.textContent).not.toContain('G Desktop');
  });

  it('links only the main landmark: the section nav lives on the page that owns those sections', () => {
    const { host } = render();
    const anchors = Array.from(host.querySelectorAll('a[href]')) as HTMLAnchorElement[];

    expect(anchors.length).toBe(1);
    expect(anchors[0]?.getAttribute('href')).toBe('#main');
    expect(host.querySelector('nav')).toBeNull();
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
