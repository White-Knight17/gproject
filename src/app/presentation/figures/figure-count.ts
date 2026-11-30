import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { animate } from 'animejs/animation';
import { createMotionScope, prefersReducedMotion } from '../motion';

/** How long a figure takes to count up, in milliseconds. */
export const COUNT_MS = 900;

/**
 * The integer a figure states, or `null` when it is not a plain integer.
 *
 * Only a figure written as digits and nothing else counts: `18` does, while
 * `3.0.0` (a version), `18 themes` (a sentence) and `-4` do not. A figure this
 * function rejects is rendered exactly as the catalog wrote it, because a number
 * the data does not state is worse than no animation at all.
 */
export function figureValue(value: string): number | null {
  const trimmed = value.trim();

  return /^\d+$/.test(trimmed) ? Number.parseInt(trimmed, 10) : null;
}

/**
 * What the counter may show at `progress`.
 *
 * Clamped to the figure and rounded to whole steps, so the number on screen is
 * always an integer between zero and the value the catalog states — never a
 * figure the data does not support.
 */
export function countedText(target: number, progress: number): string {
  const clamped = Math.max(0, Math.min(target, progress));

  return String(Math.round(clamped));
}

/**
 * A figure of the page that counts up when it scrolls into view (S18).
 *
 * The value is the catalog's own string, and the visible text is that value from
 * the first render: the count does not hide the figure behind an animation, it
 * animates the number that is already there. The same value is repeated in an
 * `sr-only` span that the animation never touches, so assistive technology reads
 * the real number at every moment of the count — the visible layer is
 * `aria-hidden` and purely decorative.
 *
 * Degradations, all of them the finished figure:
 *
 * - reduced motion, or a platform that cannot answer the query: no animation, no
 *   inline style, the number is simply there;
 * - a figure that is not a plain integer, or a zero: rendered as plain text;
 * - a viewport observer that never fires, or one the platform refuses: nothing is
 *   hidden, the figure keeps its value;
 * - an engine that throws: the figure is set back to its exact value.
 */
@Component({
  selector: 'app-figure-count',
  templateUrl: './figure-count.html',
  styleUrls: ['./figure-count.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FigureCount {
  /** The figure exactly as the catalog states it. */
  readonly value = input.required<string>();

  /** The number to count to, or `null` when this figure is not a plain integer. */
  protected readonly count = computed(() => figureValue(this.value()));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly visual = viewChild<ElementRef<HTMLElement>>('visual');
  private readonly motionAllowed = !prefersReducedMotion();

  constructor() {
    afterNextRender(() => this.arm());
  }

  /** Starts the count when the figure comes into view; never hides it before. */
  private arm(): void {
    const target = this.count();
    const visual = this.visual()?.nativeElement;

    if (!this.motionAllowed || target === null || target === 0 || visual === undefined) {
      return;
    }

    const play = (): void => this.play(target, visual);

    if (!this.observe(play)) {
      play();
    }
  }

  /**
   * Watches the figure into the viewport and reports whether it could.
   *
   * `false` means the platform cannot observe: the count then runs at once rather
   * than never, because the figure on screen is correct either way.
   */
  private observe(enter: () => void): boolean {
    if (typeof IntersectionObserver !== 'function') {
      return false;
    }

    try {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) {
            return;
          }

          observer.disconnect();
          enter();
        },
        { threshold: 0.6 },
      );

      this.destroyRef.onDestroy(() => observer.disconnect());
      observer.observe(this.host.nativeElement);

      return true;
    } catch {
      return false;
    }
  }

  /** Counts the decorative layer from zero to the figure, inside a revertable scope. */
  private play(target: number, visual: HTMLElement): void {
    const counter = { value: 0 };

    try {
      createMotionScope(this.host.nativeElement, this.destroyRef, () => {
        animate(counter, {
          value: target,
          duration: COUNT_MS,
          ease: 'out(2)',
          onUpdate: () => {
            visual.textContent = countedText(target, counter.value);
          },
          onComplete: () => {
            visual.textContent = String(target);
          },
        });
      });
    } catch {
      // A browser that refuses the engine must not leave a partial number behind.
      visual.textContent = String(target);
    }
  }
}
