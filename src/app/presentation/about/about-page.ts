import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

/**
 * The profile page (S15): the person behind the suite.
 *
 * The home screen stays compact, so the periods, the education, the languages
 * and the complete grouped stack live here. Every string comes from the catalog
 * through `LanguageService`; the component holds no content of its own.
 */
@Component({
  selector: 'app-about-page',
  templateUrl: './about-page.html',
  styleUrls: ['./about-page.css', '../section.css', '../reveal.css'],
  imports: [RouterLink, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.aboutPage;
  protected readonly about = this.language.about;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
