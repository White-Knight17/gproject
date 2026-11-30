import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  GLYPH_STAGGER_MAX_MS,
  GLYPH_STAGGER_MIN_MS,
  IMPACT_MS,
  NAME_DEADLINE_MS,
  HeroSignature,
  signaturePlan,
} from './hero-signature';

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

  describe('the drop', () => {
    it('gives the fall to the first glyph and the assembly to the rest', () => {
      const { host } = render('Germán A. Giorgio');
      const letters = Array.from(host.querySelectorAll('.sig-letter'));
      const drops = Array.from(host.querySelectorAll('.sig-drop'));
      const rises = Array.from(host.querySelectorAll('.sig-rise'));

      expect(drops.length).toBe(1);
      expect(drops[0]).toBe(letters[0]);
      expect(drops[0]?.textContent).toBe('G');
      expect(rises.length).toBe(letters.length - 1);
      expect(rises.map((glyph) => glyph.textContent).join('')).toBe('ermán A. Giorgio');
      // Spaces are glyphs too, so the rest starts at the second code point.
      expect(letters[1]).toBe(rises[0]);
    });

    it('falls with the first glyph that is not a space, whatever the name opens with', () => {
      const { host } = render('  Ada');
      const letters = Array.from(host.querySelectorAll('.sig-letter'));

      expect(letters.length).toBe(5);
      expect(host.querySelector('.sig-drop')?.textContent).toBe('A');
      expect(host.querySelector('.sig-drop')).toBe(letters[2]);
      expect(host.querySelectorAll('.sig-rise').length).toBe(4);
    });

    it('marks the animating glyphs so the pending gate can hide them', () => {
      const { host } = render('Ada Lovelace');

      expect(host.querySelectorAll('.motion-gate').length).toBe(1);
      expect(host.querySelector('.motion-gate')?.querySelectorAll('.sig-letter').length).toBe(12);
    });

    it('publishes the pending gate before the first render and drops it once the motion starts', () => {
      vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

      const fixture = TestBed.createComponent(HeroSignature);
      const host = fixture.nativeElement as HTMLElement;

      // Before a single frame is rendered the hidden state is already published,
      // so the first painted frame cannot show the finished signature.
      expect(host.getAttribute('data-motion')).toBe('pending');

      fixture.componentRef.setInput('name', 'Ada Lovelace');
      fixture.detectChanges();
      TestBed.inject(ApplicationRef).tick();

      expect(host.getAttribute('data-motion')).toBe('animated');
    });

    it('never gates the signature when the motion is reduced', () => {
      vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

      const fixture = TestBed.createComponent(HeroSignature);

      expect(fixture.nativeElement.getAttribute('data-motion')).toBe('still');
    });

    it('forms the whole name inside the reading budget', () => {
      const plan = signaturePlan(Array.from('Germán A. Giorgio').length);

      expect(plan.impactAt).toBe(IMPACT_MS);
      expect(plan.end).toBeGreaterThan(plan.impactAt);
      expect(plan.end).toBeLessThanOrEqual(NAME_DEADLINE_MS);

      for (let glyphs = 2; glyphs <= 19; glyphs += 1) {
        const each = signaturePlan(glyphs);

        expect(each.stagger).toBeGreaterThanOrEqual(GLYPH_STAGGER_MIN_MS);
        expect(each.stagger).toBeLessThanOrEqual(GLYPH_STAGGER_MAX_MS);
        expect(each.settle).toBeGreaterThan(0);
        expect(each.end).toBeLessThanOrEqual(NAME_DEADLINE_MS);
      }

      // A one-glyph name is formed by the impact itself, and a name far longer
      // than the owner's still stops growing sensibly.
      expect(signaturePlan(1).end).toBe(IMPACT_MS);
      expect(signaturePlan(30).end).toBeLessThan(2000);
    });
  });
});
