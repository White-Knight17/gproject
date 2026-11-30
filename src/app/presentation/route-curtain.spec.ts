import { TestBed } from '@angular/core/testing';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { Subject } from 'rxjs';
import { MOTION_PAGE_MS } from './motion-tokens';
import { CURTAIN_KEYFRAMES, CURTAIN_SWEEP_PROPERTY, RouteCurtain } from './route-curtain';

type TransitionDocument = { startViewTransition?: (callback?: unknown) => unknown };

const camera = new Subject<unknown>();
const routerStub = { events: camera.asObservable(), url: '/' };

function sweep(): string {
  return document.documentElement.style.getPropertyValue(CURTAIN_SWEEP_PROPERTY);
}

/** The platform the router would run a transition on, added and removed by a test. */
function transitionDocument(): TransitionDocument {
  return document as unknown as TransitionDocument;
}

function offerViewTransitions(): void {
  transitionDocument().startViewTransition = () => ({});
}

function withdrawViewTransitions(): void {
  delete transitionDocument().startViewTransition;
}

function startNavigation(url: string): void {
  camera.next(new NavigationStart(1, url));
}

describe('RouteCurtain', () => {
  beforeEach(() => {
    localStorage.clear();
    routerStub.url = '/';
    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));
    offerViewTransitions();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: routerStub }],
    });
  });

  afterEach(() => {
    TestBed.inject(RouteCurtain).release();
    withdrawViewTransitions();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
  });

  function curtain(): RouteCurtain {
    return TestBed.inject(RouteCurtain);
  }

  it('arms the gold rule for a navigation between two routes that share no element', () => {
    curtain();

    startNavigation('/about');

    expect(sweep()).toBe(CURTAIN_KEYFRAMES);
  });

  it('leaves the gold rule alone when a program page is either end of the trip', () => {
    const toProgram = TestBed.inject(RouteCurtain);
    startNavigation('/apps/g-music');

    expect(sweep()).toBe('');

    toProgram.release();
    routerStub.url = '/apps/g-music';
    startNavigation('/');

    expect(sweep()).toBe('');
  });

  it('reads a program route through a query or a fragment', () => {
    curtain();

    startNavigation('/apps/g-music?ref=home');

    expect(sweep()).toBe('');
  });

  it('does not sweep when the route itself does not change', () => {
    curtain();

    startNavigation('/#apps');

    expect(sweep()).toBe('');
  });

  it('does not sweep without the View Transitions API, so navigation stays plain', () => {
    withdrawViewTransitions();
    curtain();

    startNavigation('/about');

    expect(sweep()).toBe('');
  });

  it('does not sweep under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));
    curtain();

    startNavigation('/about');

    expect(sweep()).toBe('');
  });

  it('does not sweep in the explicit still state', () => {
    document.documentElement.setAttribute('data-motion', 'still');
    curtain();

    startNavigation('/about');

    expect(sweep()).toBe('');
  });

  it('releases the gold rule once the turn is over', () => {
    vi.useFakeTimers();
    curtain();

    startNavigation('/about');
    expect(sweep()).toBe(CURTAIN_KEYFRAMES);

    camera.next(new NavigationEnd(1, '/about', '/about'));
    vi.advanceTimersByTime(MOTION_PAGE_MS * 2);

    expect(sweep()).toBe('');
  });

  it('releases the gold rule when the navigation is cancelled or fails', () => {
    vi.useFakeTimers();

    curtain();
    startNavigation('/about');
    camera.next(new NavigationCancel(1, '/about', 'guard'));
    vi.advanceTimersByTime(MOTION_PAGE_MS * 2);

    expect(sweep()).toBe('');

    startNavigation('/about');
    camera.next(new NavigationError(1, '/about', new Error('boom')));
    vi.advanceTimersByTime(MOTION_PAGE_MS * 2);

    expect(sweep()).toBe('');
  });

  it('releases the gold rule so a theme circle can never replay it', () => {
    const service = curtain();
    startNavigation('/about');

    service.release();

    expect(sweep()).toBe('');
  });

  it('keeps the arming property documented as the only thing it publishes', () => {
    expect(CURTAIN_SWEEP_PROPERTY).toBe('--curtain-sweep');
    expect(CURTAIN_KEYFRAMES).toBe('curtain-sweep');
  });
});
