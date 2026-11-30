import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Hero } from './hero/hero';
import { MOTION_FAST_MS } from './motion';
import { LIFT_MAX_PX, MAGNETIC_MAX_PX, TILT_MAX_DEG } from './pointer-response.directive';
import { ApplicationsIndex } from './portfolio-home/applications-index/applications-index';

/**
 * The pointer response of S18: a magnetic follow on the primary action and a
 * small tilt/lift on the application cards, both off under reduced motion and on
 * devices without a fine pointer.
 */

function stubMedia(answers: { reducedMotion?: boolean; finePointer?: boolean }): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion')
      ? answers.reducedMotion === true
      : answers.finePointer === true,
    media: query,
  }));
}

function dispatch(target: HTMLElement, type: string, point: { x: number; y: number }): void {
  target.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: point.x,
      clientY: point.y,
    }),
  );
}

/** Every number a transform string carries, whatever order anime.js wrote it in. */
function numbersIn(transform: string): number[] {
  return Array.from(transform.matchAll(/-?\d+(?:\.\d+)?/g), (match) => Number.parseFloat(match[0]));
}

/** Long enough for the settle animation to reach its exact final value. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, MOTION_FAST_MS + 260));
}

describe('PointerResponseDirective', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
    vi.unstubAllGlobals();
  });

  function renderHero(): HTMLElement {
    TestBed.configureTestingModule({ imports: [Hero] });
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return fixture.nativeElement as HTMLElement;
  }

  function renderApplications(): HTMLElement {
    TestBed.configureTestingModule({
      imports: [ApplicationsIndex],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(ApplicationsIndex);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return fixture.nativeElement as HTMLElement;
  }

  it('writes no inline transform when the visitor asks for reduced motion', async () => {
    stubMedia({ reducedMotion: true, finePointer: true });

    const host = renderHero();
    const button = host.querySelector<HTMLElement>('.btn-primary');

    expect(button).not.toBeNull();

    dispatch(button as HTMLElement, 'pointermove', { x: 240, y: 120 });
    await settle();

    expect((button as HTMLElement).style.transform).toBe('');
    expect((button as HTMLElement).getAttribute('data-pointer')).toBe('still');
  });

  it('stays still on a device without a fine pointer, which has no hover to follow', async () => {
    stubMedia({ reducedMotion: false, finePointer: false });

    const host = renderApplications();
    const card = host.querySelector<HTMLElement>('.app-card');

    expect(card).not.toBeNull();

    dispatch(card as HTMLElement, 'pointermove', { x: 90, y: 40 });
    await settle();

    expect((card as HTMLElement).style.transform).toBe('');
    expect((card as HTMLElement).getAttribute('data-pointer')).toBe('still');
  });

  it('follows the pointer within 6 px and settles back to rest on leave and on blur', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });

    const host = renderHero();
    const button = host.querySelector<HTMLElement>('.btn-primary') as HTMLElement;

    dispatch(button, 'pointermove', { x: 240, y: 120 });
    await settle();

    const following = numbersIn(button.style.transform);

    expect(button.getAttribute('data-pointer')).toBe('active');
    expect(following.length).toBeGreaterThan(0);
    expect(Math.max(...following.map((value) => Math.abs(value)))).toBeLessThanOrEqual(
      MAGNETIC_MAX_PX,
    );

    dispatch(button, 'pointerleave', { x: 240, y: 120 });
    await settle();

    expect(button.style.transform).not.toBe('');
    expect(numbersIn(button.style.transform).every((value) => value === 0)).toBe(true);

    dispatch(button, 'pointermove', { x: 240, y: 120 });
    await settle();

    expect(numbersIn(button.style.transform).some((value) => value !== 0)).toBe(true);

    dispatch(button, 'blur', { x: 0, y: 0 });
    await settle();

    expect(numbersIn(button.style.transform).every((value) => value === 0)).toBe(true);
  });

  it('tilts and lifts an application card by no more than 3 degrees and 4 px', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });

    const host = renderApplications();
    const card = host.querySelector<HTMLElement>('.app-card') as HTMLElement;

    dispatch(card, 'pointermove', { x: 90, y: 40 });
    await settle();

    const following = numbersIn(card.style.transform);
    const ceiling = Math.max(TILT_MAX_DEG, LIFT_MAX_PX);

    expect(card.getAttribute('data-pointer')).toBe('active');
    expect(following.length).toBeGreaterThan(0);
    expect(Math.max(...following.map((value) => Math.abs(value)))).toBeLessThanOrEqual(ceiling);

    dispatch(card, 'pointerleave', { x: 0, y: 0 });
    await settle();

    expect(numbersIn(card.style.transform).every((value) => value === 0)).toBe(true);
  });
});
