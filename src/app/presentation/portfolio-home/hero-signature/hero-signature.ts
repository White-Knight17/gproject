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
import { set as setValues, stagger } from 'animejs/utils';
import { createMotionScope, prefersReducedMotion } from '../../motion';

/**
 * When the first glyph hits the baseline, counted from the first painted frame.
 * Everything else in the choreography is positioned against this beat.
 */
export const IMPACT_MS = 520;

/** The reading budget: the whole name has to be formed by this point. */
export const NAME_DEADLINE_MS = 1400;

/** How long one trailing glyph takes to settle once its own turn comes. */
export const GLYPH_SETTLE_MS = 340;

/** The assembly stagger stays inside the range the brief asks for. */
export const GLYPH_STAGGER_MIN_MS = 40;
export const GLYPH_STAGGER_MAX_MS = 60;

/** Floor of the settle, so a name longer than the plan still reads. */
const GLYPH_SETTLE_MIN_MS = 200;

/** Where the falling glyph starts, in pixels above its final baseline. */
const DROP_FROM_PX = -200;

/** The squash the impact leaves on the falling glyph. */
const SQUASH_SCALE_Y = 0.82;
const SQUASH_MS = 150;

/** The two bounces after the impact: decreasing amplitude, decreasing length. */
const BOUNCE_HEIGHT_PX = [26, 9] as const;
const BOUNCE_UP_MS = [200, 160] as const;
const BOUNCE_DOWN_MS = [190, 150] as const;

/** Where a trailing glyph starts: just above its line, slightly out of focus. */
const RISE_FROM_PX = -16;
const RISE_BLUR_PX = 5;

/** How the glyphs and the timeline are divided up, as numbers the tests read. */
export interface SignaturePlan {
  /** When the first glyph reaches the baseline. */
  readonly impactAt: number;
  /** Gap between two neighbouring glyphs of the assembly. */
  readonly stagger: number;
  /** How long one trailing glyph takes to settle. */
  readonly settle: number;
  /** When the last glyph is fully formed: the end of the whole choreography. */
  readonly end: number;
}

/**
 * The choreography budget, derived from the length of the name.
 *
 * The drop is a fixed beat; the assembly has to fit the rest of the budget, so the
 * stagger and the per-glyph settle are computed together. Both are clamped: the
 * stagger never leaves the range the brief asks for, and the settle never drops
 * below {@link GLYPH_SETTLE_MIN_MS}, so a long name degrades into a legible
 * sequence instead of a flicker. The owner's display name (17 glyphs) lands
 * exactly on {@link NAME_DEADLINE_MS}; up to 19 glyphs the deadline is met, and
 * past that the two floors win — which is the only honest thing to do, because a
 * sub-40 ms stagger is not a stagger any more.
 */
export function signaturePlan(glyphCount: number): SignaturePlan {
  const trailing = Math.max(0, glyphCount - 1);

  if (trailing === 0) {
    return {
      impactAt: IMPACT_MS,
      stagger: GLYPH_STAGGER_MAX_MS,
      settle: GLYPH_SETTLE_MS,
      end: IMPACT_MS,
    };
  }

  const share = (NAME_DEADLINE_MS - IMPACT_MS - GLYPH_SETTLE_MS) / trailing;
  const step = clamp(Math.round(share), GLYPH_STAGGER_MIN_MS, GLYPH_STAGGER_MAX_MS);
  const lastStart = IMPACT_MS + step * (trailing - 1);
  const settle = clamp(NAME_DEADLINE_MS - lastStart, GLYPH_SETTLE_MIN_MS, GLYPH_SETTLE_MS);

  return { impactAt: IMPACT_MS, stagger: step, settle, end: lastStart + settle };
}

/**
 * The signature of the home hero.
 *
 * The name is per-glyph spans and one anime.js timeline. The **first glyph that is
 * not a space** falls from well above the line (accelerating), lands, squashes and
 * bounces twice with decreasing amplitude; on the first impact the remaining
 * glyphs assemble in sequence — staggered, each settling from a small upward
 * offset and a blur — so the name is literally formed by the impact.
 *
 * Reading is never gated on the motion: the glyph spans are in the flow from the
 * first paint, so the line box (and its height) is reserved, and the single
 * `sr-only` name is present from the start. Under reduced motion, or on a platform
 * that cannot report a preference, the timeline is never created and the finished
 * name is simply there.
 *
 * The entrance is gated before the first paint (`data-motion="pending"` from the
 * constructor, see `motion-gate.css`), which is what removes the flash: the
 * finished signature cannot paint for a frame and then hide itself.
 */
@Component({
  selector: 'app-hero-signature',
  templateUrl: './hero-signature.html',
  styleUrls: ['./hero-signature.css', '../../motion-gate.css'],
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

  /**
   * Which glyph falls: the first one that is not whitespace, so a name that opens
   * with a space still drops a real letter, and a rename needs no code change.
   * `-1` when the name carries no glyph at all, which simply animates nothing.
   */
  protected readonly dropIndex = computed(() => {
    const index = this.letters().findIndex((glyph) => glyph.trim().length > 0);
    return index < 0 ? -1 : index;
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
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
    const host = this.host.nativeElement;
    const drop = host.querySelector<HTMLElement>('.sig-drop');
    const trailing = Array.from(host.querySelectorAll<HTMLElement>('.sig-rise'));

    if (!this.motionAllowed || drop === null) {
      this.mark('still');
      return;
    }

    const plan = signaturePlan(trailing.length + 1);

    try {
      createMotionScope(host, this.destroyRef, () => {
        setValues(drop, { y: DROP_FROM_PX });
        setValues(trailing, { opacity: 0, y: RISE_FROM_PX, filter: `blur(${RISE_BLUR_PX}px)` });

        createTimeline({ onComplete: () => this.sharpen(trailing) })
          // The fall: accelerating, from above the line to the baseline.
          .add(drop, { y: [DROP_FROM_PX, 0], duration: plan.impactAt, ease: 'in(3)' }, 0)
          // The landing: squashed for an instant, then back to full height.
          .add(drop, { scaleY: [SQUASH_SCALE_Y, 1], duration: SQUASH_MS, ease: 'out(3)' }, plan.impactAt)
          // Two bounces, each shorter and lower than the one before it.
          .add(
            drop,
            {
              y: [
                { to: -BOUNCE_HEIGHT_PX[0], duration: BOUNCE_UP_MS[0], ease: 'out(2)' },
                { to: 0, duration: BOUNCE_DOWN_MS[0], ease: 'in(2)' },
              ],
            },
            plan.impactAt + SQUASH_MS,
          )
          .add(
            drop,
            {
              y: [
                { to: -BOUNCE_HEIGHT_PX[1], duration: BOUNCE_UP_MS[1], ease: 'out(2)' },
                { to: 0, duration: BOUNCE_DOWN_MS[1], ease: 'in(2)' },
              ],
            },
            plan.impactAt + SQUASH_MS + BOUNCE_UP_MS[0] + BOUNCE_DOWN_MS[0],
          )
          // The impact forms the name: the rest arrives behind it, in sequence.
          .add(
            trailing,
            {
              opacity: [0, 1],
              y: [RISE_FROM_PX, 0],
              filter: [`blur(${RISE_BLUR_PX}px)`, 'blur(0px)'],
              duration: plan.settle,
              delay: stagger(plan.stagger),
            },
            plan.impactAt,
          );

        // The start values are written, so the gate can go without a frame of
        // visible content: from here the inline values hold the hidden state.
        this.mark('animated');
      });
    } catch {
      // A browser that refuses the choreography must not leave the name hidden.
      this.unveil([drop, ...trailing]);
    }
  }

  /**
   * Drops the animation's blur once the name is formed: `blur(0px)` still forces
   * the glyphs to paint through a filter, and the signature is text, not an image.
   */
  private sharpen(glyphs: readonly HTMLElement[]): void {
    for (const glyph of glyphs) {
      glyph.style.removeProperty('filter');
    }
  }

  /** The failure path: the plain finished signature, no inline motion left over. */
  private unveil(glyphs: readonly HTMLElement[]): void {
    for (const glyph of glyphs) {
      glyph.style.removeProperty('opacity');
      glyph.style.removeProperty('transform');
      glyph.style.removeProperty('filter');
    }

    this.mark('still');
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
