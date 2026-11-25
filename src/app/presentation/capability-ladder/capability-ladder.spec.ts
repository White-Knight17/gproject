import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../application/language.service';
import { CapabilityLadder } from './capability-ladder';

describe('CapabilityLadder', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [CapabilityLadder] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders one entry per catalogue capability', () => {
    const language = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(CapabilityLadder);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('article').length).toBe(language.capabilities().length);
    expect(host.querySelectorAll('article').length).toBeGreaterThan(0);
  });

  it('shows a non-empty source on every entry', () => {
    const fixture = TestBed.createComponent(CapabilityLadder);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const entries = Array.from(host.querySelectorAll('article'));

    for (const entry of entries) {
      const source = (entry.querySelector('.src')?.textContent ?? '').trim();
      expect(source.length).toBeGreaterThan(0);
    }
  });

  it('translates the ladder when the language changes', () => {
    const language = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(CapabilityLadder);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('Ten numbers,');

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain('Diez números,');
  });
});
