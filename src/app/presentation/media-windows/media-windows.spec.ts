import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../application/language.service';
import { MediaWindows } from './media-windows';

describe('MediaWindows', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [MediaWindows] });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders one window per catalogue slot', () => {
    const language = TestBed.inject(LanguageService);
    const fixture = TestBed.createComponent(MediaWindows);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('.win').length).toBe(language.mediaSlots().length);
    expect(host.querySelectorAll('.win').length).toBe(3);
  });

  it('labels every window as pending or in capture', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.windows;
    const fixture = TestBed.createComponent(MediaWindows);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const windows = Array.from(host.querySelectorAll('.win'));

    expect(windows.length).toBe(language.mediaSlots().length);

    for (const window of windows) {
      const text = window.textContent ?? '';
      expect(text.includes(copy.stampInCapture.en) || text.includes(copy.stampPending.en)).toBe(true);
    }
  });

  it('offers no control that implies an existing recording', () => {
    const fixture = TestBed.createComponent(MediaWindows);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('button, video, iframe').length).toBe(0);
  });

  it('translates the pending labels when the language changes', () => {
    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.windows;
    const fixture = TestBed.createComponent(MediaWindows);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    language.setLanguage('es');
    fixture.detectChanges();

    expect(host.textContent).toContain(copy.stampInCapture.es);
    expect(host.textContent).toContain(copy.stampPending.es);
    expect(host.textContent).not.toContain(copy.stampPending.en);
  });
});
