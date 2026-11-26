/**
 * Content model of the G·Project showcase.
 *
 * Pure types only: no Angular, no DOM, no HTTP. Every user-facing sentence is a
 * `LocalizedText` record so a language switch never needs a second content source.
 */

export type Language = 'en' | 'es';

export type Theme = 'dark' | 'light';

/** The same copy in both supported languages. */
export interface LocalizedText {
  readonly en: string;
  readonly es: string;
}

/** One numbered capability of the programme, backed by a file of the product repository. */
export interface Capability {
  readonly id: string;
  readonly act: number;
  readonly title: LocalizedText;
  readonly body: LocalizedText;
  readonly tag: LocalizedText;
  readonly source: string;
}

/** One row of the specimen sheet. */
export interface SpecRow {
  readonly label: LocalizedText;
  readonly value: LocalizedText;
  readonly note?: LocalizedText;
}

export type RoadmapActNumber = 1 | 2 | 3;

export type RoadmapState = 'shipped' | 'in-progress' | 'planned';

/** One act of the roadmap, with the repository source that establishes it. */
export interface RoadmapAct {
  readonly id: string;
  readonly act: RoadmapActNumber;
  readonly state: RoadmapState;
  readonly label: LocalizedText;
  readonly title: LocalizedText;
  readonly items: readonly LocalizedText[];
  readonly source: string;
}

export type MediaKind = 'video' | 'image';

export type MediaStatus = 'pending' | 'in-capture';

/** A reserved window for real media. Never carries a fabricated asset. */
export interface MediaSlot {
  readonly id: string;
  readonly kind: MediaKind;
  readonly status: MediaStatus;
  readonly title: LocalizedText;
  readonly note: LocalizedText;
}

export type ContactKind = 'email' | 'code' | 'chat';

/** A way to reach the owner. The address itself is supplied by the owner. */
export interface ContactChannel {
  readonly id: string;
  readonly kind: ContactKind;
  readonly label: LocalizedText;
  readonly action: LocalizedText;
  readonly href: string;
}

/** One program of the suite. G-Music is the first; more entries may be appended. */
export interface AppSummary {
  readonly id: string;
  readonly name: string;
  readonly tagline: LocalizedText;
  readonly status: LocalizedText;
  readonly href: string;
}

/** Where a program stands, as the portfolio index reports it. */
export type PortfolioAppStatus = 'shipping' | 'in-development' | 'planned';

/** One card of the applications index on the home screen. */
export interface PortfolioApp {
  readonly slug: string;
  readonly name: LocalizedText;
  readonly blurb: LocalizedText;
  readonly status: PortfolioAppStatus;
  /** Reserved image slot; no capture exists until the owner records one. */
  readonly imageSlotId: string;
  /** Whether the program has its own page today. */
  readonly hasPage: boolean;
}

/** A way to support the work. The address itself is supplied by the owner. */
export interface SupportEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly body: LocalizedText;
  readonly action: LocalizedText;
  readonly href: string;
}

/**
 * The home screen content: the person, the suite and the support sections.
 *
 * `ownerDisplayName` is the one field that cannot be translated and cannot be
 * invented (S10): it holds the explicit placeholder constant from the
 * infrastructure catalog until the owner replaces it with the real name.
 */
export interface Portfolio {
  readonly ownerDisplayName: string;
  readonly apps: readonly PortfolioApp[];
  readonly contributions: readonly SupportEntry[];
  readonly cafecito: SupportEntry;
}

/* ------------------------------------------------------------------ *
 * Resolved view models: the same shapes with a single language chosen. *
 * ------------------------------------------------------------------ */

export interface ResolvedCapability {
  readonly id: string;
  readonly act: number;
  readonly title: string;
  readonly body: string;
  readonly tag: string;
  readonly source: string;
}

export interface ResolvedSpecRow {
  readonly label: string;
  readonly value: string;
  readonly note?: string;
}

export interface ResolvedRoadmapAct {
  readonly id: string;
  readonly act: RoadmapActNumber;
  readonly state: RoadmapState;
  readonly label: string;
  readonly title: string;
  readonly items: readonly string[];
  readonly source: string;
}

export interface ResolvedMediaSlot {
  readonly id: string;
  readonly kind: MediaKind;
  readonly status: MediaStatus;
  readonly title: string;
  readonly note: string;
}

export interface ResolvedContactChannel {
  readonly id: string;
  readonly kind: ContactKind;
  readonly label: string;
  readonly action: string;
  readonly href: string;
}

export interface ResolvedAppSummary {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly status: string;
  readonly href: string;
}

export interface ResolvedPortfolioApp {
  readonly slug: string;
  readonly name: string;
  readonly blurb: string;
  readonly status: PortfolioAppStatus;
  readonly statusLabel: string;
  readonly imageSlotId: string;
  readonly href: string;
  readonly hasPage: boolean;
}

export interface ResolvedSupportEntry {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly action: string;
  readonly href: string;
}

/* -------------------------------------------------------- *
 * Static section copy, grouped by the section that shows it. *
 * -------------------------------------------------------- */

export interface NavCopy {
  readonly label: LocalizedText;
  readonly programme: LocalizedText;
  readonly windows: LocalizedText;
  readonly acts: LocalizedText;
  readonly commission: LocalizedText;
}

export interface ToolsCopy {
  readonly language: LocalizedText;
  readonly theme: LocalizedText;
}

export interface HeroCopy {
  readonly kicker: LocalizedText;
  readonly title: LocalizedText;
  readonly titleEmphasis: LocalizedText;
  readonly lede: LocalizedText;
  readonly primaryAction: LocalizedText;
  readonly secondaryAction: LocalizedText;
  readonly emblemAlt: LocalizedText;
}

export interface SpecimenCopy {
  readonly heading: LocalizedText;
}

export interface SectionHeadingCopy {
  readonly kicker: LocalizedText;
  readonly title: LocalizedText;
  readonly titleEmphasis: LocalizedText;
  readonly intro: LocalizedText;
}

export interface WindowsCopy extends SectionHeadingCopy {
  readonly stampInCapture: LocalizedText;
  readonly stampPending: LocalizedText;
  readonly recordingCaption: LocalizedText;
  readonly libraryCaption: LocalizedText;
  readonly editorCaption: LocalizedText;
}

export interface HouseCopy extends SectionHeadingCopy {
  readonly nextLabel: LocalizedText;
  readonly nextTitle: LocalizedText;
  readonly nextNote: LocalizedText;
  readonly everyProgramLabel: LocalizedText;
  readonly everyProgramTitle: LocalizedText;
  readonly everyProgramNote: LocalizedText;
}

export interface CommissionCopy extends SectionHeadingCopy {
  readonly note: LocalizedText;
}

/** The chip text of every program state in the portfolio index. */
export interface AppStatusCopy {
  readonly shipping: LocalizedText;
  readonly inDevelopment: LocalizedText;
  readonly planned: LocalizedText;
}

/** The copy of the honest dead end for a slug the suite does not know. */
export interface NotFoundCopy {
  readonly title: LocalizedText;
  readonly body: LocalizedText;
  readonly action: LocalizedText;
}

/** Copy of the portfolio home and of the shared page context. */
export interface PortfolioCopy {
  readonly kicker: LocalizedText;
  readonly role: LocalizedText;
  readonly intro: LocalizedText;
  readonly suiteStatus: LocalizedText;
  readonly identityNote: LocalizedText;
  readonly photoPending: LocalizedText;
  readonly photoAlt: LocalizedText;
  readonly statuses: AppStatusCopy;
  readonly apps: SectionHeadingCopy;
  readonly seeMore: LocalizedText;
  readonly imagePending: LocalizedText;
  readonly notAnnounced: LocalizedText;
  readonly notAnnouncedBody: LocalizedText;
  readonly about: SectionHeadingCopy;
  readonly aboutNowLabel: LocalizedText;
  readonly aboutNow: LocalizedText;
  readonly contributions: SectionHeadingCopy;
  readonly cafecito: SectionHeadingCopy;
  readonly ownerSupplies: LocalizedText;
  readonly contact: CommissionCopy;
  readonly backHome: LocalizedText;
  readonly appContextLabel: LocalizedText;
  readonly notFound: NotFoundCopy;
}

export interface FooterCopy {
  readonly suite: LocalizedText;
  readonly linux: LocalizedText;
}

export interface ShowcaseStrings {
  readonly skip: LocalizedText;
  readonly nav: NavCopy;
  readonly tools: ToolsCopy;
  readonly hero: HeroCopy;
  readonly specimen: SpecimenCopy;
  readonly programme: SectionHeadingCopy;
  readonly windows: WindowsCopy;
  readonly acts: SectionHeadingCopy;
  readonly house: HouseCopy;
  readonly commission: CommissionCopy;
  readonly footer: FooterCopy;
  readonly portfolio: PortfolioCopy;
}

/**
 * Copy the artboard publishes in one language only: proper names, technical
 * coordinates and the version string. Kept apart so the bilingual guard can
 * treat every `LocalizedText` as translated copy and nothing else.
 */
export interface NeutralCopy {
  readonly brandName: string;
  readonly documentTitle: string;
  readonly heroMeta: string;
  readonly specimenBadge: string;
  readonly specimenFoot: string;
  readonly languageToggle: string;
  readonly signature: string;
  readonly footerStack: string;
}

/** The single content contract the showcase renders from. */
export interface ShowcaseCatalog {
  readonly neutral: NeutralCopy;
  readonly strings: ShowcaseStrings;
  readonly specRows: readonly SpecRow[];
  readonly capabilities: readonly Capability[];
  readonly roadmapActs: readonly RoadmapAct[];
  readonly mediaSlots: readonly MediaSlot[];
  readonly contactChannels: readonly ContactChannel[];
  readonly apps: readonly AppSummary[];
  readonly portfolio: Portfolio;
}
