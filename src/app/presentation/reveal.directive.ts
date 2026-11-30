import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input, numberAttribute } from '@angular/core';

/** Class added while a block waits below the fold. */
export const REVEAL_PENDING_CLASS = 'reveal';

/** Class added once a block has entered the viewport. */
export const REVEAL_VISIBLE_CLASS = 'reveal-visible';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const OBSERVER_OPTIONS: IntersectionObserverInit = { threshold: 0.12, rootMargin: '0px 0px -8% 0px' };

/**
 * Reveals a block when it scrolls into view.
 *
 * The hidden state lives in a class this directive adds, so markup keeps its
 * content visible without JavaScript, without an `IntersectionObserver`, and
 * when the visitor asks for reduced motion. Every one of those cases returns
 * before the class is applied.
 *
 * The class is applied in the constructor — before the browser paints the
 * element — and not after the render: writing it later showed the block for one
 * frame and then hid it, which is the flash the owner reported at page start.
 * The observer itself is still created after the render, and a browser that
 * refuses it drops the class again in the same turn.
 */
@Directive({
  selector: '[appReveal]',
  host: { '[style.--reveal-delay]': 'delayCss()' },
})
export class RevealDirective {
  /** Milliseconds to hold the block back, used to stagger siblings. */
  readonly appRevealDelay = input(0, { transform: numberAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    if (!motionAllowed()) {
      return;
    }

    this.host.nativeElement.classList.add(REVEAL_PENDING_CLASS);
    afterNextRender(() => this.observe());
  }

  protected delayCss(): string {
    return `${this.appRevealDelay()}ms`;
  }

  private observe(): void {
    const element = this.host.nativeElement;

    try {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          entry.target.classList.add(REVEAL_VISIBLE_CLASS);
          observer.unobserve(entry.target);
        }
      }, OBSERVER_OPTIONS);

      this.destroyRef.onDestroy(() => observer.disconnect());

      observer.observe(element);
    } catch {
      // A browser that refuses the observer must not leave content hidden.
      element.classList.remove(REVEAL_PENDING_CLASS);
    }
  }
}

function motionAllowed(): boolean {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return false;
  }

  if (typeof window.matchMedia !== 'function') {
    return true;
  }

  return !window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
