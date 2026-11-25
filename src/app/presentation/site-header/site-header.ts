import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import { ThemeService } from '../../application/theme.service';
import type { LocalizedText } from '../../domain/models';
import { splitWordmark } from '../wordmark';

@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly language = inject(LanguageService);
  protected readonly theme = inject(ThemeService);

  protected readonly strings = this.language.catalog.strings;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly wordmark = computed(() => splitWordmark(this.neutral.brandName));

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
