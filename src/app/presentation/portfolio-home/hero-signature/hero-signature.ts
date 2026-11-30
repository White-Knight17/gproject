import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core';
import { createTimeline } from 'animejs/timeline';
import { stagger } from 'animejs/utils';
import { createMotionScope, prefersReducedMotion } from '../../motion';

/** How far apart the glyphs ink themselves, in milliseconds. */
const GLYPH_STAGGER_MS = 55;

/**
 * The signature of the home hero.
 *
 * The name is rendered as per-letter spans and settled in by one anime.js
 * timeline: each glyph rises a little and its ink sharpens, staggered. The
 * letters stay decorative to assistive technology (`aria-hidden`), so a screen
 * reader reads the single `sr-only` name instead of an alphabet. Without
 * JavaScript, or under reduced motion, the letters are simply inked.
 */
@Component({
  selector: 'app-hero-signature',
  templateUrl: './hero-signature.html',
  styleUrl: './hero-signature.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSignature {
  /** The name to sign with. */
  readonly name = input.required<string>();

  /**
   * One entry per rendered glyph. `Array.from` walks code points, so an accented
   * letter or an emoji never splits into two halves.
   */
  protected readonly letters = computed(() => Array.from(this.name()));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.choreograph());
  }

  private mark(state: 'still' | 'animated'): void {
    this.host.nativeElement.setAttribute('data-motion', state);
  }

  private choreograph(): void {
    const glyphs = this.host.nativeElement.querySelectorAll<HTMLElement>('.sig-letter');

    if (prefersReducedMotion() || glyphs.length === 0) {
      this.mark('still');
      return;
    }

    this.mark('animated');

    createMotionScope(this.host.nativeElement, this.destroyRef, () => {
      createTimeline()
        .add(glyphs, {
          opacity: [0, 1],
          y: [7, 0],
          filter: ['blur(4px)', 'blur(0px)'],
          duration: 520,
          delay: stagger(GLYPH_STAGGER_MS),
        });
    });
  }
}
