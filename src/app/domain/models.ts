/**
 * Content model of the G Project showcase.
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

export type ContactKind = 'email' | 'code' | 'chat' | 'cafecito' | 'linkedin' | 'site';

/**
 * A way to reach the owner.
 *
 * The email is the one live channel (S16); every other kind keeps the in-page
 * anchor until the owner supplies the real address.
 */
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
 * One technology family of the profile, with the work that backs it.
 *
 * `evidence` says where the family actually runs and `evidenceSource` names that
 * work in a few words, so the section is never an unanchored keyword list (S13).
 */
export interface CapabilityFamily {
  readonly id: string;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly technologies: readonly string[];
  readonly evidence: LocalizedText;
  readonly evidenceSource: string;
}

/** One project outside the suite: what it is, what it uses and what it shows. */
export interface OtherWorkEntry {
  readonly id: string;
  /** Proper name of the project; it does not translate. */
  readonly title: string;
  readonly summary: LocalizedText;
  readonly stack: readonly string[];
  /** What the project demonstrates. Never a metric the owner did not report. */
  readonly note: LocalizedText;
}

/**
 * One node of the ecosystem map (S17): a program I publish or a service that
 * actually runs, never a placeholder for an idea.
 */
export interface EcosystemNode {
  readonly id: string;
  /** Proper names repeat in both languages; a generic label translates. */
  readonly name: LocalizedText;
}

/** One group of the ecosystem map, with the label that names the family. */
export interface EcosystemGroup {
  readonly id: string;
  readonly label: LocalizedText;
  readonly nodes: readonly EcosystemNode[];
}

/** The real ecosystem behind the house: the centre node and its groups. */
export interface Ecosystem {
  readonly center: EcosystemNode;
  readonly groups: readonly EcosystemGroup[];
}

/** One period of the profile, with the role held and what it involved. */
export interface ExperienceEntry {
  readonly id: string;
  readonly period: LocalizedText;
  readonly role: LocalizedText;
  readonly bullets: readonly LocalizedText[];
}

/** One line of the education list. `period` is absent when there is no date. */
export interface EducationEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly period?: LocalizedText;
  readonly detail: LocalizedText;
}

/** One language the owner speaks, and how far it goes. */
export interface LanguageSkill {
  readonly id: string;
  readonly name: LocalizedText;
  readonly level: LocalizedText;
}

/** One group of the complete stack: a label and the flat list under it. */
export interface StackGroup {
  readonly id: string;
  readonly label: LocalizedText;
  readonly items: readonly string[];
}

/** The profile page content: the person, their periods and the full stack. */
export interface About {
  readonly profile: LocalizedText;
  readonly experience: readonly ExperienceEntry[];
  readonly education: readonly EducationEntry[];
  readonly languages: readonly LanguageSkill[];
  readonly stack: readonly StackGroup[];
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
  /** The node map of the real ecosystem: the house, its programs and its services. */
  readonly ecosystem: Ecosystem;
  /** The technology families of the profile, each with its evidence (S13). */
  readonly capabilitiesOverview: readonly CapabilityFamily[];
  /** The projects outside the suite (S14). */
  readonly otherWork: readonly OtherWorkEntry[];
  /** The full profile behind `/about` (S15). */
  readonly about: About;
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

export interface ResolvedCapabilityFamily {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly technologies: readonly string[];
  readonly evidence: string;
  readonly evidenceSource: string;
}

export interface ResolvedOtherWork {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly note: string;
}

export interface ResolvedEcosystemNode {
  readonly id: string;
  readonly name: string;
}

export interface ResolvedEcosystemGroup {
  readonly id: string;
  readonly label: string;
  readonly nodes: readonly ResolvedEcosystemNode[];
}

export interface ResolvedEcosystem {
  readonly center: ResolvedEcosystemNode;
  readonly groups: readonly ResolvedEcosystemGroup[];
}

export interface ResolvedExperience {
  readonly id: string;
  readonly period: string;
  readonly role: string;
  readonly bullets: readonly string[];
}

export interface ResolvedEducation {
  readonly id: string;
  readonly title: string;
  readonly period?: string;
  readonly detail: string;
}

export interface ResolvedLanguage {
  readonly id: string;
  readonly name: string;
  readonly level: string;
}

export interface ResolvedStackGroup {
  readonly id: string;
  readonly label: string;
  readonly items: readonly string[];
}

export interface ResolvedAbout {
  readonly profile: string;
  readonly experience: readonly ResolvedExperience[];
  readonly education: readonly ResolvedEducation[];
  readonly languages: readonly ResolvedLanguage[];
  readonly stack: readonly ResolvedStackGroup[];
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
  /** Accessible name of the shell navigation, which links the G-Music player. */
  readonly site: LocalizedText;
  readonly player: LocalizedText;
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

/** One alternating image-and-copy row of the feature strip. */
export interface FeatureRow {
  readonly id: string;
  readonly heading: LocalizedText;
  readonly body: LocalizedText;
  readonly imageAlt: LocalizedText;
}

export interface FeatureStripCopy {
  readonly heading: LocalizedText;
  /** Marks the image slots until the owner records the real screenshots. */
  readonly placeholderNote: LocalizedText;
  readonly rows: readonly FeatureRow[];
}

/** One downloadable package card. Hrefs stay owner-supplied. */
export interface DownloadPackage {
  readonly id: string;
  readonly name: string;
  readonly note: LocalizedText;
  readonly action: LocalizedText;
  readonly href: string;
}

export interface DownloadCardsCopy {
  readonly kicker: LocalizedText;
  readonly title: LocalizedText;
  readonly titleEmphasis: LocalizedText;
  readonly intro: LocalizedText;
  readonly note: LocalizedText;
  readonly packages: readonly DownloadPackage[];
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

/** Copy of the profile page (`/about`), beyond the catalog content itself. */
export interface AboutCopy extends SectionHeadingCopy {
  readonly profileLabel: LocalizedText;
  readonly experienceLabel: LocalizedText;
  readonly educationLabel: LocalizedText;
  readonly languagesLabel: LocalizedText;
  readonly stackLabel: LocalizedText;
  readonly backHome: LocalizedText;
}

/** Copy of the portfolio home and of the shared page context. */
export interface PortfolioCopy {
  readonly kicker: LocalizedText;
  readonly role: LocalizedText;
  readonly intro: LocalizedText;
  readonly suiteStatus: LocalizedText;
  readonly photoPending: LocalizedText;
  readonly photoAlt: LocalizedText;
  readonly statuses: AppStatusCopy;
  readonly apps: SectionHeadingCopy;
  readonly seeMore: LocalizedText;
  readonly imagePending: LocalizedText;
  readonly notAnnounced: LocalizedText;
  readonly notAnnouncedBody: LocalizedText;
  readonly capabilities: SectionHeadingCopy;
  readonly otherWork: SectionHeadingCopy;
  readonly ecosystem: SectionHeadingCopy;
  readonly progress: SectionHeadingCopy;
  readonly aboutNowLabel: LocalizedText;
  readonly aboutNow: LocalizedText;
  readonly aboutLink: LocalizedText;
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
  readonly contactLink: LocalizedText;
  readonly downloadsLink: LocalizedText;
}

export interface ShowcaseStrings {
  readonly skip: LocalizedText;
  readonly nav: NavCopy;
  readonly tools: ToolsCopy;
  readonly hero: HeroCopy;
  readonly specimen: SpecimenCopy;
  readonly features: FeatureStripCopy;
  readonly programme: SectionHeadingCopy;
  readonly windows: WindowsCopy;
  readonly acts: SectionHeadingCopy;
  readonly downloads: DownloadCardsCopy;
  readonly house: HouseCopy;
  readonly commission: CommissionCopy;
  readonly footer: FooterCopy;
  readonly portfolio: PortfolioCopy;
  readonly aboutPage: AboutCopy;
}

/**
 * Copy the artboard publishes in one language only: proper names, technical
 * coordinates and the version string. Kept apart so the bilingual guard can
 * treat every `LocalizedText` as translated copy and nothing else.
 */
export interface NeutralCopy {
  readonly brandName: string;
  /** The one live external address; owner-supplied. */
  readonly ownerEmail: string;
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
