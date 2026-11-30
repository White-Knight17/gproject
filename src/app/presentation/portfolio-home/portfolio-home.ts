import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { ContactCard } from '../contact-card/contact-card';
import { OrnamentReinkDirective } from '../ornament-reink.directive';
import { RevealDirective } from '../reveal.directive';
import { ApplicationsIndex } from './applications-index/applications-index';
import { CapabilitiesOverview } from './capabilities-overview/capabilities-overview';
import { EcosystemMap } from './ecosystem-map/ecosystem-map';
import { HomeHero } from './home-hero/home-hero';
import { OtherWork } from './other-work/other-work';
import { SupportSections } from './support-sections/support-sections';

/**
 * The portfolio home: the person, the applications index, the capability
 * families, the other work, the ecosystem map, the progress block, the support
 * sections and contact. Each section is its own component and every string comes
 * from the catalog, so a language switch needs no second source.
 *
 * The profile detail lives on `/about`; this screen only links there, so the two
 * pages never repeat the same paragraphs.
 */
@Component({
  selector: 'app-portfolio-home',
  templateUrl: './portfolio-home.html',
  styleUrls: ['./portfolio-home.css', '../section.css', '../reveal.css'],
  imports: [
    RouterLink,
    HomeHero,
    ApplicationsIndex,
    CapabilitiesOverview,
    OtherWork,
    EcosystemMap,
    SupportSections,
    ContactCard,
    RevealDirective,
    OrnamentReinkDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioHome {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
