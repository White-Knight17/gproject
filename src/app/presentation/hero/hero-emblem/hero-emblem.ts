import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Renderer2,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { createAnimatable } from 'animejs/animatable';
import { createDrawable } from 'animejs/svg';
import { createTimeline } from 'animejs/timeline';
import type { Timeline } from 'animejs/timeline';
import { set as setValues, stagger } from 'animejs/utils';
import { HOUSE_EASE, MOTION_FAST_MS, createMotionScope, prefersReducedMotion } from '../../motion';
import { pointerResponseAllowed } from '../../pointer-response.directive';

/**
 * The ceiling of the parallax drift, in viewBox units.
 *
 * The drawing is 320 units wide and renders at no more than 420 px, so one unit is
 * at most 1.31 px and this ceiling is at most ~7.9 px of travel — small enough to
 * be felt and never enough to pull the emblem out of its frame (the `svg` clips to
 * its viewBox, so nothing can spill into the layout either).
 */
export const PARALLAX_MAX_UNITS = 6;

/**
 * How the ceiling is shared between the groups: the further back the layer, the
 * less it answers. This differential *is* the depth — one common offset would read
 * as the whole drawing sliding.
 */
const PARALLAX_LAYERS: ReadonlyArray<{ readonly layer: string; readonly share: number }> = [
  { layer: '.em-trellis', share: 0.3 },
  { layer: '.em-g', share: 0.5 },
  { layer: '.em-clef', share: 0.7 },
  { layer: '.em-leaves', share: 0.85 },
  { layer: '.em-rose', share: 1 },
];

/** The per-channel settle of the drift: the house fast beat, so the pointer feels answered. */
const DRIFT_SETTLE = { duration: MOTION_FAST_MS, ease: HOUSE_EASE };

/** When the rose starts to open: the tail of the entrance, after the clef. */
const BLOOM_START_MS = 1240;

/** The gap between two petals: twelve of them open inside ~700 ms. */
const PETAL_STAGGER_MS = 62;

/** How long one petal takes to unfurl. */
const PETAL_DURATION_MS = 440;

/** The leaves follow the last petal, then settle. */
const LEAVES_DELAY_MS = 120;
const LEAVES_DURATION_MS = 360;

/**
 * The three whorls of the rose, outermost first, with the fold each petal starts
 * from. The outer whorl is barely folded so the bloom reads as opening from the
 * outside in; the inner whorl starts deep inside the body of the flower.
 */
const ROSE_WHORLS: ReadonlyArray<{
  readonly whorl: string;
  readonly count: number;
  readonly fold: { readonly scale: number; readonly rotate: string };
}> = [
  { whorl: 'outer', count: 5, fold: { scale: 0.66, rotate: '-14deg' } },
  { whorl: 'middle', count: 4, fold: { scale: 0.52, rotate: '-20deg' } },
  { whorl: 'inner', count: 3, fold: { scale: 0.4, rotate: '-26deg' } },
];

/** The petals of one whorl, in the document order the stagger follows. */
function petalsOf(whorl: string): string {
  return `.em-rose .petal[data-whorl='${whorl}']`;
}

/**
 * The stained-glass arch of the playbill: gold lintel, celadon clef, oxblood
 * rose. Decorative for assistive technology except for the single label the
 * parent passes in, which names the whole image.
 *
 * The entrance is one timeline: arch and trellis draw first, then the G, then the
 * clef, then the rose *blooms* — twelve petals in three whorls, outermost first,
 * 62 ms apart, with the leaves settling after the last one. The markup ships fully
 * drawn and fully bloomed, so a visitor without JavaScript — or one who asked for
 * reduced motion — sees the finished emblem and no animation is created.
 *
 * The entrance is gated before the first paint (`data-motion="pending"` from the
 * constructor, see `motion-gate.css`): every stroke of the emblem is animated, so
 * the whole drawing is the gate. Without it the finished emblem painted for one
 * frame and then hid itself to draw in — the flash the owner reported.
 *
 * Once the entrance is over the groups drift a few pixels under the pointer, each
 * by its own share of {@link PARALLAX_MAX_UNITS}. Pointer, not scroll: the drift
 * then costs nothing while the visitor is not over the emblem, needs one
 * measurement per entry instead of one per scroll frame, and does not compete with
 * the scroll-driven connector drawing of the ecosystem map. A device without a
 * fine pointer, and the reduced-motion path, get no listener at all.
 */
@Component({
  selector: 'app-hero-emblem',
  templateUrl: './hero-emblem.html',
  styleUrls: ['./hero-emblem.css', '../../motion-gate.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroEmblem {
  readonly label = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);
  private readonly motionAllowed = !prefersReducedMotion();

  constructor() {
    this.mark(this.motionAllowed ? 'pending' : 'still');
    afterNextRender(() => this.choreograph());
  }

  private mark(state: 'pending' | 'still' | 'animated'): void {
    this.host.nativeElement.setAttribute('data-motion', state);
  }

  private choreograph(): void {
    if (!this.motionAllowed) {
      this.mark('still');
      return;
    }

    try {
      createMotionScope(this.host.nativeElement, this.destroyRef, () => {
        const arch = createDrawable('.em-arch path');
        const trellis = createDrawable('.em-trellis path');
        const clef = createDrawable('.em-clef path');

        setValues('.pane, .em-g, .em-leaves', { opacity: 0 });
        setValues('.em-rose .leaf', { opacity: 0, scale: 0.86 });
        for (const whorl of ROSE_WHORLS) {
          setValues(petalsOf(whorl.whorl), { opacity: 0, ...whorl.fold });
        }

        const timeline = createTimeline()
          .add('.pane', { opacity: [0, 1], duration: 800 }, 0)
          .add(arch, { draw: '0 1', duration: 900, ease: 'inOut(2)', delay: stagger(100) }, 0)
          .add(trellis, { draw: '0 1', duration: 760, ease: 'inOut(2)', delay: stagger(110) }, 200)
          .add('.em-g', { opacity: [0, 1], duration: 560 }, 680)
          .add(clef, { draw: '0 1', duration: 760, ease: 'inOut(2)', delay: stagger(80) }, 880)
          .add('.em-leaves', { opacity: [0, 1], duration: 420 }, 1180)
          .add('.rose-fill', { opacity: [0, 0.92], duration: 420 }, BLOOM_START_MS);

        this.bloom(timeline);
        this.parallax();

        // The dash offsets and the hidden opacities are written, so the gate can be
        // released without a frame of finished artwork.
        this.mark('animated');
      });
    } catch {
      // A browser that refuses the choreography must not leave the emblem hidden.
      this.settle();
    }
  }

  /**
   * The tail of the entrance: the petals open whorl by whorl, outermost first,
   * and the leaves settle once the last petal has begun.
   */
  private bloom(timeline: Timeline): void {
    let at = BLOOM_START_MS;
    let lastPetal = at;

    for (const whorl of ROSE_WHORLS) {
      timeline.add(
        petalsOf(whorl.whorl),
        {
          scale: 1,
          rotate: '0deg',
          opacity: [0, 1],
          duration: PETAL_DURATION_MS,
          ease: 'out(2)',
          delay: stagger(PETAL_STAGGER_MS),
        },
        at,
      );

      lastPetal = at + (whorl.count - 1) * PETAL_STAGGER_MS;
      at = lastPetal + PETAL_STAGGER_MS;
    }

    timeline.add(
      '.em-rose .leaf',
      { opacity: [0, 0.5], scale: [0.86, 1], duration: LEAVES_DURATION_MS, ease: 'out(2)' },
      lastPetal + LEAVES_DELAY_MS,
    );
  }

  /**
   * The layer parallax. The rect is measured on entry, not per move, so following
   * the pointer costs no layout read; each group then eases to its own share of
   * the ceiling, and every group returns to rest when the pointer leaves.
   */
  private parallax(): void {
    if (!pointerResponseAllowed()) {
      return;
    }

    const svg = this.host.nativeElement.querySelector<SVGSVGElement>('svg.draw');

    if (!svg) {
      return;
    }

    const layers = PARALLAX_LAYERS.flatMap(({ layer, share }) => {
      const element = svg.querySelector(layer);

      return element
        ? [{ live: createAnimatable(element, { x: DRIFT_SETTLE, y: DRIFT_SETTLE }), share }]
        : [];
    });

    if (layers.length === 0) {
      return;
    }

    let rect = svg.getBoundingClientRect();

    const follow = (event: PointerEvent): void => {
      const halfWidth = rect.width / 2 || 1;
      const halfHeight = rect.height / 2 || 1;
      const across = clamp((event.clientX - (rect.left + halfWidth)) / halfWidth);
      const down = clamp((event.clientY - (rect.top + halfHeight)) / halfHeight);

      for (const { live, share } of layers) {
        live['x'](across * PARALLAX_MAX_UNITS * share);
        live['y'](down * PARALLAX_MAX_UNITS * share);
      }
    };

    const rest = (): void => {
      for (const { live } of layers) {
        live['x'](0);
        live['y'](0);
      }
    };

    const measure = (): void => {
      rect = svg.getBoundingClientRect();
    };

    const unlisten = [
      this.renderer.listen(svg, 'pointerenter', measure),
      this.renderer.listen(svg, 'pointermove', follow),
      this.renderer.listen(svg, 'pointerleave', rest),
      this.renderer.listen(svg, 'pointercancel', rest),
    ];

    this.destroyRef.onDestroy(() => {
      for (const off of unlisten) {
        off();
      }
    });
  }

  /** The failure path: the drawing at its final values, read from this host only. */
  private settle(): void {
    const host = this.host.nativeElement;
    const strokes = host.querySelectorAll('.em-arch path, .em-trellis path, .em-clef path');

    setValues(createDrawable(strokes), { draw: '0 1' });
    setValues(host.querySelectorAll('.pane, .em-g, .em-leaves'), { opacity: 1 });
    setValues(host.querySelectorAll('.rose-fill'), { opacity: 0.92 });
    setValues(host.querySelectorAll('.em-rose .petal'), { opacity: 1, scale: 1, rotate: '0deg' });
    setValues(host.querySelectorAll('.em-rose .leaf'), { opacity: 0.5, scale: 1 });

    this.mark('still');
  }
}

/** A pointer offset keeps its sign and loses everything past the edge of the box. */
function clamp(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
