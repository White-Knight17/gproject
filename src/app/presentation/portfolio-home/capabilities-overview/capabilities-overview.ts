import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Renderer2,
  afterNextRender,
  inject,
} from '@angular/core';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { pointerResponseAllowed } from '../../pointer-response.directive';
import { RevealDirective } from '../../reveal.directive';

/** The custom property the light is positioned with, as a percentage. */
export const SPOTLIGHT_X = '--spot-x';

/** The custom property of the vertical position, as a percentage. */
export const SPOTLIGHT_Y = '--spot-y';

/**
 * Where the spotlight sits inside the section's box, as a percentage.
 *
 * Capped to the box, so the light never escapes the section it belongs to; a box
 * with no size yet (the first frame of a lazy section, a test DOM) reports the
 * middle instead of a meaningless number.
 */
export function spotlightPoint(offset: number, size: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(size) || size <= 0) {
    return 50;
  }

  const share = (offset / size) * 100;

  return Math.round(Math.max(0, Math.min(100, share)) * 10) / 10;
}

/**
 * The capability families of the profile (S13).
 *
 * Each card names the technologies of its family and the work that backs them,
 * so the section is evidence with a stack attached, never a keyword cloud. The
 * copy and the technologies both come from the catalog.
 *
 * ## The spotlight (S18)
 *
 * A soft radial light follows the pointer across the grid, as the background of
 * the section: it is a `::before` layer under the cards, never over the text, and
 * the only thing the component writes is one custom property pair, at most once
 * per frame. The light is created only where it can be felt — a fine pointer,
 * with motion welcome — so a touch screen, a reduced-motion visitor and a
 * platform that cannot answer the query get the plain section with no listener
 * and no inline style at all.
 */
@Component({
  selector: 'app-capabilities-overview',
  templateUrl: './capabilities-overview.html',
  styleUrls: ['./capabilities-overview.css', '../../section.css', '../../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CapabilitiesOverview {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly families = this.language.capabilityFamilies;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);
  private readonly spotlightAllowed = pointerResponseAllowed();

  /** The position the next frame writes: one slot, so a move storm costs one write. */
  private point: { readonly x: number; readonly y: number } | null = null;
  private frame: number | null = null;

  constructor() {
    if (!this.spotlightAllowed) {
      return;
    }

    afterNextRender(() => this.follow());
  }

  private follow(): void {
    const host = this.host.nativeElement;
    const unlisten = [
      this.renderer.listen(host, 'pointermove', (event: PointerEvent) => this.track(event)),
      this.renderer.listen(host, 'pointerleave', () => this.rest()),
    ];

    this.destroyRef.onDestroy(() => {
      for (const off of unlisten) {
        off();
      }

      if (this.frame !== null) {
        cancelAnimationFrame(this.frame);
      }
    });
  }

  /** Records the position and asks for at most one write for this frame. */
  private track(event: PointerEvent): void {
    const host = this.host.nativeElement;
    const box = host.getBoundingClientRect();

    this.point = {
      x: spotlightPoint(event.clientX - box.left, box.width),
      y: spotlightPoint(event.clientY - box.top, box.height),
    };

    host.setAttribute('data-spot', 'on');

    if (this.frame !== null) {
      return;
    }

    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      this.write();
    });
  }

  private write(): void {
    const point = this.point;

    if (point === null) {
      return;
    }

    this.point = null;

    const style = this.host.nativeElement.style;

    style.setProperty(SPOTLIGHT_X, `${point.x}%`);
    style.setProperty(SPOTLIGHT_Y, `${point.y}%`);
  }

  /** The pointer left: the light fades out with the layer's own transition. */
  private rest(): void {
    this.point = null;
    this.host.nativeElement.removeAttribute('data-spot');
  }
}
