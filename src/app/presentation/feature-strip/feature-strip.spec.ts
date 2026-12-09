import { TestBed } from '@angular/core/testing';
import { FeatureStrip } from './feature-strip';
import { LanguageService } from '../../application/language.service';

describe('FeatureStrip', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [FeatureStrip] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(FeatureStrip);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one row per catalog feature, each with its own heading and body', () => {
    const language = TestBed.inject(LanguageService);
    const host = render();
    const rows = host.querySelectorAll('.frow');

    expect(rows.length).toBe(language.catalog.strings.features.rows.length);
    expect(host.querySelectorAll('h3').length).toBe(rows.length);
    for (const row of Array.from(rows)) {
      expect(row.querySelector('p')?.textContent?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it('alternates the image side: even rows image-right, odd rows flipped', () => {
    const host = render();
    const rows = Array.from(host.querySelectorAll('.frow'));

    expect(rows.length).toBeGreaterThan(2);
    expect(rows[0]?.classList.contains('frow-flip')).toBe(false);
    expect(rows[1]?.classList.contains('frow-flip')).toBe(true);
    expect(rows[2]?.classList.contains('frow-flip')).toBe(false);
  });

  it('marks every image slot as a placeholder, never a fake capture', () => {
    const language = TestBed.inject(LanguageService);
    const host = render();
    const notes = Array.from(host.querySelectorAll('.fshot figcaption'));

    expect(notes.length).toBe(host.querySelectorAll('.fshot').length);
    for (const note of notes) {
      expect(note.textContent).toContain(language.catalog.strings.features.placeholderNote.en);
    }
  });

  it('keeps exactly one section landmark with one heading', () => {
    const host = render();

    expect(host.querySelectorAll('section#features').length).toBe(1);
    expect(host.querySelectorAll('h2').length).toBe(1);
  });
});
