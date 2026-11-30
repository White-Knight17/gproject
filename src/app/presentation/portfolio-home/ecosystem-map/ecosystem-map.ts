import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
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
import { HOUSE_POINT, ringLinks, spokePath } from './ecosystem-links';
import type { MapPoint } from './ecosystem-links';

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
 * ## The node that lights its own wiring
 *
 * Every node is focusable and carries the id it owns, and every connector belongs
 * to one node (`data-node`), so the diagram can answer a pointer or a keyboard
 * without searching the DOM: hovering or focusing a node publishes it as
 * `data-active` on the map, and the stylesheet lights that node, its group label
 * and its own connector while dimming the rest of the diagram — dimming, never
 * hiding, so the map is still read while one node is singled out. `Escape`, blur
 * and pointer leave return the map to neutral. The house at the centre is the
 * whole map, so it lights nothing and dims nothing. A touch pointer is ignored:
 * there is no hover to follow, and the neutral diagram is what a touch screen
 * gets.
 *
 * The connectors are pointed at the measured node positions after the first
 * render (`wire()`), falling back to the ring layout of `ecosystem-links.ts` when
 * the platform reports no geometry.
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

  /** The node under the pointer or the keyboard; `null` is the neutral map. */
  protected readonly active = signal<string | null>(null);

  /** The group of the lit node, so its family label lights with the node. */
  protected readonly activeGroup = computed(() => {
    const id = this.active();

    if (id === null) {
      return null;
    }

    return (
      this.ecosystem().groups.find((group) => group.nodes.some((node) => node.id === id))?.id ?? null
    );
  });

  /**
   * One connector per node, owned by that node.
   *
   * A plain field, not a computed: the ids never change with the language, and a
   * recomputed list would overwrite the measured geometry `wire()` writes back.
   */
  protected readonly links = ringLinks(
    this.ecosystem().groups.flatMap((group) => group.nodes.map((node) => node.id)),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly map = viewChild.required<ElementRef<HTMLElement>>('map');
  private readonly motionAllowed = !prefersReducedMotion();

  constructor() {
    this.mark(this.motionAllowed ? 'pending' : 'still');
    afterNextRender(() => {
      this.choreograph();
      this.observeLayout();
    });
  }

  /** Lights the node a pointer entered, unless the pointer is a finger. */
  protected enter(event: PointerEvent, id: string): void {
    if (!touching(event)) {
      this.light(id);
    }
  }

  /** Returns to neutral when the pointer leaves the node it was lighting. */
  protected leave(event: PointerEvent): void {
    if (!touching(event)) {
      this.neutral();
    }
  }

  /**
   * Lights one node. The house is the whole map, so activating it dims nothing —
   * it simply shows the diagram as the neutral state it always is.
   */
  protected light(id: string): void {
    this.active.set(id === this.ecosystem().center.id ? null : id);
  }

  protected neutral(): void {
    this.active.set(null);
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

    // The connectors have to point at the real nodes before they are drawn.
    this.wire();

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

  /**
   * Re-points the connectors when the map's box changes.
   *
   * The geometry is measured, so it follows the text: a language switch re-wraps
   * the labels and moves the nodes, and a stale connector would then point at
   * empty space. A platform without a layout observer keeps what it measured.
   */
  private observeLayout(): void {
    if (typeof ResizeObserver !== 'function') {
      return;
    }

    try {
      const observer = new ResizeObserver(() => this.wire());

      this.destroyRef.onDestroy(() => observer.disconnect());
      observer.observe(this.map().nativeElement);
    } catch {
      // Nothing to do: the connectors keep the geometry they already have.
    }
  }

  /**
   * Points every connector at the node it belongs to.
   *
   * Measured once, after the first render: the diagram is a CSS-grid layout, so
   * the only honest source for a node's position is the node itself. A platform
   * that reports no size keeps the ring layout the template already rendered.
   */
  private wire(): void {
    const root = this.map().nativeElement;
    const box = root.getBoundingClientRect();

    if (box.width < 1 || box.height < 1) {
      return;
    }

    const anchors = new Map<string, MapPoint>();

    for (const node of Array.from(root.querySelectorAll<HTMLElement>('.eco-node'))) {
      const id = node.getAttribute('data-node');
      const rect = node.getBoundingClientRect();

      if (id === null || rect.width < 1 || rect.height < 1) {
        continue;
      }

      anchors.set(id, {
        x: ((rect.left + rect.width / 2 - box.left) / box.width) * 100,
        y: ((rect.top + rect.height / 2 - box.top) / box.height) * 100,
      });
    }

    const house = anchors.get(this.ecosystem().center.id) ?? HOUSE_POINT;

    for (const path of Array.from(root.querySelectorAll<SVGPathElement>('.eco-link'))) {
      const id = path.getAttribute('data-node');
      const anchor = id === null ? undefined : anchors.get(id);

      if (anchor !== undefined) {
        path.setAttribute('d', spokePath(house, anchor));
      }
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

/** A finger cannot hover: on a touch screen the diagram stays neutral. */
function touching(event: PointerEvent): boolean {
  return event.pointerType === 'touch';
}
