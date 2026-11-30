import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { FigureCount } from '../figures/figure-count';
import { RevealDirective } from '../reveal.directive';

/**
 * The specimen sheet: the technical coordinates of the program.
 *
 * The figures here are the ones the page states as plain integers (the theme
 * count), so they are counted up in place by `FigureCount`; a version or a list
 * of delivery formats is not an integer and is rendered exactly as written.
 */
@Component({
  selector: 'app-specimen',
  templateUrl: './specimen.html',
  styleUrls: ['./specimen.css', '../reveal.css'],
  imports: [FigureCount, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Specimen {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.specimen;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly rows = this.language.specRows;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
