import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * The reserved signature of the home hero.
 *
 * Today it renders the display name as per-letter spans with a staggered ink
 * reveal. The final version draws a cursive line as an animated SVG stroke and
 * replaces only this component's body: the parent keeps passing the same
 * `input()`, so no page changes when it lands.
 */
@Component({
  selector: 'app-hero-signature',
  templateUrl: './hero-signature.html',
  styleUrl: './hero-signature.css',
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

  /** The stagger index as a CSS custom property, held to a readable budget. */
  protected readonly stagger = (index: number): string => `${index * 55}ms`;
}
