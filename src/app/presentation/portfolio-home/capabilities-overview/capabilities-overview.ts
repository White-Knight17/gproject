import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';

/**
 * The capability families of the profile (S13).
 *
 * Each card names the technologies of its family and the work that backs them,
 * so the section is evidence with a stack attached, never a keyword cloud. The
 * copy and the technologies both come from the catalog.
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
}
