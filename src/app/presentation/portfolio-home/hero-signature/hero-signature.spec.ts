import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HeroSignature } from './hero-signature';

describe('HeroSignature', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HeroSignature] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function render(name: string): { fixture: ReturnType<typeof TestBed.createComponent<HeroSignature>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(HeroSignature);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('renders one animated span per letter of the display name', () => {
    const { host } = render('Ada Lovelace');
    const letters = Array.from(host.querySelectorAll('.sig-letter'));

    expect(letters.map((letter) => letter.textContent).join('')).toBe('Ada Lovelace');
    expect(letters.length).toBe(Array.from('Ada Lovelace').length);
  });

  it('stays readable as one string for assistive technology', () => {
    const { host } = render('Ada Lovelace');
    const animated = host.querySelector('[aria-hidden="true"]');
    const hidden = Array.from(host.querySelectorAll('.sr-only'))
      .map((node) => (node.textContent ?? '').trim())
      .filter((text) => text.length > 0);

    expect(animated?.querySelectorAll('.sig-letter').length).toBe(12);
    expect(hidden).toContain('Ada Lovelace');
  });

  it('keeps the letters in the order of the name', () => {
    const { host } = render('G·Production');
    const letters = Array.from(host.querySelectorAll('.sig-letter')).map(
      (letter) => letter.textContent ?? '',
    );

    expect(letters.join('')).toBe('G·Production');
  });

  it('leaves every glyph inked when reduced motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = render('Ada Lovelace');

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
    expect(host.querySelectorAll('.sig-letter').length).toBe(12);
  });

  it('hides nothing when the platform cannot report a motion preference', () => {
    vi.stubGlobal('matchMedia', undefined);

    const { host } = render('Ada Lovelace');

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
  });
});
