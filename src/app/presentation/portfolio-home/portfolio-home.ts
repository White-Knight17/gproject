import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { ContactCard } from '../contact-card/contact-card';
import { RevealDirective } from '../reveal.directive';
import { ApplicationsIndex } from './applications-index/applications-index';
import { HomeHero } from './home-hero/home-hero';
import { SupportSections } from './support-sections/support-sections';

/**
 * The portfolio home: the person, the applications index, the progress block,
 * the support sections and contact. Each section is its own component and every
 * string comes from the catalog, so a language switch needs no second source.
 */
@Component({
  selector: 'app-portfolio-home',
  templateUrl: './portfolio-home.html',
  styleUrls: ['./portfolio-home.css', '../section.css', '../reveal.css'],
  imports: [HomeHero, ApplicationsIndex, SupportSections, ContactCard, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioHome {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
