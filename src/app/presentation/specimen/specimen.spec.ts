import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../application/language.service';
import { COUNT_MS } from '../figures/figure-count';
import { Specimen } from './specimen';

/**
 * The specimen sheet is where the page states a figure as a plain integer (the
 * theme count). That one counts; the version string and the delivery formats are
 * not integers and are left exactly as the catalog writes them.
 */

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, COUNT_MS + 320));
}

describe('Specimen', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [Specimen] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    document.documentElement.lang = 'en';
  });

  function render(): { fixture: ReturnType<typeof TestBed.createComponent<Specimen>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(Specimen);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  function rowFor(host: HTMLElement, label: string): HTMLElement | undefined {
    return Array.from(host.querySelectorAll<HTMLElement>('.spec')).find(
      (row) => (row.querySelector('dt')?.textContent ?? '').trim() === label,
    );
  }

  it('counts the theme figure and lands on exactly the catalog value', async () => {
    const language = TestBed.inject(LanguageService);
    const themes = language.specRows().find((row) => row.value === '18');
    const { host } = render();
    const row = rowFor(host, themes?.label ?? 'Themes');

    expect(themes).toBeDefined();
    expect(row).toBeDefined();
    expect(row?.querySelector('app-figure-count')).not.toBeNull();
    // The accessible text is the real number from the first render.
    expect((row?.querySelector('.sr-only')?.textContent ?? '').trim()).toBe('18');
    expect((row?.textContent ?? '').trim()).toContain('18');

    await settle();

    expect((row?.querySelector('.fig-count')?.textContent ?? '').trim()).toBe('18');
  });

  it('leaves the version and the delivery formats exactly as the catalog writes them', () => {
    const language = TestBed.inject(LanguageService);
    const version = language.specRows().find((row) => row.value === '3.0.0');
    const { host } = render();
    const row = rowFor(host, version?.label ?? 'Version');

    expect(version).toBeDefined();
    expect(row?.querySelector('.fig-count')).toBeNull();
    expect(row?.querySelector('.fig-plain')?.textContent?.trim()).toBe('3.0.0');
    expect(row?.textContent).toContain('3.0.0');
  });

  it('keeps every row of the sheet, integer or not', () => {
    const language = TestBed.inject(LanguageService);
    const { host } = render();

    expect(host.querySelectorAll('.spec').length).toBe(language.specRows().length);
  });
});
