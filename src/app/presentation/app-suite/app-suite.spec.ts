import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../application/language.service';
import { AppSuite } from './app-suite';

describe('AppSuite', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [AppSuite] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders G-Music from the apps signal', () => {
    const language = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(AppSuite);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const entries = Array.from(host.querySelectorAll('dt a')) as HTMLAnchorElement[];

    expect(entries.length).toBe(language.apps().length);
    expect(entries.length).toBe(1);
    expect(entries[0]?.textContent?.trim()).toBe('G-Music');
  });

  it('admits that the next program is not announced yet', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.house;
    const fixture = TestBed.createComponent(AppSuite);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain(copy.nextTitle.en);

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain(copy.nextTitle.es);
  });
});
