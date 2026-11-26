import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';

/**
 * The support sections: contributions and cafecito.
 *
 * Both render as prepared sections with real headings and a visible note that
 * the owner supplies the addresses before publication. Every action points at
 * that note, so no funding address is ever invented.
 */
@Component({
  selector: 'app-support-sections',
  templateUrl: './support-sections.html',
  styleUrls: ['./support-sections.css', '../../section.css', '../../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportSections {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly contributions = this.language.contributions;
  protected readonly cafe = this.language.cafecito;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
