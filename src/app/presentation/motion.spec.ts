import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  HOUSE_EASE,
  MOTION_SLOW_MS,
  createMotionScope,
  prefersReducedMotion,
} from './motion';

describe('motion', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('treats a platform that cannot report the preference as reduced motion', () => {
    vi.stubGlobal('matchMedia', undefined);

    expect(prefersReducedMotion()).toBe(true);
  });

  it('follows the media query the platform reports', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, media: '' }));
    expect(prefersReducedMotion()).toBe(true);

    vi.stubGlobal('matchMedia', () => ({ matches: false, media: '' }));
    expect(prefersReducedMotion()).toBe(false);
  });

  it('mirrors the CSS motion tokens declared in styles.css', () => {
    expect(MOTION_SLOW_MS).toBe(700);
    expect(HOUSE_EASE(0)).toBeCloseTo(0, 3);
    expect(HOUSE_EASE(1)).toBeCloseTo(1, 3);
  });

  it('reverts the scope when the owning component is destroyed', () => {
    const root = document.createElement('div');
    const callbacks: Array<() => void> = [];
    const destroyRef = {
      onDestroy: (callback: () => void) => {
        callbacks.push(callback);
        return () => undefined;
      },
    } as unknown as DestroyRef;

    const scope = createMotionScope(root, destroyRef, () => undefined);
    const revert = vi.spyOn(scope, 'revert');

    expect(callbacks).toHaveLength(1);

    for (const callback of callbacks) {
      callback();
    }

    expect(revert).toHaveBeenCalledTimes(1);
  });
});
