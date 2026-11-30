import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MOTION_FAST_MS } from '../../motion';
import { PARALLAX_MAX_UNITS } from './hero-emblem';
import { HeroEmblem } from './hero-emblem';

/** The pointer the parallax answers to, stubbed per test. */
function stubMedia(answers: { reducedMotion?: boolean; finePointer?: boolean }): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion')
      ? answers.reducedMotion === true
      : answers.finePointer === true,
    media: query,
  }));
}

function render(): { fixture: ReturnType<typeof TestBed.createComponent<HeroEmblem>>; host: HTMLElement } {
  const fixture = TestBed.createComponent(HeroEmblem);
  fixture.componentRef.setInput('label', 'Stained-glass emblem');
  fixture.detectChanges();
  TestBed.inject(ApplicationRef).tick();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

/** The petals the bloom opens, in document order (outer whorl first). */
function petalsIn(host: HTMLElement): SVGPathElement[] {
  return Array.from(host.querySelectorAll<SVGPathElement>('.em-rose [data-petal]'));
}

function inlineStyleOf(host: HTMLElement, selector: string): string {
  return host.querySelector(selector)?.getAttribute('style') ?? '';
}

/** The largest translate a played parallax settle has written, in viewBox units. */
function driftOf(host: HTMLElement, selector: string): number {
  const transform = /transform:\s*([^;]+)/.exec(inlineStyleOf(host, selector))?.[1] ?? '';
  const numbers = Array.from(transform.matchAll(/-?[\d.]+/g), (match) => Math.abs(Number(match[0])));

  return numbers.length > 0 ? Math.max(...numbers) : 0;
}

function dispatchPointer(target: Element, type: string, point: { x: number; y: number }): void {
  target.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: point.x,
      clientY: point.y,
    }),
  );
}

/** Long enough for every parallax channel to reach its exact final value. */
function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOTION_FAST_MS + 400));
}

describe('HeroEmblem', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroEmblem] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the arch, the trellis, the clef, the G and the rose as geometry', () => {
    const { host } = render();
    const svg = host.querySelector('svg.draw');

    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Stained-glass emblem');

    expect(host.querySelectorAll('.em-arch path').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('.em-trellis path').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('.em-clef path').length).toBe(4);
    expect(host.querySelectorAll('.em-rose .rose-ink path').length).toBeGreaterThanOrEqual(8);
    expect(host.querySelector('.em-g')?.textContent?.trim()).toBe('G');
    expect(host.querySelector('.pane')).not.toBeNull();

    for (const path of Array.from(host.querySelectorAll('path'))) {
      expect((path.getAttribute('d') ?? '').length).toBeGreaterThan(0);
    }
  });

  it('builds the rose from separate petals, so it can open instead of fade in', () => {
    const { host } = render();
    const petals = petalsIn(host);
    const names = petals.map((petal) => petal.getAttribute('data-petal'));

    expect(petals.length).toBeGreaterThanOrEqual(8);
    // Each petal is its own element and its own identity: no petal is drawn twice.
    expect(new Set(names).size).toBe(petals.length);
    for (const petal of petals) {
      expect((petal.getAttribute('d') ?? '').length).toBeGreaterThan(0);
      expect(petal.classList.contains('petal')).toBe(true);
    }
  });

  it('blooms outermost whorl first and the inner whorl last', () => {
    const { host } = render();
    const whorls = petalsIn(host).map((petal) => petal.getAttribute('data-whorl'));
    const firstInner = whorls.indexOf('inner');
    const lastOuter = whorls.lastIndexOf('outer');

    expect(whorls[0]).toBe('outer');
    expect(whorls.at(-1)).toBe('inner');
    // Document order is the stagger order: every outer petal precedes the whorl inside it.
    expect(lastOuter).toBeLessThan(firstInner);
    // Three whorls, and the bloom's stagger is counted in petals: 5 + 4 + 3.
    expect(whorls.filter((whorl) => whorl === 'outer')).toHaveLength(5);
    expect(whorls.filter((whorl) => whorl === 'middle')).toHaveLength(4);
    expect(whorls.filter((whorl) => whorl === 'inner')).toHaveLength(3);
  });

  it('folds each petal before the bloom, so the petals are the elements that move', () => {
    stubMedia({ reducedMotion: false, finePointer: false });

    const { host } = render();
    const petals = petalsIn(host);

    expect(petals.length).toBeGreaterThanOrEqual(8);

    for (const petal of petals) {
      expect(petal.getAttribute('style') ?? '').toContain('transform');
      expect(petal.getAttribute('style') ?? '').toContain('opacity');
    }
  });

  it('shows the drawn emblem without an entrance when reduced motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = render();

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
    expect(host.querySelectorAll('[stroke-dasharray]').length).toBe(0);
  });

  it('renders the rose fully bloomed under reduced motion, with no petal held folded', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = render();
    const petals = petalsIn(host);

    expect(petals.length).toBeGreaterThanOrEqual(8);
    for (const petal of petals) {
      expect(petal.getAttribute('style')).toBeNull();
    }
    expect(inlineStyleOf(host, '.em-trellis')).toBe('');
    expect(inlineStyleOf(host, '.em-rose')).toBe('');
  });

  it('drifts the groups by different amounts under a fine pointer, never past the ceiling', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 320,
      height: 420,
      right: 320,
      bottom: 420,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const { host } = render();
    const svg = host.querySelector('svg.draw');
    const rose = host.querySelector('.em-rose');

    expect(svg).not.toBeNull();
    expect(rose).not.toBeNull();

    dispatchPointer(svg as Element, 'pointerenter', { x: 160, y: 210 });
    dispatchPointer(svg as Element, 'pointermove', { x: 320, y: 420 });
    await settle();

    const roseDrift = driftOf(host, '.em-rose');
    const trellisDrift = driftOf(host, '.em-trellis');

    // The nearest layer answers the most, the furthest the least — and both stay small.
    expect(roseDrift).toBeGreaterThan(trellisDrift);
    expect(roseDrift).toBeGreaterThan(0);
    expect(roseDrift).toBeLessThanOrEqual(PARALLAX_MAX_UNITS);
  });

  it('returns the groups to rest when the pointer leaves', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 320,
      height: 420,
      right: 320,
      bottom: 420,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    const { host } = render();
    const svg = host.querySelector('svg.draw') as Element;

    dispatchPointer(svg, 'pointerenter', { x: 160, y: 210 });
    dispatchPointer(svg, 'pointermove', { x: 320, y: 420 });
    await settle();
    expect(driftOf(host, '.em-rose')).toBeGreaterThan(0);

    dispatchPointer(svg, 'pointerleave', { x: 0, y: 0 });
    await settle();

    expect(driftOf(host, '.em-rose')).toBe(0);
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
