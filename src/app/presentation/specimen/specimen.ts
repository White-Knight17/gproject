import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-specimen',
  templateUrl: './specimen.html',
  styleUrls: ['./specimen.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Specimen {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.specimen;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly rows = this.language.specRows;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
