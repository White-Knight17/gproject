import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../application/language.service';
import { CapabilitiesOverview } from './capabilities-overview';
import { spotlightPoint } from './capabilities-overview';

const sectionStyles = readFileSync(
  `${process.cwd()}/src/app/presentation/portfolio-home/capabilities-overview/capabilities-overview.css`,
  'utf8',
);

function stubMedia(answers: { reducedMotion?: boolean; finePointer?: boolean }): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion')
      ? answers.reducedMotion === true
      : answers.finePointer === true,
    media: query,
  }));
}

function stubBox(element: HTMLElement, box: { left: number; top: number; width: number; height: number }): void {
  element.getBoundingClientRect = () =>
    ({
      ...box,
      right: box.left + box.width,
      bottom: box.top + box.height,
      x: box.left,
      y: box.top,
      toJSON: () => box,
    }) as DOMRect;
}

function move(target: HTMLElement, x: number, y: number): void {
  target.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
}

async function frame(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
}

describe('CapabilitiesOverview', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [CapabilitiesOverview] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  function render(): {
    fixture: ReturnType<typeof TestBed.createComponent<CapabilitiesOverview>>;
    host: HTMLElement;
  } {
    const fixture = TestBed.createComponent(CapabilitiesOverview);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  function cardsIn(host: HTMLElement): HTMLElement[] {
    return Array.from(host.querySelectorAll('li.family')) as HTMLElement[];
  }

  it('renders one card per capability family, headed by its own title', () => {
    const language = TestBed.inject(LanguageService);
    const families = language.capabilityFamilies();
    const { host } = render();
    const cards = cardsIn(host);

    expect(families.length).toBe(4);
    expect(cards.length).toBe(families.length);

    families.forEach((family, index) => {
      expect(cards[index]?.querySelector('h3')?.textContent?.trim()).toBe(family.title);
      expect(cards[index]?.querySelector('.family-summary')?.textContent?.trim()).toBe(family.summary);
    });
  });

  it('lists the technologies of every family instead of only prose', () => {
    const language = TestBed.inject(LanguageService);
    const families = language.capabilityFamilies();
    const { host } = render();
    const cards = cardsIn(host);

    families.forEach((family, index) => {
      const rendered = Array.from(cards[index]?.querySelectorAll('.tech li') ?? []).map((item) =>
        item.textContent?.trim(),
      );

      expect(family.technologies.length).toBeGreaterThan(0);
      expect(rendered).toEqual([...family.technologies]);
    });
  });

  it('gives every family a non-empty evidence line naming the work behind it', () => {
    const language = TestBed.inject(LanguageService);
    const families = language.capabilityFamilies();
    const { host } = render();
    const cards = cardsIn(host);

    families.forEach((family, index) => {
      const evidence = cards[index]?.querySelector('.evidence');
      const text = evidence?.textContent ?? '';

      expect(family.evidence.trim().length).toBeGreaterThan(0);
      expect(family.evidenceSource.trim().length).toBeGreaterThan(0);
      expect(text).toContain(family.evidence);
      expect(text).toContain(family.evidenceSource);
    });
  });

  it('translates the whole section when the language flips', () => {
    const language = TestBed.inject(LanguageService);
    const { fixture, host } = render();
    const english = cardsIn(host).map((card) => card.querySelector('h3')?.textContent?.trim() ?? '');

    language.setLanguage('es');
    fixture.detectChanges();

    const spanish = language.capabilityFamilies();
    const cards = cardsIn(host);

    expect(cards.map((card) => card.querySelector('h3')?.textContent?.trim())).toEqual(
      spanish.map((family) => family.title),
    );
    expect(cards.map((card) => card.querySelector('.family-summary')?.textContent?.trim())).toEqual(
      spanish.map((family) => family.summary),
    );

    // "Frontend" is the same word in both idioms; every other title must change.
    for (const title of english) {
      if (spanish.some((family) => family.title === title)) {
        continue;
      }

      expect(host.textContent).not.toContain(title);
    }
  });

  it('keeps a single h2 for the section and hides its decorative rule from assistive tech', () => {
    const { host } = render();

    expect(host.querySelectorAll('h2').length).toBe(1);
    expect(host.querySelectorAll('h3').length).toBe(cardsIn(host).length);

    for (const svg of Array.from(host.querySelectorAll('svg'))) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('follows the pointer with one write per frame, behind the cards', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });

    const { host } = render();
    stubBox(host, { left: 0, top: 0, width: 400, height: 300 });

    move(host, 100, 150);
    await frame();

    expect(host.style.getPropertyValue('--spot-x')).toBe('25%');
    expect(host.style.getPropertyValue('--spot-y')).toBe('50%');
    expect(host.getAttribute('data-spot')).toBe('on');
  });

  it('caps the position to the section, so the light never leaves the paper', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });

    const { host } = render();
    stubBox(host, { left: 0, top: 0, width: 400, height: 300 });

    move(host, -900, 9000);
    await frame();

    expect(host.style.getPropertyValue('--spot-x')).toBe('0%');
    expect(host.style.getPropertyValue('--spot-y')).toBe('100%');
  });

  it('coalesces the moves of one frame into a single write', async () => {
    stubMedia({ reducedMotion: false, finePointer: true });

    const { host } = render();
    stubBox(host, { left: 0, top: 0, width: 400, height: 300 });
    const write = vi.spyOn(host.style, 'setProperty');

    move(host, 40, 30);
    move(host, 80, 60);
    move(host, 120, 90);

    expect(write).not.toHaveBeenCalled();

    await frame();

    expect(write.mock.calls.filter(([name]) => name === '--spot-x')).toHaveLength(1);
    expect(host.style.getPropertyValue('--spot-x')).toBe('30%');
  });

  it('writes nothing at all under reduced motion', async () => {
    stubMedia({ reducedMotion: true, finePointer: true });

    const { host } = render();
    stubBox(host, { left: 0, top: 0, width: 400, height: 300 });

    move(host, 100, 150);
    await frame();

    expect(host.style.getPropertyValue('--spot-x')).toBe('');
    expect(host.getAttribute('data-spot')).toBeNull();
  });

  it('writes nothing at all without a fine pointer', async () => {
    stubMedia({ reducedMotion: false, finePointer: false });

    const { host } = render();
    stubBox(host, { left: 0, top: 0, width: 400, height: 300 });

    move(host, 100, 150);
    await frame();

    expect(host.style.getPropertyValue('--spot-x')).toBe('');
    expect(host.getAttribute('data-spot')).toBeNull();
  });
});

describe('spotlightPoint', () => {
  it('reports the pointer as a percentage of the box', () => {
    expect(spotlightPoint(100, 400)).toBe(25);
    expect(spotlightPoint(0, 400)).toBe(0);
  });

  it('caps anything outside the box', () => {
    expect(spotlightPoint(-80, 400)).toBe(0);
    expect(spotlightPoint(9999, 400)).toBe(100);
  });

  it('falls back to the middle when the box has no size yet', () => {
    expect(spotlightPoint(10, 0)).toBe(50);
    expect(spotlightPoint(Number.NaN, 400)).toBe(50);
  });
});

describe('capabilities section styles', () => {
  const spotlight = sectionStyles.slice(sectionStyles.indexOf('cap-sec::before'));

  it('keeps the light behind the cards and off the text', () => {
    const layer = sectionStyles.match(/\.cap-sec::before\s*\{([^}]*)\}/);

    expect(layer).not.toBeNull();
    expect(layer?.[1]).toContain('pointer-events: none');
    expect(layer?.[1]).toContain('z-index: 0');
    expect(sectionStyles).toMatch(/\.families\s*\{[^}]*z-index:\s*1/);
  });

  it('keeps the amplitude low enough to read as paper', () => {
    const share = Number(spotlight.match(/color-mix\(in srgb, var\(--celadon\)\s*(\d+)%/)?.[1] ?? '100');

    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThanOrEqual(16);
  });

  it('is absent on a coarse pointer and under reduced motion', () => {
    expect(sectionStyles).toMatch(
      /@media \(hover: none\), \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.cap-sec::before\s*\{[^}]*display:\s*none/,
    );
  });
});
