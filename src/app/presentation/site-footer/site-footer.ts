import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { splitWordmark } from '../wordmark';

@Component({
  selector: 'app-site-footer',
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.footer;
  protected readonly navSite = this.language.catalog.strings.nav.site;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly wordmark = computed(() => splitWordmark(this.neutral.brandName));

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
