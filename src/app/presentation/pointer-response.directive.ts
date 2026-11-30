import { DestroyRef, Directive, ElementRef, Renderer2, afterNextRender, inject, input } from '@angular/core';
import { createAnimatable } from 'animejs/animatable';
import { HOUSE_EASE, MOTION_FAST_MS, createMotionScope, prefersReducedMotion } from './motion';

/** Which pointer response a host asks for. */
export type PointerResponse = 'magnetic' | 'lift';

/** Devices that can point, not tap: a touch screen has no hover to follow. */
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

/** Ceiling of the magnetic follow, in pixels. */
export const MAGNETIC_MAX_PX = 6;

/** Ceiling of the card lift, in pixels. */
export const LIFT_MAX_PX = 4;

/** Ceiling of the card tilt, in degrees. */
export const TILT_MAX_DEG = 3;

/** How much of the pointer's distance from the centre the follow mirrors. */
const MAGNETIC_RATIO = 0.18;

/** The per-channel settle: the house fast beat, so the pointer feels answered. */
const SETTLE = { duration: MOTION_FAST_MS, ease: HOUSE_EASE };

/**
 * The pointer response of S18, restrained on purpose.
 *
 * One directive serves both shapes the site needs, never one copy per component:
 *
 * - `appPointer="magnetic"` — a primary action follows the pointer by at most
 *   {@link MAGNETIC_MAX_PX} and settles back to rest on `pointerleave` and on
 *   `blur`, so a keyboard visitor never leaves the button displaced.
 * - `appPointer="lift"` — an application card tilts and lifts under the pointer
 *   by at most {@link TILT_MAX_DEG} and {@link LIFT_MAX_PX}.
 *
 * The channels come from `createAnimatable()` inside a `createMotionScope()` of
 * `motion.ts`, so one `revert()` on destroy removes the inline transform. Nothing
 * is created at all — no listener, no inline style — when motion is reduced, when
 * the platform cannot report its preferences, or on a device without a fine
 * pointer: the host keeps its plain CSS hover and stays `data-pointer="still"`.
 *
 * The host is marked `data-pointer="active" | "still"` so a component stylesheet
 * can react: a host that CSS-transitions `transform` must drop it while the
 * follow is live, or each frame's write is smoothed into lag.
 */
@Directive({
  selector: '[appPointer]',
})
export class PointerResponseDirective {
  /** Which response this host wants. Defaults to the magnetic follow. */
  readonly appPointer = input<PointerResponse>('magnetic');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.respond());
  }

  private respond(): void {
    const element = this.host.nativeElement;
    const mode = this.appPointer();

    if (!pointerResponseAllowed()) {
      element.setAttribute('data-pointer', 'still');
      return;
    }

    element.setAttribute('data-pointer', 'active');

    const holder: { live?: ReturnType<typeof createAnimatable> } = {};

    createMotionScope(element, this.destroyRef, () => {
      holder.live = createAnimatable(element, channelsFor(mode));
    });

    const live = holder.live as ReturnType<typeof createAnimatable>;

    const follow = (event: PointerEvent): void => {
      const rect = element.getBoundingClientRect();
      const halfWidth = rect.width / 2 || 1;
      const halfHeight = rect.height / 2 || 1;
      const offsetX = event.clientX - (rect.left + halfWidth);
      const offsetY = event.clientY - (rect.top + halfHeight);

      if (mode === 'magnetic') {
        live['x'](clamp(offsetX * MAGNETIC_RATIO, MAGNETIC_MAX_PX));
        live['y'](clamp(offsetY * MAGNETIC_RATIO, MAGNETIC_MAX_PX));
        return;
      }

      live['rotateY'](clamp((offsetX / halfWidth) * TILT_MAX_DEG, TILT_MAX_DEG));
      live['rotateX'](clamp((-offsetY / halfHeight) * TILT_MAX_DEG, TILT_MAX_DEG));
      live['y'](clamp((offsetY / halfHeight) * LIFT_MAX_PX, LIFT_MAX_PX));
    };

    const reset = (): void => {
      for (const channel of channelsOf(mode)) {
        live[channel](0);
      }
    };

    const unlisten = [
      this.renderer.listen(element, 'pointermove', follow),
      this.renderer.listen(element, 'pointerleave', reset),
      this.renderer.listen(element, 'pointercancel', reset),
      this.renderer.listen(element, 'blur', reset),
    ];

    this.destroyRef.onDestroy(() => {
      for (const off of unlisten) {
        off();
      }
    });
  }
}

/**
 * Whether a pointer response may be created at all.
 *
 * A platform that cannot answer the media queries is treated as "no": the host
 * keeps working, it simply does not move.
 */
export function pointerResponseAllowed(): boolean {
  if (prefersReducedMotion()) {
    return false;
  }

  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

type Channel = 'x' | 'y' | 'rotateX' | 'rotateY';

function channelsOf(mode: PointerResponse): readonly Channel[] {
  return mode === 'magnetic' ? ['x', 'y'] : ['rotateX', 'rotateY', 'y'];
}

function channelsFor(mode: PointerResponse): Record<string, { duration: number; ease: typeof HOUSE_EASE }> {
  return Object.fromEntries(channelsOf(mode).map((channel) => [channel, SETTLE]));
}

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}
