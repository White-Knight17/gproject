import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../application/language.service';
import { ThemeService } from '../application/theme.service';
import {
  ORNAMENT_INK_SELECTOR,
  REINK_DURATION_MS,
  REINK_STAGGER_MS,
  THEME_CIRCLE_PROPERTY,
} from './ornament-reink.directive';
import { PortfolioHome } from './portfolio-home/portfolio-home';

/**
 * The re-ink of S18: the ornamental rules redraw themselves on a theme or a
 * language change, and they never redraw inside a theme circle's snapshot.
 *
 * The tests render the real home page instead of a fixture: the ornament's markup
 * and the directive that redraws it are the contract, and the page is where the
 * two meet. The circle is *driven*, not faked: `theme.service.ts` publishes it as
 * `--theme-reveal-animation` on the document element for the duration of the
 * snapshot, which is the only state a directive outside the service can read.
 */

const REINK_SETTLED_MS = REINK_DURATION_MS + 3 * REINK_STAGGER_MS + 240;
const CIRCLE_POLL_MARGIN_MS = 200;

function stubMedia(reducedMotion: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
  }));
}

/** Prints the circle's surface, exactly as `ThemeService.stageReveal()` publishes it. */
function stageCircle(on: boolean): void {
  if (on) {
    document.documentElement.style.setProperty(THEME_CIRCLE_PROPERTY, 'theme-reveal');
    return;
  }

  document.documentElement.style.removeProperty(THEME_CIRCLE_PROPERTY);
}

function settle(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('OrnamentReinkDirective', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.lang = 'en';
    stageCircle(false);
    TestBed.configureTestingModule({
      imports: [PortfolioHome],
      providers: [provideRouter([])],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.lang = 'en';
    stageCircle(false);
  });

  async function render(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(PortfolioHome);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    await settle(60);

    return fixture.nativeElement as HTMLElement;
  }

  function inkPaths(host: HTMLElement): SVGPathElement[] {
    return Array.from(host.querySelectorAll<SVGPathElement>(ORNAMENT_INK_SELECTOR));
  }

  /** Whether a redraw has begun: the drawable pass is what stamps these attributes. */
  function redrawn(host: HTMLElement): boolean {
    const paths = inkPaths(host);

    expect(paths.length).toBeGreaterThan(0);

    return paths.some((path) => path.hasAttribute('stroke-dasharray'));
  }

  it('carries the ornament paths the directive redraws', async () => {
    const host = await render();

    expect(host.querySelector('.ornament')?.hasAttribute('appOrnamentReink')).toBe(true);
    expect(inkPaths(host).length).toBe(3);
  });

  it('leaves the ornament alone on the first paint, because the entrance owns it', async () => {
    stubMedia(false);

    const host = await render();
    await settle(REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(false);
    expect(host.querySelectorAll(ORNAMENT_INK_SELECTOR + '[pathLength]').length).toBe(0);
  });

  it('redraws the ornament once the theme has changed, and lands fully inked', async () => {
    stubMedia(false);

    const host = await render();
    stageCircle(false);

    TestBed.inject(ThemeService).setTheme('light');
    TestBed.inject(ApplicationRef).tick();
    await settle(REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(true);
    // `draw: 0 1`: the whole stroke is inked and no gap is left behind.
    for (const path of inkPaths(host)) {
      expect(path.getAttribute('stroke-dasharray')).toBe(`${path.getAttribute('pathLength')} 0`);
    }
  });

  it('redraws when the language switches, not only when the theme does', async () => {
    stubMedia(false);

    const host = await render();

    TestBed.inject(LanguageService).toggle();
    TestBed.inject(ApplicationRef).tick();
    await settle(REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(true);
  });

  it('waits while a theme circle holds its snapshot, so the redraw is never baked into it', async () => {
    stubMedia(false);

    const host = await render();

    // The circle is open: its snapshot is being painted from the current DOM.
    stageCircle(true);
    TestBed.inject(ThemeService).setTheme('light');
    TestBed.inject(ApplicationRef).tick();
    await settle(REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(false);

    // The circle released its surface: the deferred redraw plays now.
    stageCircle(false);
    await settle(CIRCLE_POLL_MARGIN_MS + REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(true);
    for (const path of inkPaths(host)) {
      expect(path.getAttribute('stroke-dasharray')).toBe(`${path.getAttribute('pathLength')} 0`);
    }
  });

  it('never redraws under reduced motion, so it cannot fight the still path', async () => {
    stubMedia(true);

    const host = await render();

    TestBed.inject(ThemeService).setTheme('light');
    TestBed.inject(ApplicationRef).tick();
    await settle(REINK_SETTLED_MS);

    TestBed.inject(LanguageService).toggle();
    TestBed.inject(ApplicationRef).tick();
    await settle(REINK_SETTLED_MS);

    expect(redrawn(host)).toBe(false);
  });
});
