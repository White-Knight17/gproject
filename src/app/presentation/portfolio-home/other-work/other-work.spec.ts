import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../application/language.service';
import { OtherWork } from './other-work';

describe('OtherWork', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [OtherWork] });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  function render(): {
    fixture: ReturnType<typeof TestBed.createComponent<OtherWork>>;
    host: HTMLElement;
  } {
    const fixture = TestBed.createComponent(OtherWork);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  function cardsIn(host: HTMLElement): HTMLElement[] {
    return Array.from(host.querySelectorAll('li.work-card')) as HTMLElement[];
  }

  it('renders one card per entry of the other-work catalog', () => {
    const language = TestBed.inject(LanguageService);
    const entries = language.otherWork();
    const { host } = render();
    const cards = cardsIn(host);

    expect(entries.length).toBe(4);
    expect(cards.length).toBe(entries.length);

    entries.forEach((entry, index) => {
      expect(cards[index]?.querySelector('h3')?.textContent?.trim()).toBe(entry.title);
      expect(cards[index]?.querySelector('.work-summary')?.textContent?.trim()).toBe(entry.summary);
    });
  });

  it('shows the stack of every card and what the project demonstrates', () => {
    const language = TestBed.inject(LanguageService);
    const entries = language.otherWork();
    const { host } = render();
    const cards = cardsIn(host);

    entries.forEach((entry, index) => {
      const stack = Array.from(cards[index]?.querySelectorAll('.stack li') ?? []).map((item) =>
        item.textContent?.trim(),
      );

      expect(stack).toEqual([...entry.stack]);
      expect(entry.stack.length).toBeGreaterThan(0);
      expect(cards[index]?.querySelector('.work-note')?.textContent?.trim()).toBe(entry.note);
      expect(entry.note.trim().length).toBeGreaterThan(0);
    });
  });

  it('never invents a metric: no card carries a star, download or date count', () => {
    const { host } = render();
    const text = host.textContent ?? '';

    expect(text).not.toMatch(/\d+\s*(stars?|downloads?|users?|estrellas?|descargas?|usuarios?)/i);
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('translates the cards when the language flips', () => {
    const language = TestBed.inject(LanguageService);
    const english = language.otherWork().map((entry) => entry.summary);
    const { fixture, host } = render();

    language.setLanguage('es');
    fixture.detectChanges();

    const spanish = language.otherWork();
    const cards = cardsIn(host);

    spanish.forEach((entry, index) => {
      expect(cards[index]?.querySelector('.work-summary')?.textContent?.trim()).toBe(entry.summary);
      expect(cards[index]?.querySelector('.work-note')?.textContent?.trim()).toBe(entry.note);
    });

    for (const summary of english) {
      expect(host.textContent).not.toContain(summary);
    }
  });

  it('heads the section with a single h2 and hides decorative art', () => {
    const { host } = render();

    expect(host.querySelectorAll('h2').length).toBe(1);
    expect(host.querySelectorAll('h3').length).toBe(cardsIn(host).length);

    for (const svg of Array.from(host.querySelectorAll('svg'))) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
