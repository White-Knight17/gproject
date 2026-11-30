import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import { ThemeService } from '../../application/theme.service';
import type { LocalizedText } from '../../domain/models';
import { RouteCurtain } from '../route-curtain';
import { splitWordmark } from '../wordmark';

@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly language = inject(LanguageService);
  protected readonly theme = inject(ThemeService);

  /**
   * The route curtain watches navigations, so it has to be created where the shell
   * lives and outlive every routed page: the header is the only always-mounted
   * navigation surface. It also gets released here before a theme change, because
   * the circle runs its own transition and must never replay the curtain
   * (`presentation/route-curtain.ts` owns the whole rule).
   */
  private readonly curtain = inject(RouteCurtain);

  protected readonly strings = this.language.catalog.strings;
  protected readonly nav = this.language.catalog.strings.nav;
  protected readonly neutral = this.language.catalog.neutral;
  protected readonly wordmark = computed(() => splitWordmark(this.neutral.brandName));

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  /**
   * Starts the theme change from the pointer, or from the button's own centre when
   * the toggle is activated by keyboard and `clientX`/`clientY` are zero.
   */
  protected onThemeToggle(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    const rect = target?.getBoundingClientRect();
    const fallbackX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const fallbackY = rect ? rect.top + rect.height / 2 : 0;

    this.curtain.release();
    this.theme.toggle({
      x: event.clientX || fallbackX,
      y: event.clientY || fallbackY,
    });
  }
}
