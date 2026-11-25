import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-capability-ladder',
  templateUrl: './capability-ladder.html',
  styleUrls: ['./capability-ladder.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CapabilityLadder {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.programme;
  protected readonly capabilities = this.language.capabilities;

  /** The playbill numbering: 01, 02, … 10. */
  protected readonly actNumber = (act: number): string => act.toString().padStart(2, '0');

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
