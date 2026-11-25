import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-contact-card',
  templateUrl: './contact-card.html',
  styleUrls: ['./contact-card.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactCard {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.commission;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly channels = this.language.contactChannels;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
