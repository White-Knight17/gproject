import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';
import { PointerResponseDirective } from '../../pointer-response.directive';

/**
 * The applications index: one card per catalog program, with a reserved image
 * slot, a status chip and a link to the program's own page.
 *
 * A program that has no page keeps its card (so the suite is visible) and shows
 * the reserved-seat label instead of a link that leads nowhere.
 */
@Component({
  selector: 'app-applications-index',
  templateUrl: './applications-index.html',
  styleUrls: ['./applications-index.css', '../../section.css', '../../reveal.css'],
  imports: [RouterLink, RevealDirective, PointerResponseDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationsIndex {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly apps = this.language.portfolioApps;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
