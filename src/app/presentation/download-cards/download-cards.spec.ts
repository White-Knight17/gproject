import { TestBed } from '@angular/core/testing';
import { DownloadCards } from './download-cards';
import { LanguageService } from '../../application/language.service';

describe('DownloadCards', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [DownloadCards] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(DownloadCards);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('offers the three bundles the owner ordered: AppImage, rpm and deb', () => {
    const language = TestBed.inject(LanguageService);
    const host = render();
    const names = Array.from(host.querySelectorAll('.dl-name')).map((n) => n.textContent ?? '');

    expect(names).toEqual(language.catalog.strings.downloads.packages.map((p) => p.name));
    expect(names).toEqual(['AppImage', 'rpm', 'deb']);
  });

  it('gives every card one download button that leads to the honest note', () => {
    const host = render();
    const cards = host.querySelectorAll('.dl-card');
    const buttons = Array.from(host.querySelectorAll('a.dl-btn')) as HTMLAnchorElement[];

    expect(cards.length).toBe(3);
    expect(buttons.length).toBe(3);
    expect(buttons.every((button) => button.getAttribute('href') === '#downloads-note')).toBe(true);
    expect(host.querySelector('#downloads-note')).not.toBeNull();
  });

  it('invents no download address: no http link until the owner supplies one', () => {
    const host = render();

    expect(host.querySelectorAll('a[href^="http"], a[href^="mailto:"]').length).toBe(0);
  });

  it('keeps exactly one section landmark with one heading', () => {
    const host = render();

    expect(host.querySelectorAll('section#downloads').length).toBe(1);
    expect(host.querySelectorAll('h2').length).toBe(1);
  });
});
