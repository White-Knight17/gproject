import { DestroyRef, Injectable, inject } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { LanguageService } from '../application/language.service';
import { MOTION_PAGE_MS, motionIsStill } from './motion-tokens';

/** The custom property that arms the `curtain-sweep` keyframes on `curtain`. */
export const CURTAIN_SWEEP_PROPERTY = '--curtain-sweep';

/** The keyframes name `src/styles.css` animates when that property is set. */
export const CURTAIN_KEYFRAMES = 'curtain-sweep';

/**
 * How long the property stays published after a navigation settles.
 *
 * The browser starts the named animations only after the Router's update callback
 * has rendered the new page, which lands a frame or two after `NavigationEnd`; the
 * sweep then runs for `--motion-page`. Publishing for the turn plus a margin covers
 * both, and releasing late is invisible: an armed property with no transition
 * behind it paints nothing.
 */
const RELEASE_DELAY_MS = MOTION_PAGE_MS + 120;

/**
 * The route curtain (S18): a gold rule that sweeps across while the page changes
 * between two routes that share no element.
 *
 * The name, the band and its keyframes live in `app.css` and `styles.css`; this
 * service decides *when* they are armed, and nothing else. It owns one custom
 * property, `--curtain-sweep`, which is `none` in the stylesheet, so:
 *
 * - a navigation between two shared-element-free routes publishes
 *   `curtain-sweep` for the length of the turn and releases it afterwards, on
 *   every outcome (`NavigationEnd`, `NavigationCancel`, `NavigationError`);
 * - a navigation that touches a program page — the routes that own an
 *   `app-<slug>` element — never arms it, because that trip has a shared element
 *   and the card-to-hero morph is the show;
 * - reduced motion, the explicit still state and a platform without the View
 *   Transitions API never arm it, and the property is never written inline then,
 *   so the stylesheet's own `none` still wins;
 * - `release()` exists for the one other surface that runs its own transition: the
 *   header calls it before starting a theme circle, so the circle cannot replay
 *   the curtain.
 *
 * Which routes own a shared element is read from the catalog (`hasPage`), not from
 * a second copy of the route table, so adding a program needs no change here.
 *
 * It is instantiated by the shell header — the only always-mounted navigation
 * surface — because a watcher of navigations has to outlive the routed pages.
 * That also makes it part of the initial bundle, which is why its two motion
 * facts come from `motion-tokens.ts` and never from `motion.ts`: importing the
 * engine surface here would ship anime.js eagerly.
 */
@Injectable({ providedIn: 'root' })
export class RouteCurtain {
  private readonly router = inject(Router);
  private readonly language = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);

  private releaseTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const events = this.router.events.subscribe((event) => this.observe(event));

    this.destroyRef.onDestroy(() => {
      events.unsubscribe();
      this.release();
    });
  }

  /** Hands the band back to `none`, whatever turn is in flight. */
  release(): void {
    this.clearTimer();

    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.style.removeProperty(CURTAIN_SWEEP_PROPERTY);
  }

  private observe(event: unknown): void {
    if (event instanceof NavigationStart) {
      // A new navigation supersedes whatever the previous one armed.
      this.release();
      this.armFor(event.url);
      return;
    }

    if (
      event instanceof NavigationEnd ||
      event instanceof NavigationCancel ||
      event instanceof NavigationError
    ) {
      this.scheduleRelease();
    }
  }

  private armFor(target: string): void {
    if (typeof document === 'undefined' || !this.canAnimate()) {
      return;
    }

    const from = pathOf(this.router.url);
    const to = pathOf(target);

    if (from === to || this.ownsSharedElement(from) || this.ownsSharedElement(to)) {
      return;
    }

    document.documentElement.style.setProperty(CURTAIN_SWEEP_PROPERTY, CURTAIN_KEYFRAMES);
  }

  private canAnimate(): boolean {
    if (typeof document.startViewTransition !== 'function') {
      return false;
    }

    return !motionIsStill();
  }

  /**
   * Whether a route belongs to a program that has a page — the routes that carry an
   * `app-<slug>` shared element. A planned program has no page, so its card is
   * unnamed and the trip to it is a curtain trip like any other.
   */
  private ownsSharedElement(path: string): boolean {
    return this.language.portfolioApps().some((app) => app.hasPage && app.href === path);
  }

  private scheduleRelease(): void {
    if (typeof document === 'undefined') {
      return;
    }

    if (document.documentElement.style.getPropertyValue(CURTAIN_SWEEP_PROPERTY) === '') {
      return;
    }

    this.clearTimer();
    this.releaseTimer = setTimeout(() => this.release(), RELEASE_DELAY_MS);
  }

  private clearTimer(): void {
    if (this.releaseTimer === null) {
      return;
    }

    clearTimeout(this.releaseTimer);
    this.releaseTimer = null;
  }
}

/** A route without its query and fragment, and never an empty string. */
function pathOf(url: string): string {
  const path = url.split(/[?#]/)[0] ?? '';

  return path === '' ? '/' : path;
}
