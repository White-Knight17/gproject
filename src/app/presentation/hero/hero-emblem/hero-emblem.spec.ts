import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HeroEmblem } from './hero-emblem';

describe('HeroEmblem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroEmblem] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function render(): { fixture: ReturnType<typeof TestBed.createComponent<HeroEmblem>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(HeroEmblem);
    fixture.componentRef.setInput('label', 'Stained-glass emblem');
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('renders the arch, the trellis, the clef, the G and the rose as geometry', () => {
    const { host } = render();
    const svg = host.querySelector('svg.draw');

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Stained-glass emblem');

    expect(host.querySelectorAll('.em-arch path').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('.em-trellis path').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('.em-clef path').length).toBe(4);
    expect(host.querySelectorAll('.em-rose .rose-ink path').length).toBe(4);
    expect(host.querySelector('.em-g')?.textContent?.trim()).toBe('G');
    expect(host.querySelector('.pane')).not.toBeNull();

    for (const path of Array.from(host.querySelectorAll('path'))) {
      expect((path.getAttribute('d') ?? '').length).toBeGreaterThan(0);
    }
  });

  it('shows the drawn emblem without an entrance when reduced motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = render();

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
    expect(host.querySelectorAll('[stroke-dasharray]').length).toBe(0);
  });

  it('hides nothing when the platform cannot report a motion preference', () => {
    vi.stubGlobal('matchMedia', undefined);

    const { host } = render();

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
  });

  it('publishes the pending gate before the first render and drops it once the motion starts', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const fixture = TestBed.createComponent(HeroEmblem);
    const host = fixture.nativeElement as HTMLElement;

    // The finished emblem never paints before its entrance: the whole drawing is
    // gated from the constructor, not after the render.
    expect(host.getAttribute('data-motion')).toBe('pending');

    fixture.componentRef.setInput('label', 'Stained-glass emblem');
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();

    expect(host.getAttribute('data-motion')).toBe('animated');
  });

  it('gates the drawing itself, so no stroke paints before the choreography exists', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const { host } = render();

    expect(host.querySelector('svg.draw')?.classList.contains('motion-gate')).toBe(true);
  });
});
