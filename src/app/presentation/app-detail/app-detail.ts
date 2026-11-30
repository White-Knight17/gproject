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
import { OrnamentReinkDirective } from '../ornament-reink.directive';
import { RoadmapActs } from '../roadmap-acts/roadmap-acts';
import { SharedElementDirective } from '../shared-element.directive';
import { Specimen } from '../specimen/specimen';

/**
 * One page per program.
 *
 * The routed program is read from the catalog by slug, never assumed: G-Music
 * keeps the playbill composition it already had (S9), a program that is not
 * announced says so, and an unknown slug is an honest dead end that links home.
 * Unknown or absent slugs never render an empty shell.
 *
 * The hero carries the program's `app-<slug>` name, the same one its card in the
 * home index carries, so the card becomes this hero on the way in and back to the
 * card on the way out. A program without a page, and an unknown slug, name
 * nothing.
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
    SharedElementDirective,
    OrnamentReinkDirective,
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

  /**
   * The slug whose shared element this page is, or `null` when there is none.
   *
   * Only a program that really has a page is named: the dead-end state has no hero
   * to morph into, and a name must appear at most once per document.
   */
  protected readonly sharedSlug = computed(() => {
    const program = this.app();

    return program !== null && program.hasPage ? program.slug : null;
  });

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
