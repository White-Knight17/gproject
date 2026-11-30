import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { animate } from 'animejs/animation';
import type { Scope } from 'animejs/scope';
import { createDrawable } from 'animejs/svg';
import { set as setValues, stagger } from 'animejs/utils';
import { HOUSE_EASE, createMotionScope, prefersReducedMotion } from './motion';

/**
 * The custom property `ThemeService.stageReveal()` publishes on the document
 * element while a theme circle holds its snapshot, and removes when it settles.
 *
 * It is the only state a directive outside the service can read, and it is enough:
 * `src/styles.css` declares `none` as the default, so a non-empty *inline* value
 * means a circle is open right now. The computed style cannot answer this — the
 * stylesheet would report `none` even while the inline property names the circle.
 */
export const THEME_CIRCLE_PROPERTY = '--theme-reveal-animation';

/** The ornament strokes this directive redraws. */
export const ORNAMENT_INK_SELECTOR = '.ornament-ink';

/** How long one ornament rule takes to redraw: the short end of the S18 budget. */
export const REINK_DURATION_MS = 240;

/** The gap between two rules, so they ink in sequence instead of as one flash. */
export const REINK_STAGGER_MS = 40;

/** The attributes the page is repainted through: one for the theme, one for the language. */
const TRIGGER_ATTRIBUTES = ['data-theme', 'lang'] as const;

/** How often the directive asks whether the theme circle is still open. */
const CIRCLE_POLL_MS = 60;

/**
 * How long it waits before redrawing anyway. The service releases its properties
 * on every outcome, so this only covers a platform that never answers; the ink is
 * a decoration and must not be lost because a snapshot hung.
 */
const CIRCLE_WAIT_LIMIT_MS = 2400;

/**
 * The page's ornaments re-ink themselves when the theme or the language changes
 * (S18): the ornamental rules of the header area and of the section dividers run a
 * short `svg.createDrawable()` pass, staggered, so the page looks re-drawn rather
 * than swapped. One directive serves every ornament (`[appOrnamentReink]`), not
 * one implementation per component.
 *
 * Three rules keep it from becoming noise or a bug:
 *
 * - **Never on the first paint.** The trigger is a `MutationObserver` on the two
 *   attributes the page is repainted through — `data-theme` and `lang` — so the
 *   first paint is not an event at all: the observer only reports a *change*, and
 *   the entrance keeps owning the way in. (An Angular `effect()` would answer the
 *   same question, and would pull ~1.9 kB of the reactive scheduler into the
 *   initial chunk for a decoration; the painted attribute is also the truthful
 *   source, because it is what the visitor actually sees.)
 * - **Never inside the theme circle's snapshot.** `ThemeService` runs a theme
 *   change through the View Transitions API and paints the new page from the DOM as
 *   it is during that snapshot. Redrawing then would bake a half-inked ornament
 *   into the first frame of the new theme, so the directive defers: it polls
 *   {@link THEME_CIRCLE_PROPERTY} until the circle releases it and redraws once it
 *   has settled.
 * - **Never under reduced motion.** No observer, no scope, no drawable pass: the
 *   ornament is the markup, at rest.
 *
 * Everything the redraws create lives inside a `createMotionScope()` that reverts
 * on destroy.
 */
@Directive({
  selector: '[appOrnamentReink]',
})
export class OrnamentReinkDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  private readonly motionAllowed = !prefersReducedMotion();

  private scope: Scope | null = null;
  private poll: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;
  private askedBeforeReady = false;

  constructor() {
    if (!this.motionAllowed) {
      return;
    }

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.clearPoll();
    });

    afterNextRender(() => this.arm());
    this.watch();
  }

  /** Redraws when the page is painted in another theme or language. */
  private watch(): void {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }

    const observer = new MutationObserver(() => this.schedule());

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [...TRIGGER_ATTRIBUTES],
    });

    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  /** Creates the one scope the redraws live in, and answers a change that came early. */
  private arm(): void {
    try {
      createMotionScope(this.host.nativeElement, this.destroyRef, (scope) => {
        this.scope = scope;
      });
    } catch {
      this.scope = null;
    }

    if (this.askedBeforeReady) {
      this.askedBeforeReady = false;
      this.schedule();
    }
  }

  /** Redraws now, or once the theme circle has settled. */
  private schedule(): void {
    if (this.destroyed) {
      return;
    }

    if (this.scope === null) {
      this.askedBeforeReady = true;
      return;
    }

    this.clearPoll();

    if (this.circleIsOpen()) {
      this.waitForCircle();
      return;
    }

    this.reink();
  }

  /**
   * Defers the redraw for as long as the circle holds its snapshot, and plays it
   * the moment the surface is released — or on {@link CIRCLE_WAIT_LIMIT_MS} if the
   * platform never reports back.
   */
  private waitForCircle(): void {
    const startedAt = Date.now();

    const step = (): void => {
      this.poll = null;

      if (this.destroyed) {
        return;
      }

      if (!this.circleIsOpen() || Date.now() - startedAt > CIRCLE_WAIT_LIMIT_MS) {
        this.reink();
        return;
      }

      this.poll = setTimeout(step, CIRCLE_POLL_MS);
    };

    this.poll = setTimeout(step, CIRCLE_POLL_MS);
  }

  private clearPoll(): void {
    if (this.poll === null) {
      return;
    }

    clearTimeout(this.poll);
    this.poll = null;
  }

  private circleIsOpen(): boolean {
    if (typeof document === 'undefined') {
      return false;
    }

    const value = document.documentElement.style.getPropertyValue(THEME_CIRCLE_PROPERTY).trim();

    return value !== '' && value !== 'none';
  }

  private reink(): void {
    const scope = this.scope;

    if (this.destroyed || scope === null) {
      return;
    }

    const paths = this.host.nativeElement.querySelectorAll<SVGPathElement>(ORNAMENT_INK_SELECTOR);

    if (paths.length === 0) {
      return;
    }

    // The drawable pass, the start value and the animation are created inside the
    // scope, so the teardown restores the rules exactly as the page shipped them.
    scope.execute(() => {
      const drawables = createDrawable(paths);

      setValues(drawables, { draw: '0 0' });
      animate(drawables, {
        draw: '0 1',
        duration: REINK_DURATION_MS,
        delay: stagger(REINK_STAGGER_MS),
        ease: HOUSE_EASE,
      });
    });
  }
}
