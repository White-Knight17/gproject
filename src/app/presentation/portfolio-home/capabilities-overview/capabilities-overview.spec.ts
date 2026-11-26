import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../application/language.service';
import { CapabilitiesOverview } from './capabilities-overview';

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
});
