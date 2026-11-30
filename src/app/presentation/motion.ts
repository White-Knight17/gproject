import { DestroyRef } from '@angular/core';
import { cubicBezier } from 'animejs/easings';
import { createScope } from 'animejs/scope';
import type { Scope } from 'animejs/scope';
import { MOTION_SLOW_MS } from './motion-tokens';

/**
 * The motion foundations that need no engine — the timing tokens of
 * `src/styles.css` and the reduced-motion decision — are re-exported here, so a
 * component has exactly one module to import from. They are defined in
 * `motion-tokens.ts` because the shell (`RouteCurtain`) needs them without
 * pulling anime.js into the initial bundle.
 */
export {
  MOTION_FAST_MS,
  MOTION_PAGE_MS,
  MOTION_SLOW_MS,
  REDUCED_MOTION_QUERY,
  motionIsStill,
  prefersReducedMotion,
} from './motion-tokens';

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
 * `styles.css` and `app.css` animate four document-level names, and each name has
 * exactly one owner. Never introduce a fifth, and never let one owner adopt
 * another's name:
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
 * - **`app-<slug>`** — a shared element, not a surface: the application card of
 *   the home index and the hero of that program's page carry the same name
 *   (`presentation/shared-element.directive.ts`), so the card becomes the page
 *   while `page` keeps its own turn underneath. It is never applied under reduced
 *   motion or the still state, so no morph is created at all then.
 * - **`curtain`** — the route curtain's band in the shell (`app.css`). A gold rule
 *   is painted on `::view-transition-group(curtain)` and swept across, and only
 *   `RouteCurtain` (`presentation/route-curtain.ts`) arms it, for a navigation
 *   between two routes that share no element. Like `app-<slug>` it is never armed
 *   when motion is still, and a theme change finds `--curtain-sweep: none`.
 *
 * Pointer motion is separate from all four: `PointerResponseDirective` transforms
 * the element it is attached to, inside a scope created here.
 */

/**
 * `--motion-ease` of `src/styles.css`, as a real v4 easing function:
 * `cubic-bezier(0.2, 0.8, 0.3, 1)`.
 */
export const HOUSE_EASE = cubicBezier(0.2, 0.8, 0.3, 1);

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
