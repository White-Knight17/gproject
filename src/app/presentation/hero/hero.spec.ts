import { TestBed } from '@angular/core/testing';
import { Hero } from './hero';

describe('Hero', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [Hero] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders exactly one h1 in the rendered tree', () => {
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('h1').length).toBe(1);
  });

  it('carries the catalogue headline in the document language', () => {
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h1')?.textContent).toContain('G-Music opens the season.');
  });

  it('renders the stained-glass emblem as a decorative-safe image with a label', () => {
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const emblem = host.querySelector('app-hero-emblem svg');

    expect(emblem?.getAttribute('role')).toBe('img');
    expect(emblem?.getAttribute('aria-label')).toBe(
      'Stained-glass arch with a gold G, a celadon treble clef and a rose',
    );
  });
});
