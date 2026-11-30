import { Injectable, computed, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { isLanguage, otherLanguage, resolveText } from '../domain/language';
import type {
  Language,
  LocalizedText,
  ResolvedAbout,
  ResolvedAppSummary,
  ResolvedCapability,
  ResolvedCapabilityFamily,
  ResolvedOtherWork,
  ResolvedContactChannel,
  ResolvedEcosystem,
  ResolvedMediaSlot,
  ResolvedPortfolioApp,
  ResolvedRoadmapAct,
  ResolvedSpecRow,
  ResolvedSupportEntry,
  ShowcaseCatalog,
} from '../domain/models';
import {
  resolveAbout,
  resolveApps,
  resolveCapabilities,
  resolveCapabilityFamilies,
  resolveEcosystem,
  resolveOtherWork,
  resolveContactChannels,
  resolveMediaSlots,
  resolvePortfolioApps,
  resolveRoadmapActs,
  resolveSpecRows,
  resolveSupportEntries,
  resolveSupportEntry,
} from '../domain/resolvers';
import { showcaseCatalog } from '../infrastructure/showcase-catalog';
import { STORAGE_KEYS, documentRoot, readStoredText, writeStoredText } from './browser';

/**
 * Owns the active language and resolves the catalog through it.
 *
 * `t()` reads the language signal, so a template that calls it re-renders on a
 * switch. The resolved lists are computed for the same reason and are what the
 * section components iterate over.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly current = signal<Language>(
    readStoredText(STORAGE_KEYS.language, isLanguage) ?? 'en',
  );

  readonly language: Signal<Language> = this.current.asReadonly();

  readonly isSpanish: Signal<boolean> = computed(() => this.current() === 'es');

  readonly catalog: ShowcaseCatalog = showcaseCatalog;

  readonly capabilities: Signal<readonly ResolvedCapability[]> = computed(() =>
    resolveCapabilities(this.catalog.capabilities, this.current()),
  );

  readonly specRows: Signal<readonly ResolvedSpecRow[]> = computed(() =>
    resolveSpecRows(this.catalog.specRows, this.current()),
  );

  readonly roadmapActs: Signal<readonly ResolvedRoadmapAct[]> = computed(() =>
    resolveRoadmapActs(this.catalog.roadmapActs, this.current()),
  );

  readonly mediaSlots: Signal<readonly ResolvedMediaSlot[]> = computed(() =>
    resolveMediaSlots(this.catalog.mediaSlots, this.current()),
  );

  readonly contactChannels: Signal<readonly ResolvedContactChannel[]> = computed(() =>
    resolveContactChannels(this.catalog.contactChannels, this.current()),
  );

  readonly apps: Signal<readonly ResolvedAppSummary[]> = computed(() =>
    resolveApps(this.catalog.apps, this.current()),
  );

  /** The home screen content: the person, the suite and the support sections. */
  readonly portfolio = this.catalog.portfolio;

  readonly portfolioApps: Signal<readonly ResolvedPortfolioApp[]> = computed(() =>
    resolvePortfolioApps(
      this.catalog.portfolio.apps,
      this.catalog.strings.portfolio.statuses,
      this.current(),
    ),
  );

  /** The technology families of the profile, each resolved with its evidence. */
  readonly capabilityFamilies: Signal<readonly ResolvedCapabilityFamily[]> = computed(() =>
    resolveCapabilityFamilies(this.catalog.portfolio.capabilitiesOverview, this.current()),
  );

  /** The projects outside the suite. */
  readonly otherWork: Signal<readonly ResolvedOtherWork[]> = computed(() =>
    resolveOtherWork(this.catalog.portfolio.otherWork, this.current()),
  );

  /** The node map of the real ecosystem, resolved in the active language. */
  readonly ecosystem: Signal<ResolvedEcosystem> = computed(() =>
    resolveEcosystem(this.catalog.portfolio.ecosystem, this.current()),
  );

  /** The whole profile page, resolved in the active language. */
  readonly about: Signal<ResolvedAbout> = computed(() =>
    resolveAbout(this.catalog.portfolio.about, this.current()),
  );

  readonly contributions: Signal<readonly ResolvedSupportEntry[]> = computed(() =>
    resolveSupportEntries(this.catalog.portfolio.contributions, this.current()),
  );

  readonly cafecito: Signal<ResolvedSupportEntry> = computed(() =>
    resolveSupportEntry(this.catalog.portfolio.cafecito, this.current()),
  );

  constructor() {
    this.paint(this.current());
  }

  setLanguage(language: Language): void {
    this.current.set(language);
    writeStoredText(STORAGE_KEYS.language, language);
    this.paint(language);
  }

  toggle(): void {
    this.setLanguage(otherLanguage(this.current()));
  }

  /** Resolves one piece of copy in the active language. */
  t(text: LocalizedText): string {
    return resolveText(text, this.current());
  }

  private paint(language: Language): void {
    const root = documentRoot();

    if (root !== null) {
      root.lang = language;
    }
  }
}
