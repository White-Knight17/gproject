import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';

/**
 * The other work section (S14): the projects that live outside the suite.
 *
 * One card per catalog entry, with the stack it uses and a note saying what it
 * demonstrates. No metric, star count or download figure is rendered here: the
 * catalog never carries one.
 */
@Component({
  selector: 'app-other-work',
  templateUrl: './other-work.html',
  styleUrls: ['./other-work.css', '../../section.css', '../../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtherWork {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly entries = this.language.otherWork;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
