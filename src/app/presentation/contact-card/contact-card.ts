import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { CommissionCopy, LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

/**
 * The correspondence card: one letter, three ways to reach the owner.
 *
 * The page may supply its own heading copy (the portfolio home does); without
 * it the card keeps the shared program-page letter. The channels always come
 * from the catalog, which keeps the addresses owner-supplied.
 */
@Component({
  selector: 'app-contact-card',
  templateUrl: './contact-card.html',
  styleUrls: ['./contact-card.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactCard {
  private readonly language = inject(LanguageService);

  /** Optional page-specific copy; `null` keeps the shared commission letter. */
  readonly copy = input<CommissionCopy | null>(null);

  protected readonly heading = computed(
    () => this.copy() ?? this.language.catalog.strings.commission,
  );

  protected readonly neutral = this.language.catalog.neutral;
  protected readonly channels = this.language.contactChannels;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
