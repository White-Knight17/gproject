import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../application/language.service';
import { EcosystemMap } from './ecosystem-map';

describe('EcosystemMap', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    TestBed.configureTestingModule({ imports: [EcosystemMap] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    document.documentElement.lang = 'en';
  });

  function render(): { fixture: ReturnType<typeof TestBed.createComponent<EcosystemMap>>; host: HTMLElement } {
    const fixture = TestBed.createComponent(EcosystemMap);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('renders the centre and every catalog node exactly once, as real list items', () => {
    const language = TestBed.inject(LanguageService);
    const ecosystem = language.ecosystem();
    const expected = [
      ecosystem.center.name,
      ...ecosystem.groups.flatMap((group) => group.nodes.map((node) => node.name)),
    ];
    const { host } = render();
    const nodes = Array.from(host.querySelectorAll('.eco-node'));

    expect(nodes.map((node) => (node.textContent ?? '').trim())).toEqual(expected);
    expect(new Set(nodes.map((node) => node.textContent?.trim())).size).toBe(expected.length);

    for (const node of nodes) {
      expect(node.tagName).toBe('LI');
    }

    expect(host.querySelector('ul.eco-list')).not.toBeNull();
  });

  it('groups the nodes by their catalog labels, both translated', () => {
    const language = TestBed.inject(LanguageService);
    const ecosystem = language.ecosystem();
    const { fixture, host } = render();
    const labels = Array.from(host.querySelectorAll('.eco-group-label')).map((node) =>
      (node.textContent ?? '').trim(),
    );

    expect(labels).toEqual(ecosystem.groups.map((group) => group.label));

    language.setLanguage('es');
    fixture.detectChanges();

    const spanish = language.ecosystem();
    const translated = Array.from(host.querySelectorAll('.eco-group-label')).map((node) =>
      (node.textContent ?? '').trim(),
    );

    expect(translated).toEqual(spanish.groups.map((group) => group.label));
    expect(translated).not.toEqual(labels);
    expect(host.textContent).toContain('Forgejo');
    expect(host.textContent).toContain('Centaurus Bot');
  });

  it('draws the connectors in a decorative svg layer that assistive technology skips', () => {
    const { host } = render();
    const layer = host.querySelector('svg.eco-links');

    expect(layer).not.toBeNull();
    expect(layer?.getAttribute('aria-hidden')).toBe('true');
    expect(layer?.getAttribute('focusable')).toBe('false');
    expect((layer?.textContent ?? '').trim()).toBe('');

    const connectors = Array.from(layer?.querySelectorAll('path.eco-link') ?? []);

    expect(connectors.length).toBeGreaterThan(0);

    for (const connector of connectors) {
      expect((connector.getAttribute('d') ?? '').length).toBeGreaterThan(0);
    }
  });

  it('leaves every node at its final visible state, with no entrance, when reduced motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = render();

    expect(host.getAttribute('data-motion')).toBe('still');

    for (const node of Array.from(host.querySelectorAll<HTMLElement>('.eco-node'))) {
      expect(node.style.opacity).toBe('1');
      expect(node.style.transform).not.toContain('scale(0');
    }

    for (const connector of Array.from(host.querySelectorAll('.eco-link'))) {
      expect(connector.getAttribute('stroke-dashoffset')).toBe('0');
    }
  });

  it('hides nothing when the platform cannot report a motion preference', () => {
    vi.stubGlobal('matchMedia', undefined);

    const { host } = render();

    expect(host.getAttribute('data-motion')).toBe('still');
    expect(host.querySelectorAll('[style*="opacity: 0"]').length).toBe(0);
  });

  it('keeps the section heading, the lede and the ecosystem section landmark', () => {    const language = TestBed.inject(LanguageService);
    const copy = language.catalog.strings.portfolio;
    const { host } = render();

    expect(host.querySelector('section#ecosystem')).not.toBeNull();
    expect(host.querySelectorAll('h2').length).toBe(1);
    expect(host.textContent).toContain(copy.ecosystem.kicker.en);
    expect(host.textContent).toContain(copy.ecosystem.intro.en);
  });

  it('never names the retired brand', () => {
    const { host } = render();

    expect(host.textContent).not.toContain('G Desktop');
  });

  it('publishes the pending gate before the first render and never leaves it armed', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const fixture = TestBed.createComponent(EcosystemMap);
    const host = fixture.nativeElement as HTMLElement;

    // The map is below the fold, so its entrance waits for the scroll trigger; the
    // hidden state has to be published before the first paint to be honest.
    expect(host.getAttribute('data-motion')).toBe('pending');

    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();

    // Released in the same task that writes the start values, whichever path the
    // platform allowed, so the gate can never be what keeps the map hidden.
    expect(host.getAttribute('data-motion')).not.toBe('pending');
  });

  it('gates the connecting layer and the node list, never the section heading', () => {
    const { host } = render();
    const gated = Array.from(host.querySelectorAll('.motion-gate'));
    const heading = host.querySelector('.sec-h');

    expect(gated.length).toBe(2);
    expect(host.querySelector('svg.eco-links')?.classList.contains('motion-gate')).toBe(true);
    expect(host.querySelector('ul.eco-list')?.classList.contains('motion-gate')).toBe(true);
    expect(heading?.classList.contains('motion-gate')).toBe(false);
  });
});
