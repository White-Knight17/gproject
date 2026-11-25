import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../application/language.service';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';

@Component({
  selector: 'app-roadmap-acts',
  templateUrl: './roadmap-acts.html',
  styleUrls: ['./roadmap-acts.css', '../reveal.css'],
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadmapActs {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.acts;
  protected readonly acts = this.language.roadmapActs;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
