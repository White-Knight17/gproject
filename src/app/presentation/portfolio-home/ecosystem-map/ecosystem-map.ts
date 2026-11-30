import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { onScroll } from 'animejs/events';
import { createDrawable } from 'animejs/svg';
import { createTimeline } from 'animejs/timeline';
import type { Timeline } from 'animejs/timeline';
import { set as setValues, stagger } from 'animejs/utils';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { createMotionScope, prefersReducedMotion } from '../../motion';
import { RevealDirective } from '../../reveal.directive';

/**
 * How far the entrance holds each node back, in milliseconds. Ten nodes keep the
 * whole sequence near a second, which is the reading budget of the section.
 */
const NODE_STAGGER_MS = 60;

/**
 * The safety net of the scroll trigger, in milliseconds. The nodes wait for the
 * trigger at their invisible start values, so a platform, a tab or a deep link
 * that never delivers the first scroll update would leave them hidden for good.
 * Well before that becomes a lie, the entrance simply plays.
 */
const TRIGGER_FAILSAFE_MS = 10000;

/**
 * The ecosystem map (S17): G·Production at the centre and the real projects and
 * services around it.
 *
 * The list is the content: every node is a list item rendered from the catalog,
 * so a screen reader reads the map even when no animation runs, and the narrow
 * layout is the same list stacked. The connectors are a decorative, absolutely
 * positioned `svg` layer (`aria-hidden`) that draws itself when the map enters
 * the viewport; reduced motion receives the drawn state and the final node
 * values with no animation created.
 *
 * The scroll entrance is gated before the first paint (`data-motion="pending"`
 * from the constructor, see `motion-gate.css`), because the map sits below the
 * fold: without the gate the finished nodes painted for a frame, and with a gate
 * that waited for the trigger the map could stay hidden behind an observer that
 * never fires. The gate is therefore released in the same task that writes the
 * animated start values, and {@link TRIGGER_FAILSAFE_MS} covers the trigger.
 */
@Component({
  selector: 'app-ecosystem-map',
  templateUrl: './ecosystem-map.html',
  styleUrls: ['./ecosystem-map.css', '../../section.css', '../../reveal.css', '../../motion-gate.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcosystemMap {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly ecosystem = this.language.ecosystem;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly map = viewChild.required<ElementRef<HTMLElement>>('map');
  private readonly motionAllowed = !prefersReducedMotion();

  constructor() {
    this.mark(this.motionAllowed ? 'pending' : 'still');
    afterNextRender(() => this.choreograph());
  }

  /**
   * Publishes the motion state the styles and the tests read: `pending` before the
   * first paint, `still` when the final values are rendered directly, `animated`
   * when the entrance has been created and holds its own start values.
   */
  private mark(state: 'pending' | 'still' | 'animated'): void {
    this.host.nativeElement.setAttribute('data-motion', state);
  }

  private choreograph(): void {
    const root = this.map().nativeElement;
    const nodes = root.querySelectorAll<HTMLElement>('.eco-node');
    const labels = root.querySelectorAll<HTMLElement>('.eco-group-label');
    const connectors = root.querySelectorAll<SVGPathElement>('.eco-link');

    if (!this.motionAllowed) {
      this.mark('still');
      this.settle(nodes, labels, connectors);
      return;
    }

    try {
      createMotionScope(root, this.destroyRef, () => {
        const drawables = createDrawable('.eco-link');

        setValues(nodes, { opacity: 0, scale: 0.88 });
        setValues(labels, { opacity: 0 });

        const timeline = createTimeline({
          autoplay: onScroll({
            target: root,
            enter: 'bottom 88%',
            leave: 'top 12%',
          }),
        })
          .add(drawables, { draw: '0 1', duration: 900, ease: 'inOut(2)', delay: stagger(70) }, 0)
          .add(labels, { opacity: [0, 1], duration: 420 }, 140)
          .add(
            nodes,
            { opacity: [0, 1], scale: [0.88, 1], duration: 520, delay: stagger(NODE_STAGGER_MS) },
            240,
          );

        // The dash offsets and the hidden node values are written, so the gate can
        // be released here without a frame of the finished map.
        this.mark('animated');
        this.guardTrigger(timeline);
      });
    } catch {
      // A browser that refuses the choreography must not leave the map hidden.
      this.mark('still');
      this.settle(nodes, labels, connectors);
    }
  }

  /** Plays the entrance if the scroll trigger never reaches the timeline. */
  private guardTrigger(timeline: Timeline): void {
    const failsafe = setTimeout(() => {
      if (timeline.began) {
        return;
      }

      timeline.play();
    }, TRIGGER_FAILSAFE_MS);

    this.destroyRef.onDestroy(() => clearTimeout(failsafe));
  }

  /** The reduced-motion path: final values, applied at once, no animation kept. */
  private settle(
    nodes: NodeListOf<HTMLElement>,
    labels: NodeListOf<HTMLElement>,
    connectors: NodeListOf<SVGPathElement>,
  ): void {
    setValues(createDrawable(connectors), { draw: '0 1' });
    setValues(nodes, { opacity: 1, scale: 1 });
    setValues(labels, { opacity: 1 });
  }
}
