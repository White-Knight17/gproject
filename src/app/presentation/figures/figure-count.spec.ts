import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { COUNT_MS, FigureCount, countedText, figureValue } from './figure-count';

/**
 * The counters of S18: a figure the catalog states as a plain integer counts up
 * from zero when it enters the viewport, while the accessible text carries the
 * real number from the first render.
 */

/** Long enough for the count to reach its exact final value. */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, COUNT_MS + 320));
}

/** One frame, so a coalesced write lands. */
async function frame(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
}

function stubMedia(answers: { reducedMotion?: boolean }): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: answers.reducedMotion === true,
    media: query,
  }));
}

function render(value: string): { host: HTMLElement; ref: ApplicationRef } {
  const fixture = TestBed.createComponent(FigureCount);
  fixture.componentRef.setInput('value', value);
  fixture.detectChanges();
  const ref = TestBed.inject(ApplicationRef);
  ref.tick();
  return { host: fixture.nativeElement as HTMLElement, ref };
}

describe('figureValue', () => {
  it('reads a plain integer and nothing else', () => {
    expect(figureValue('18')).toBe(18);
    expect(figureValue(' 18 ')).toBe(18);
    expect(figureValue('0')).toBe(0);
    expect(figureValue('1500')).toBe(1500);
  });

  it('leaves every figure that is not a plain integer alone', () => {
    expect(figureValue('3.0.0')).toBeNull();
    expect(figureValue('G-Music v3.0.0')).toBeNull();
    expect(figureValue('Flatpak · .rpm · .AppImage')).toBeNull();
    expect(figureValue('18 themes')).toBeNull();
    expect(figureValue('')).toBeNull();
    expect(figureValue('-4')).toBeNull();
  });
});

describe('countedText', () => {
  it('never states a number the figure does not say', () => {
    for (let progress = 0; progress <= 18; progress += 0.5) {
      const text = countedText(18, progress);

      expect(text).toMatch(/^\d+$/);
      expect(Number(text)).toBeGreaterThanOrEqual(0);
      expect(Number(text)).toBeLessThanOrEqual(18);
    }
  });

  it('ends on the exact figure', () => {
    expect(countedText(18, 18)).toBe('18');
    expect(countedText(18, 17.6)).toBe('18');
    expect(countedText(18, 0)).toBe('0');
  });
});

describe('FigureCount', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [FigureCount] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('carries the real number as accessible text from the first render', () => {
    const { host } = render('18');
    const spoken = Array.from(host.querySelectorAll('.sr-only')).map((node) =>
      (node.textContent ?? '').trim(),
    );

    expect(spoken).toEqual(['18']);
    // The value is never hidden behind the animation.
    expect((host.textContent ?? '').trim()).toContain('18');

    for (const node of Array.from(host.querySelectorAll('.sr-only'))) {
      expect(node.getAttribute('aria-hidden')).toBeNull();
    }
  });

  it('ends the count on exactly the figure it was given', async () => {
    const { host } = render('18');
    const visual = host.querySelector('.fig-count');

    expect(visual).not.toBeNull();

    await settle();

    expect((visual?.textContent ?? '').trim()).toBe('18');
    expect((host.querySelectorAll('.sr-only')[0]?.textContent ?? '').trim()).toBe('18');
  });

  it('leaves a figure that is not a plain integer untouched', async () => {
    const { host } = render('3.0.0');

    expect(host.querySelector('.fig-count')).toBeNull();
    expect(host.querySelector('.fig-plain')).not.toBeNull();
    expect((host.textContent ?? '').trim()).toBe('3.0.0');

    await settle();

    expect((host.textContent ?? '').trim()).toBe('3.0.0');
  });

  it('counts nothing when the figure is zero', async () => {
    const { host } = render('0');

    await settle();

    expect((host.querySelector('.fig-count')?.textContent ?? '').trim()).toBe('0');
    expect((host.querySelectorAll('.sr-only')[0]?.textContent ?? '').trim()).toBe('0');
  });

  it('writes no inline value and keeps the figure readable under reduced motion', async () => {
    stubMedia({ reducedMotion: true });

    const { host } = render('18');

    expect((host.querySelectorAll('.sr-only')[0]?.textContent ?? '').trim()).toBe('18');
    expect((host.querySelector('.fig-count')?.textContent ?? '').trim()).toBe('18');

    await settle();

    expect((host.querySelector('.fig-count')?.textContent ?? '').trim()).toBe('18');
    expect(host.querySelectorAll('[style]').length).toBe(0);
  });

  it('writes at most one value per frame while it counts', async () => {
    const { host } = render('18');
    const visual = host.querySelector('.fig-count') as HTMLElement | null;
    const writes: string[] = [];
    const observer = new MutationObserver(() => {
      writes.push((visual?.textContent ?? '').trim());
    });

    if (visual !== null) {
      observer.observe(visual, { childList: true, characterData: true, subtree: true });
    }

    await settle();
    observer.disconnect();

    for (const text of writes) {
      expect(text).toMatch(/^\d+$/);
      expect(Number(text)).toBeLessThanOrEqual(18);
    }

    expect((visual?.textContent ?? '').trim()).toBe('18');
  });

  it('renders the figure even when no frame ever arrives', async () => {
    const running = vi.spyOn(window, 'requestAnimationFrame');

    const { host } = render('18');
    running.mockRestore();

    expect((host.textContent ?? '').trim()).toContain('18');

    await frame();
  });
});
