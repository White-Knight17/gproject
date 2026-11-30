import { DestroyRef } from '@angular/core';
import { cubicBezier } from 'animejs/easings';
import { createScope } from 'animejs/scope';
import type { Scope } from 'animejs/scope';

/**
 * The motion foundation of the site: anime.js v4 behind one small surface.
 *
 * Components import the choreography factories they need (`createTimeline`,
 * `stagger`, `onScroll`, `svg.createDrawable`, `utils.set`) but never the
 * reduced-motion decision or the scope/teardown boilerplate: both live here, so
 * every animation on the site answers the same query and is reverted the same
 * way.
 *
 * ## View-transition ownership
 *
 * `styles.css` animates two document-level names, and each name has exactly one
 * owner. Never introduce a third, and never let one owner adopt the other's name:
 *
 * - **`root`** — the whole document. Only a theme change animates it, and only
 *   while `ThemeService.stageReveal()` has published `--theme-reveal-animation:
 *   theme-reveal` for that snapshot. The property is `none` otherwise, so a route
 *   change leaves `root` still instead of replaying the circle.
 * - **`page`** — the routed page wrapper in `app.html`, declared by `app.css`. A
 *   navigation animates `::view-transition-old(page)` / `new(page)` with the
 *   `page-turn-*` keyframes through `--page-in` / `--page-out`; a theme change
 *   mutes both so the page does not fade behind the circle. Shell pieces (header,
 *   grain, ground, footer) own no name at all: they cannot move with the page.
 *
 * Pointer motion is separate from both: `PointerResponseDirective` transforms the
 * element it is attached to, inside a scope created here.
 */

/** The same media query `styles.css` and `RevealDirective` already honour. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * `--motion-slow` of `src/styles.css`, read here as milliseconds because the
 * anime.js engine measures time in numbers, not CSS strings.
 */
export const MOTION_SLOW_MS = 700;

/** `--motion-fast` of `src/styles.css`, in the same unit. */
export const MOTION_FAST_MS = 160;

/**
 * `--motion-ease` of `src/styles.css`, as a real v4 easing function:
 * `cubic-bezier(0.2, 0.8, 0.3, 1)`.
 */
export const HOUSE_EASE = cubicBezier(0.2, 0.8, 0.3, 1);

/**
 * Whether motion must stay still.
 *
 * A platform that cannot answer the query (server render, a test environment
 * without `matchMedia`, an old browser) is treated as asking for reduced motion:
 * the final state is rendered and no animation is created, so nothing can be
 * left hidden by a decision this code could not make.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }

  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Runs `setup` inside a scope anchored at `root` and reverts it on destroy.
 *
 * Everything created in the callback — timelines, animations, scroll observers —
 * registers with the scope, so one `revert()` is the whole teardown and leaves no
 * inline style or listener behind. The scope defaults carry the house timing and
 * the house ease, so a child only names what it changes.
 */
export function createMotionScope(
  root: HTMLElement,
  destroyRef: DestroyRef,
  setup: (scope: Scope) => void,
): Scope {
  const scope = createScope({
    root,
    defaults: { duration: MOTION_SLOW_MS, ease: HOUSE_EASE },
  });

  scope.add(() => setup(scope));
  destroyRef.onDestroy(() => scope.revert());

  return scope;
}
