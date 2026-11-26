import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageService } from './application/language.service';
import { SiteFooter } from './presentation/site-footer/site-footer';
import { SiteHeader } from './presentation/site-header/site-header';

/**
 * The shell every route shares: the textured ground, the skip link, the header,
 * the routed page and the footer.
 *
 * Whatever a route renders is a page component that owns its own `main`
 * landmark, so the shell never guesses what sections exist below.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [RouterOutlet, SiteHeader, SiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly language = inject(LanguageService);

  protected readonly skipLabel = computed(() =>
    this.language.t(this.language.catalog.strings.skip),
  );
}
