import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Hero } from './hero/hero';
import { REVEAL_PENDING_CLASS, REVEAL_VISIBLE_CLASS, RevealDirective } from './reveal.directive';

interface FakeEntry {
  readonly isIntersecting: boolean;
  readonly target: Element;
}

type FakeCallback = (entries: FakeEntry[]) => void;

class FakeIntersectionObserver {
  static readonly instances: FakeIntersectionObserver[] = [];

  private readonly targets: Element[] = [];

  constructor(private readonly callback: FakeCallback) {
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.targets.push(target);
  }

  unobserve(target: Element): void {
    const index = this.targets.indexOf(target);

    if (index >= 0) {
      this.targets.splice(index, 1);
    }
  }

  disconnect(): void {
    this.targets.length = 0;
  }

  takeRecords(): FakeEntry[] {
    return [];
  }

  enterViewport(): void {
    this.callback(this.targets.map((target) => ({ isIntersecting: true, target })));
  }
}

function renderHero(): { fixture: ReturnType<typeof TestBed.createComponent<Hero>>; host: HTMLElement } {
  const fixture = TestBed.createComponent(Hero);
  fixture.detectChanges();
  TestBed.inject(ApplicationRef).tick();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('RevealDirective', () => {
  beforeEach(() => {
    localStorage.clear();
    FakeIntersectionObserver.instances.length = 0;
    TestBed.configureTestingModule({ imports: [Hero, RevealDirective] });
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    FakeIntersectionObserver.instances.length = 0;
  });

  it('hides nothing when IntersectionObserver is unavailable', () => {
    const { host } = renderHero();

    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBe(0);
    expect(host.querySelectorAll(`.${REVEAL_VISIBLE_CLASS}`).length).toBe(0);
  });

  it('keeps everything visible when the visitor prefers reduced motion', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));

    const { host } = renderHero();

    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBe(0);
  });

  it('holds a block back until it enters the viewport, then reveals it', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const { host } = renderHero();
    const pending = host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`);

    expect(pending.length).toBeGreaterThan(0);
    expect(host.querySelectorAll(`.${REVEAL_VISIBLE_CLASS}`).length).toBe(0);

    for (const observer of FakeIntersectionObserver.instances) {
      observer.enterViewport();
    }

    expect(host.querySelectorAll(`.${REVEAL_VISIBLE_CLASS}`).length).toBe(pending.length);
  });

  it('publishes the hidden state before the render instead of after it', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const fixture = TestBed.createComponent(Hero);
    const host = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();

    // The class is on the host as soon as the directive is constructed, so the
    // first painted frame is already the hidden one; nothing flashes.
    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBeGreaterThan(0);

    TestBed.inject(ApplicationRef).tick();

    expect(FakeIntersectionObserver.instances.length).toBeGreaterThan(0);
  });

  it('keeps the block visible when the observer refuses to be created', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor() {
          throw new Error('no observer here');
        }
      },
    );
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));

    const { host } = renderHero();

    expect(host.querySelectorAll(`.${REVEAL_PENDING_CLASS}`).length).toBe(0);
  });
});
