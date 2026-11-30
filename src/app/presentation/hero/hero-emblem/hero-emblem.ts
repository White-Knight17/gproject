import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { createDrawable } from 'animejs/svg';
import { createTimeline } from 'animejs/timeline';
import { set as setValues, stagger } from 'animejs/utils';
import { createMotionScope, prefersReducedMotion } from '../../motion';

/**
 * The stained-glass arch of the playbill: gold lintel, celadon clef, oxblood
 * rose. Decorative for assistive technology except for the single label the
 * parent passes in, which names the whole image.
 *
 * The entrance is one timeline: arch and trellis draw first, then the G, then the
 * clef, then the rose, overlapping enough to read as a single gesture. The markup
 * ships fully drawn, so a visitor without JavaScript — or one who asked for
 * reduced motion — sees the finished emblem and no animation is created.
 */
@Component({
  selector: 'app-hero-emblem',
  templateUrl: './hero-emblem.html',
  styleUrl: './hero-emblem.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroEmblem {
  readonly label = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.choreograph());
  }

  private mark(state: 'still' | 'animated'): void {
    this.host.nativeElement.setAttribute('data-motion', state);
  }

  private choreograph(): void {
    if (prefersReducedMotion()) {
      this.mark('still');
      return;
    }

    this.mark('animated');

    createMotionScope(this.host.nativeElement, this.destroyRef, () => {
      const arch = createDrawable('.em-arch path');
      const trellis = createDrawable('.em-trellis path');
      const clef = createDrawable('.em-clef path');
      const rose = createDrawable('.em-rose .rose-ink path');

      setValues('.pane, .em-g, .em-leaves, .rose-fill, .em-rose .leaf', { opacity: 0 });

      createTimeline()
        .add('.pane', { opacity: [0, 1], duration: 800 }, 0)
        .add(arch, { draw: '0 1', duration: 900, ease: 'inOut(2)', delay: stagger(100) }, 0)
        .add(trellis, { draw: '0 1', duration: 760, ease: 'inOut(2)', delay: stagger(110) }, 200)
        .add('.em-g', { opacity: [0, 1], duration: 560 }, 680)
        .add(clef, { draw: '0 1', duration: 760, ease: 'inOut(2)', delay: stagger(80) }, 880)
        .add('.em-leaves', { opacity: [0, 1], duration: 420 }, 1180)
        .add('.rose-fill', { opacity: [0, 0.92], duration: 420 }, 1260)
        .add('.em-rose .leaf', { opacity: [0, 0.5], duration: 420 }, 1300)
        .add(rose, { draw: '0 1', duration: 580, ease: 'inOut(2)', delay: stagger(60) }, 1320);
    });
  }
}
