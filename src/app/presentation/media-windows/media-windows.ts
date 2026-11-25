import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText, MediaKind, MediaStatus } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-media-windows',
  templateUrl: './media-windows.html',
  styleUrls: ['./media-windows.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MediaWindows {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.windows;
  protected readonly slots = this.language.mediaSlots;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  /** The honest state of the slot, as the catalogue words it. */
  protected readonly stamp = (status: MediaStatus): string =>
    this.t(status === 'in-capture' ? this.copy.stampInCapture : this.copy.stampPending);

  /** What this slot will hold once the owner records it. */
  protected readonly caption = (kind: MediaKind): string =>
    this.t(kind === 'video' ? this.copy.recordingCaption : this.copy.libraryCaption);
}
