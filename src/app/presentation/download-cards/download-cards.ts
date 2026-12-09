import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

/**
 * The download cards (S5): AppImage, rpm and deb, one card each.
 *
 * The hrefs stay in the catalog so the owner supplies the real addresses;
 * until then every button leads to the honest in-page note below the cards.
 */
@Component({
  selector: 'app-download-cards',
  templateUrl: './download-cards.html',
  styleUrl: './download-cards.css',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DownloadCards {
  private readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.downloads;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
