import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { LanguageService } from '../../application/language.service';
import { findPortfolioApp } from '../../domain/resolvers';
import type { LocalizedText } from '../../domain/models';
import { AppSuite } from '../app-suite/app-suite';
import { CapabilityLadder } from '../capability-ladder/capability-ladder';
import { ContactCard } from '../contact-card/contact-card';
import { Hero } from '../hero/hero';
import { MediaWindows } from '../media-windows/media-windows';
import { RoadmapActs } from '../roadmap-acts/roadmap-acts';
import { Specimen } from '../specimen/specimen';

/**
 * One page per program.
 *
 * The routed program is read from the catalog by slug, never assumed: G-Music
 * keeps the playbill composition it already had (S9), a program that is not
 * announced says so, and an unknown slug is an honest dead end that links home.
 * Unknown or absent slugs never render an empty shell.
 */
@Component({
  selector: 'app-app-detail',
  templateUrl: './app-detail.html',
  styleUrls: ['./app-detail.css', '../reveal.css'],
  imports: [
    RouterLink,
    Hero,
    Specimen,
    CapabilityLadder,
    MediaWindows,
    RoadmapActs,
    AppSuite,
    ContactCard,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppDetail {
  private readonly route = inject(ActivatedRoute);
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;
  protected readonly nav = this.language.catalog.strings.nav;

  /** The slug of the routed program, or null when the route carries none. */
  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug'))),
    { initialValue: null },
  );

  /** The program this route names, resolved in the active language. */
  protected readonly app = computed(() =>
    findPortfolioApp(this.language.portfolioApps(), this.slug()),
  );

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
