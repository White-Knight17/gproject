import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from './application/language.service';
import { AppSuite } from './presentation/app-suite/app-suite';
import { CapabilityLadder } from './presentation/capability-ladder/capability-ladder';
import { ContactCard } from './presentation/contact-card/contact-card';
import { Hero } from './presentation/hero/hero';
import { MediaWindows } from './presentation/media-windows/media-windows';
import { RoadmapActs } from './presentation/roadmap-acts/roadmap-acts';
import { SiteFooter } from './presentation/site-footer/site-footer';
import { SiteHeader } from './presentation/site-header/site-header';
import { Specimen } from './presentation/specimen/specimen';

/**
 * Page composition of the G·Project showcase: every section is its own component
 * and receives its copy from `LanguageService`, never from a template literal.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  imports: [
    SiteHeader,
    Hero,
    Specimen,
    CapabilityLadder,
    MediaWindows,
    RoadmapActs,
    AppSuite,
    ContactCard,
    SiteFooter,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly language = inject(LanguageService);

  protected readonly skipLabel = computed(() =>
    this.language.t(this.language.catalog.strings.skip),
  );
}
