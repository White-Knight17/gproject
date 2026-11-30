import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { LocalizedText } from '../../domain/models';
import { RevealDirective } from '../reveal.directive';
import { PointerResponseDirective } from '../pointer-response.directive';
import { LanguageService } from '../../application/language.service';
import { HeroEmblem } from './hero-emblem/hero-emblem';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrls: ['./hero.css', '../reveal.css'],
  imports: [HeroEmblem, RevealDirective, PointerResponseDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.hero;
  protected readonly neutral = this.language.catalog.neutral;

  protected readonly t = (text: LocalizedText): string => this.language.t(text);
}
