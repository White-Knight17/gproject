import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';
import { PointerResponseDirective } from '../../pointer-response.directive';
import { SharedElementDirective } from '../../shared-element.directive';

/**
 * The applications index: one card per catalog program, with a reserved image
 * slot, a status chip and a link to the program's own page.
 *
 * A program that has no page keeps its card (so the suite is visible) and shows
 * the reserved-seat label instead of a link that leads nowhere. Only a program
 * that has a page is named for the card-to-hero morph (`app-<slug>`), because a
 * card without a page has nothing on the other side to become.
 */
@Component({
  selector: 'app-applications-index',
  templateUrl: './applications-index.html',
  styleUrls: ['./applications-index.css', '../../section.css', '../../reveal.css'],
  imports: [RouterLink, RevealDirective, PointerResponseDirective, SharedElementDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationsIndex {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly apps = this.language.portfolioApps;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
