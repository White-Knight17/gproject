import { Directive, input } from '@angular/core';
import { motionIsStill } from './motion-tokens';

/**
 * The prefix of every shared-element name.
 *
 * The prefix is what keeps a program from ever claiming a surface name: `page`,
 * `root` and `curtain` are singular surfaces, while `app-<slug>` belongs to one
 * program and to nothing else.
 */
export const SHARED_ELEMENT_PREFIX = 'app-';

/** The view-transition name of one program: the card and its hero share it. */
export function sharedElementName(slug: string): string {
  return `${SHARED_ELEMENT_PREFIX}${slug}`;
}

/**
 * Whether a shared element may be named at all.
 *
 * Reduced motion and the explicit still state both answer no, and then the name is
 * simply never written: no `app-<slug>` group is created, so the browser has
 * nothing to morph and the navigation is an ordinary page change.
 */
export function sharedElementAllowed(): boolean {
  return !motionIsStill();
}

/**
 * Names an element so it can be found on the other side of a navigation.
 *
 * A card in the applications index and the hero of that program's page carry the
 * same `app-<slug>` name; the browser morphs one into the other while the routed
 * page keeps its own `page` turn. A name must appear at most once per document, so
 * only a program that really has a page is named — a planned card has no page to
 * become, and two cards never share a slug.
 *
 * The name is written as an inline style, because it is derived from data and no
 * stylesheet can enumerate program slugs. With motion still, or without JavaScript,
 * the property is absent and nothing about the element changes.
 */
@Directive({
  selector: '[appSharedElement]',
  host: { '[style.view-transition-name]': 'transitionName()' },
})
export class SharedElementDirective {
  /** The slug of the program this element stands for, or `null` for none. */
  readonly appSharedElement = input<string | null>(null);

  protected transitionName(): string | null {
    const slug = this.appSharedElement();

    if (slug === null || slug.trim() === '' || !sharedElementAllowed()) {
      return null;
    }

    return sharedElementName(slug);
  }
}
