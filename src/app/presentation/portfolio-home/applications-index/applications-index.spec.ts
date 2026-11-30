import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../../application/language.service';
import { ApplicationsIndex } from './applications-index';

const NAME_PROPERTY = 'view-transition-name';

function nameOf(element: Element | null | undefined): string {
  return (element as HTMLElement | null | undefined)?.style.getPropertyValue(NAME_PROPERTY) ?? '';
}

describe('ApplicationsIndex shared element names', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));
    TestBed.configureTestingModule({
      imports: [ApplicationsIndex],
      providers: [provideRouter([])],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.lang = 'en';
  });

  function render(): {
    fixture: ReturnType<typeof TestBed.createComponent<ApplicationsIndex>>;
    host: HTMLElement;
  } {
    const fixture = TestBed.createComponent(ApplicationsIndex);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  /** The cards render in catalog order, so a card and its program share an index. */
  function cards(): HTMLElement[] {
    return Array.from(render().host.querySelectorAll<HTMLElement>('li.app-card'));
  }

  function cardOf(slug: string): HTMLElement {
    const apps = TestBed.inject(LanguageService).portfolioApps();
    const host = render().host;
    const index = apps.findIndex((app) => app.slug === slug);

    return Array.from(host.querySelectorAll<HTMLElement>('li.app-card'))[index] as HTMLElement;
  }

  it('names a shipped card after its slug, so it can become that program page', () => {
    const shipped = TestBed.inject(LanguageService)
      .portfolioApps()
      .find((app) => app.hasPage);

    expect(shipped).toBeDefined();
    expect(nameOf(cardOf(shipped?.slug ?? 'missing'))).toBe(`app-${shipped?.slug}`);
  });

  it('leaves a planned card unnamed, because it has no page to become', () => {
    const planned = TestBed.inject(LanguageService)
      .portfolioApps()
      .filter((app) => !app.hasPage);

    expect(planned.length).toBeGreaterThan(0);

    const host = render().host;
    const named = Array.from(
      host.querySelectorAll<HTMLElement>('li.app-card[data-status="planned"]'),
    ).map(nameOf);

    expect(named.every((name) => name === '')).toBe(true);
  });

  it('never publishes the same view-transition-name twice in one document', () => {
    const names = cards()
      .map(nameOf)
      .filter((name) => name !== '');

    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
  });

  it('publishes no shared name under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    expect(
      cards()
        .map(nameOf)
        .every((name) => name === ''),
    ).toBe(true);
  });

  it('publishes no shared name in the explicit still state', () => {
    document.documentElement.setAttribute('data-motion', 'still');

    expect(
      cards()
        .map(nameOf)
        .every((name) => name === ''),
    ).toBe(true);
  });

  it('keeps every see-more link working while the card is named', () => {
    const shipped = TestBed.inject(LanguageService)
      .portfolioApps()
      .find((app) => app.hasPage);

    expect(
      cardOf(shipped?.slug ?? 'missing')
        .querySelector('a.see-more')
        ?.getAttribute('href'),
    ).toBe(shipped?.href);
  });
});
