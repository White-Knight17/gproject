import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { onScroll } from 'animejs/events';
import { createDrawable } from 'animejs/svg';
import { createTimeline } from 'animejs/timeline';
import type { Timeline } from 'animejs/timeline';
import { set as setValues, stagger } from 'animejs/utils';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { createMotionScope, prefersReducedMotion } from '../motion';
import { RevealDirective } from '../reveal.directive';

/**
 * The failsafe of the scroll trigger, in milliseconds. The waves wait hidden
 * for the trigger, so a deep link that never delivers a scroll update would
 * leave them invisible; well before that reads as a broken page, the draw
 * simply plays.
 */
const TRIGGER_FAILSAFE_MS = 10000;

/** The gap between two wave draws: three figures, sequenced top to bottom. */
const WAVE_STAGGER_MS = 180;

/**
 * The feature strip (S4): alternating rows of image and copy.
 *
 * Odd rows keep the image on the right; even rows flip it to the left, so the
 * eye walks down the page instead of reading one repeated card. The image
 * slots are clearly marked placeholders until the owner records the real
 * screenshots — never a fake capture (AGENTS.md media rule).
 *
 * ## Motion (S8)
 *
 * The rows slide in from their own image side (the stylesheet owns the
 * direction, the shared reveal directive owns the timing), and each placeholder
 * wave draws itself when the section enters the viewport — the same
 * anime.js-on-scroll entrance the ecosystem map runs, with the same failsafe
 * and the same reduced-motion answer: the drawn state, at once, no animation
 * kept.
 */
@Component({
  selector: 'app-feature-strip',
  templateUrl: './feature-strip.html',
  styleUrl: './feature-strip.css',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureStrip {
  private readonly language = inject(LanguageService);
  private readonly host = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly copy = this.language.catalog.strings.features;

  private readonly motionAllowed = !prefersReducedMotion();

  constructor() {
    afterNextRender(() => this.choreograph());
  }

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  private choreograph(): void {
    if (!this.motionAllowed) {
      // Reduced motion: the stylesheet renders the drawn state and the reveal
      // directive shows the rows; nothing here may hide anything.
      return;
    }

    try {
      createMotionScope(this.host.nativeElement, this.destroyRef, () => {
        const drawables = createDrawable('.fshot-wave');

        setValues(drawables, { draw: '0 0' });

        const timeline = createTimeline({
          autoplay: onScroll({
            target: this.host.nativeElement,
            enter: 'bottom 88%',
          }),
        }).add(drawables, { draw: '0 1', duration: 1100, ease: 'inOut(2)', delay: stagger(WAVE_STAGGER_MS) }, 0);

        this.guardTrigger(timeline);
      });
    } catch {
      // A browser that refuses the choreography must not leave the waves hidden:
      // createDrawable is the only step that hid them, and it never ran.
    }
  }

  /** The scroll-trigger failsafe: an entrance the trigger never starts still plays. */
  private guardTrigger(timeline: Timeline): void {
    const failsafe = setTimeout(() => {
      if (timeline.began) {
        return;
      }

      timeline.play();
    }, TRIGGER_FAILSAFE_MS);

    this.destroyRef.onDestroy(() => clearTimeout(failsafe));
  }
}
