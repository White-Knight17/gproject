import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

/**
 * The house ledger: one row per program in the suite, so listing a second one is
 * a content change and never a component change.
 */
@Component({
  selector: 'app-app-suite',
  templateUrl: './app-suite.html',
  styleUrls: ['./app-suite.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppSuite {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.house;
  protected readonly apps = this.language.apps;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
