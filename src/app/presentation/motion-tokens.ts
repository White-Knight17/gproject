/**
 * The motion facts that need no engine: the timing tokens `src/styles.css` also
 * declares, and the one decision about whether motion is welcome at all.
 *
 * They live apart from `motion.ts` because the *shell* imports this file:
 * `RouteCurtain` runs from the first paint, and pulling `motion.ts` in would drag
 * anime.js into the initial bundle. The engine belongs to the lazy pages that
 * actually animate. `motion.ts` re-exports everything here, so a component still
 * has a single surface to import from, and this file never imports anime.js.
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
 * `--motion-page` of `src/styles.css`, in the same unit: one route turn.
 *
 * Read by `RouteCurtain` to hold its arming property until the named animations
 * the browser starts after the turn have actually run.
 */
export const MOTION_PAGE_MS = 420;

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
 * Whether the whole document must stay still: the visitor asked for reduced
 * motion, or the document was put in the explicit `data-motion="still"` state
 * that `src/styles.css` already honours for the page turn.
 *
 * A component that gates its own entrance answers only the visitor's preference
 * (`prefersReducedMotion()`); this answers the question a document-level surface
 * has to ask — "may anything move at all?" — in one place, so the page turn, the
 * card-to-hero morph and the route curtain cannot answer it differently.
 */
export function motionIsStill(): boolean {
  if (prefersReducedMotion()) {
    return true;
  }

  if (typeof document === 'undefined') {
    return true;
  }

  return document.documentElement.getAttribute('data-motion') === 'still';
}
