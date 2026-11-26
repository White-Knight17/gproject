import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LanguageService } from '../../../application/language.service';
import type { LocalizedText } from '../../../domain/models';
import { RevealDirective } from '../../reveal.directive';
import { HeroSignature } from '../hero-signature/hero-signature';

/**
 * The home hero: the signature, the role, the intro, the suite status and the
 * portrait frame. The name arrives from the catalog as an explicit placeholder;
 * the frame announces itself as pending until `public/owner.jpg` exists.
 */
@Component({
  selector: 'app-home-hero',
  templateUrl: './home-hero.html',
  styleUrls: ['./home-hero.css', '../../reveal.css'],
  imports: [HeroSignature, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHero {
  protected readonly language = inject(LanguageService);

  protected readonly copy = this.language.catalog.strings.portfolio;

  /** PLACEHOLDER: see `OWNER_NAME_PLACEHOLDER` in the infrastructure catalog. */
  protected readonly ownerName = this.language.portfolio.ownerDisplayName;

  /** The portrait lives at `public/portrait.webp`; a missing file keeps the frame pending. */
  protected readonly photoSrc = 'portrait.webp';
  protected readonly photoMissing = signal(false);

  protected readonly t = (text: LocalizedText): string => this.language.t(text);

  protected markPhotoMissing(): void {
    this.photoMissing.set(true);
  }
}
