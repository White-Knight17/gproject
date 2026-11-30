import { readFileSync } from 'node:fs';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../application/language.service';
import { EcosystemMap } from './ecosystem-map';

const mapStyles = readFileSync(
  `${process.cwd()}/src/app/presentation/portfolio-home/ecosystem-map/ecosystem-map.css`,
  'utf8',
);

/** Pointer events carry a pointer type in a browser and not in a plain MouseEvent. */
function pointer(target: HTMLElement, type: string, pointerType = 'mouse'): void {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'pointerType', { value: pointerType });
  target.dispatchEvent(event);
}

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

  it('gives every node of the diagram a connector and a place in the tab order', () => {
    const language = TestBed.inject(LanguageService);
    const ecosystem = language.ecosystem();
    const house = ecosystem.center.id;
    const partners = ecosystem.groups.flatMap((group) => group.nodes.map((node) => node.id));
    const { host } = render();
    const nodes = Array.from(host.querySelectorAll<HTMLElement>('.eco-node'));
    const links = Array.from(host.querySelectorAll<SVGPathElement>('.eco-link'));

    expect(nodes.map((node) => node.getAttribute('data-node'))).toEqual([house, ...partners]);
    expect(links.map((link) => link.getAttribute('data-node'))).toEqual(partners);
    expect(new Set(links.map((link) => link.getAttribute('data-node'))).size).toBe(partners.length);

    for (const node of nodes) {
      expect(node.getAttribute('tabindex')).toBe('0');
    }

    // The map is whole before any highlight: every connector is drawn.
    for (const link of links) {
      expect((link.getAttribute('d') ?? '').trim().length).toBeGreaterThan(0);
    }

    expect(host.querySelector('.eco-map')?.hasAttribute('data-active')).toBe(false);
  });

  it('lights the hovered node, its own connector and its own group label, and darkens the rest', () => {
    const { fixture, host } = render();
    const map = host.querySelector('.eco-map') as HTMLElement;
    const node = host.querySelector<HTMLElement>('.eco-node[data-node="navidrome"]') as HTMLElement;

    pointer(node, 'pointerenter');
    fixture.detectChanges();

    expect(map.getAttribute('data-active')).toBe('navidrome');
    expect(node.classList.contains('is-lit')).toBe(true);

    const lit = Array.from(host.querySelectorAll('.eco-link.is-lit')).map((link) =>
      link.getAttribute('data-node'),
    );

    expect(lit).toEqual(['navidrome']);
    // Nothing is removed from the diagram: it is dimmed, not deleted.
    expect(host.querySelectorAll('.eco-link').length).toBeGreaterThan(lit.length);

    const group = node.closest('.eco-group');
    const label = group?.querySelector('.eco-group-label');

    expect(label?.classList.contains('is-lit')).toBe(true);

    for (const other of Array.from(host.querySelectorAll('.eco-group-label'))) {
      if (other === label) {
        continue;
      }

      expect(other.classList.contains('is-lit')).toBe(false);
    }

    for (const other of Array.from(host.querySelectorAll('.eco-node'))) {
      if (other === node) {
        continue;
      }

      expect(other.classList.contains('is-lit')).toBe(false);
    }
  });

  it('does the same from the keyboard, and blur puts the map back to neutral', () => {
    const { fixture, host } = render();
    const map = host.querySelector('.eco-map') as HTMLElement;
    const node = host.querySelector<HTMLElement>('.eco-node[data-node="forgejo"]') as HTMLElement;

    node.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();

    expect(map.getAttribute('data-active')).toBe('forgejo');
    expect(host.querySelector('.eco-link.is-lit')?.getAttribute('data-node')).toBe('forgejo');

    node.dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();

    expect(map.hasAttribute('data-active')).toBe(false);
    expect(host.querySelectorAll('.is-lit').length).toBe(0);
  });

  it('returns to neutral on Escape and on pointer leave', () => {
    const { fixture, host } = render();
    const map = host.querySelector('.eco-map') as HTMLElement;
    const node = host.querySelector<HTMLElement>('.eco-node[data-node="taskview"]') as HTMLElement;

    pointer(node, 'pointerenter');
    fixture.detectChanges();
    expect(map.getAttribute('data-active')).toBe('taskview');

    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(map.hasAttribute('data-active')).toBe(false);

    pointer(node, 'pointerenter');
    fixture.detectChanges();
    expect(map.getAttribute('data-active')).toBe('taskview');

    pointer(node, 'pointerleave');
    fixture.detectChanges();
    expect(map.hasAttribute('data-active')).toBe(false);
  });

  it('keeps the neutral diagram on a touch screen', () => {
    const { fixture, host } = render();
    const map = host.querySelector('.eco-map') as HTMLElement;
    const node = host.querySelector<HTMLElement>('.eco-node[data-node="n8n"]') as HTMLElement;

    pointer(node, 'pointerenter', 'touch');
    pointer(node, 'pointerleave', 'touch');
    fixture.detectChanges();

    expect(map.hasAttribute('data-active')).toBe(false);
    expect(host.querySelectorAll('.is-lit').length).toBe(0);
  });

  it('leaves the whole map lit when the house itself is hovered', () => {
    const language = TestBed.inject(LanguageService);
    const house = language.ecosystem().center;
    const { fixture, host } = render();
    const map = host.querySelector('.eco-map') as HTMLElement;
    const centre = host.querySelector<HTMLElement>('.eco-centre') as HTMLElement;

    pointer(centre, 'pointerenter');
    fixture.detectChanges();

    expect(centre.textContent?.trim()).toBe(house.name);
    // The house is the whole map: nothing is singled out, so nothing is dimmed.
    expect(map.hasAttribute('data-active')).toBe(false);
  });
});

describe('ecosystem map geometry', () => {
  class FakeResizeObserver {
    static readonly instances: FakeResizeObserver[] = [];

    constructor(private readonly callback: () => void) {
      FakeResizeObserver.instances.push(this);
    }

    observe(): void {}

    unobserve(): void {}

    disconnect(): void {}

    fire(): void {
      this.callback();
    }
  }

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
    FakeResizeObserver.instances.length = 0;
    TestBed.configureTestingModule({ imports: [EcosystemMap] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    document.documentElement.lang = 'en';
  });

  function box(left: number, top: number, width: number, height: number): DOMRect {
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    } as DOMRect;
  }

  it('points every connector at the node it measured, and follows a layout change', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);

    const fixture = TestBed.createComponent(EcosystemMap);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();

    const host = fixture.nativeElement as HTMLElement;
    const map = host.querySelector('.eco-map') as HTMLElement;
    const house = host.querySelector('.eco-centre') as HTMLElement;
    const node = host.querySelector<HTMLElement>('.eco-node[data-node="forgejo"]') as HTMLElement;
    const link = host.querySelector<SVGPathElement>('.eco-link[data-node="forgejo"]') as SVGPathElement;
    const before = link.getAttribute('d');

    // Unmeasured layout keeps the ring the template rendered.
    expect(before).toBe(link.getAttribute('d'));

    map.getBoundingClientRect = () => box(0, 0, 1000, 500);
    house.getBoundingClientRect = () => box(450, 200, 100, 100);
    node.getBoundingClientRect = () => box(50, 225, 100, 50);

    FakeResizeObserver.instances.at(-1)?.fire();

    // The house at the centre of the box, the node at 10% of its width, and the
    // elbow pulled 55% of the way along each side.
    expect(link.getAttribute('d')).toBe('M50 50 C28 50 32 50 10 50');
    expect(link.getAttribute('d')).not.toBe(before);
  });

  it('keeps the ring when the platform cannot measure at all', () => {
    const fixture = TestBed.createComponent(EcosystemMap);
    fixture.detectChanges();
    TestBed.inject(ApplicationRef).tick();

    const host = fixture.nativeElement as HTMLElement;
    const link = host.querySelector<SVGPathElement>('.eco-link') as SVGPathElement;

    expect((link.getAttribute('d') ?? '').trim().length).toBeGreaterThan(0);
    expect(link.getAttribute('d')).toContain('M50 50');
  });
});

describe('ecosystem map styles', () => {
  const highlight = mapStyles.slice(mapStyles.indexOf('data-active'));

  it('dims the rest of the diagram without hiding it', () => {
    const dimmed = highlight.match(/data-active[^{]*\.eco-node:not\(\.is-lit\)\s*\{([^}]*)\}/);
    const value = Number(dimmed?.[1].match(/opacity\(\s*(0?\.\d+)\s*\)/)?.[1] ?? '0');

    expect(dimmed).not.toBeNull();
    expect(value).toBeGreaterThanOrEqual(0.4);
    expect(highlight).not.toContain('visibility: hidden');
    expect(highlight).not.toContain('display: none');
  });

  it('lights the node with a focus ring the stylesheet never removes', () => {
    expect(mapStyles).toMatch(/\.eco-node:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--focus\)/);
    expect(mapStyles).not.toMatch(/outline:\s*none/);
  });

  it('transitions the highlight only when motion is welcome', () => {
    const moving = Array.from(
      mapStyles.matchAll(/@media \(prefers-reduced-motion: no-preference\)\s*\{([\s\S]*?)\n\}/g),
      (match) => match[1],
    );

    expect(moving.length).toBeGreaterThan(0);
    expect(moving.some((block) => block.includes('transition'))).toBe(true);
  });
});
