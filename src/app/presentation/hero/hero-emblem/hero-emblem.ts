import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The stained-glass arch of the playbill: gold lintel, celadon clef, oxblood
 * rose. Decorative for assistive technology except for the single label the
 * parent passes in, which names the whole image.
 */
@Component({
  selector: 'app-hero-emblem',
  templateUrl: './hero-emblem.html',
  styleUrl: './hero-emblem.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroEmblem {
  readonly label = input.required<string>();
}
