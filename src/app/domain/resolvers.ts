import { resolveText } from './language';
import type {
  About,
  AppStatusCopy,
  AppSummary,
  Capability,
  CapabilityFamily,
  ContactChannel,
  Ecosystem,
  EcosystemNode,
  Language,
  LocalizedText,
  MediaSlot,
  OtherWorkEntry,
  PortfolioApp,
  PortfolioAppStatus,
  ResolvedAbout,
  ResolvedAppSummary,
  ResolvedCapability,
  ResolvedCapabilityFamily,
  ResolvedContactChannel,
  ResolvedEcosystem,
  ResolvedEcosystemGroup,
  ResolvedEcosystemNode,
  ResolvedEducation,
  ResolvedExperience,
  ResolvedLanguage,
  ResolvedMediaSlot,
  ResolvedOtherWork,
  ResolvedPortfolioApp,
  ResolvedRoadmapAct,
  ResolvedSpecRow,
  ResolvedStackGroup,
  ResolvedSupportEntry,
  RoadmapAct,
  SpecRow,
  SupportEntry,
} from './models';

export function resolveCapabilities(
  capabilities: readonly Capability[],
  language: Language,
): readonly ResolvedCapability[] {
  return capabilities.map((capability) => ({
    id: capability.id,
    act: capability.act,
    title: resolveText(capability.title, language),
    body: resolveText(capability.body, language),
    tag: resolveText(capability.tag, language),
    source: capability.source,
  }));
}

export function resolveSpecRows(
  rows: readonly SpecRow[],
  language: Language,
): readonly ResolvedSpecRow[] {
  return rows.map((row) => {
    const resolved: { label: string; value: string; note?: string } = {
      label: resolveText(row.label, language),
      value: resolveText(row.value, language),
    };

    if (row.note !== undefined) {
      resolved.note = resolveText(row.note, language);
    }

    return resolved;
  });
}

export function resolveRoadmapActs(
  acts: readonly RoadmapAct[],
  language: Language,
): readonly ResolvedRoadmapAct[] {
  return acts.map((act) => ({
    id: act.id,
    act: act.act,
    state: act.state,
    label: resolveText(act.label, language),
    title: resolveText(act.title, language),
    items: act.items.map((item) => resolveText(item, language)),
    source: act.source,
  }));
}

export function resolveMediaSlots(
  slots: readonly MediaSlot[],
  language: Language,
): readonly ResolvedMediaSlot[] {
  return slots.map((slot) => ({
    id: slot.id,
    kind: slot.kind,
    status: slot.status,
    title: resolveText(slot.title, language),
    note: resolveText(slot.note, language),
  }));
}

export function resolveContactChannels(
  channels: readonly ContactChannel[],
  language: Language,
): readonly ResolvedContactChannel[] {
  return channels.map((channel) => ({
    id: channel.id,
    kind: channel.kind,
    label: resolveText(channel.label, language),
    action: resolveText(channel.action, language),
    href: channel.href,
  }));
}

export function resolveApps(
  apps: readonly AppSummary[],
  language: Language,
): readonly ResolvedAppSummary[] {
  return apps.map((app) => ({
    id: app.id,
    name: app.name,
    tagline: resolveText(app.tagline, language),
    status: resolveText(app.status, language),
    href: app.href,
  }));
}

/**
 * Resolves one capability family, keeping the technologies and the evidence
 * source as they are: those are technical names, not copy.
 */
export function resolveCapabilityFamilies(
  families: readonly CapabilityFamily[],
  language: Language,
): readonly ResolvedCapabilityFamily[] {
  return families.map((family) => ({
    id: family.id,
    title: resolveText(family.title, language),
    summary: resolveText(family.summary, language),
    technologies: [...family.technologies],
    evidence: resolveText(family.evidence, language),
    evidenceSource: family.evidenceSource,
  }));
}

/** Resolves the other-work cards; the project name and the stack do not translate. */
export function resolveOtherWork(
  entries: readonly OtherWorkEntry[],
  language: Language,
): readonly ResolvedOtherWork[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: entry.title,
    summary: resolveText(entry.summary, language),
    stack: [...entry.stack],
    note: resolveText(entry.note, language),
  }));
}

/** Resolves one ecosystem node; a proper name is the same in both languages. */
function resolveEcosystemNode(node: EcosystemNode, language: Language): ResolvedEcosystemNode {
  return { id: node.id, name: resolveText(node.name, language) };
}

/**
 * Resolves the ecosystem map (S17). The node order is the catalog order, so the
 * choreography and the list read in the same sequence.
 */
export function resolveEcosystem(ecosystem: Ecosystem, language: Language): ResolvedEcosystem {
  const groups: readonly ResolvedEcosystemGroup[] = ecosystem.groups.map((group) => ({
    id: group.id,
    label: resolveText(group.label, language),
    nodes: group.nodes.map((node) => resolveEcosystemNode(node, language)),
  }));

  return {
    center: resolveEcosystemNode(ecosystem.center, language),
    groups,
  };
}

/** Resolves the profile page: periods, bullets, education, languages and stack. */
export function resolveAbout(about: About, language: Language): ResolvedAbout {
  const experience: readonly ResolvedExperience[] = about.experience.map((entry) => ({
    id: entry.id,
    period: resolveText(entry.period, language),
    role: resolveText(entry.role, language),
    bullets: entry.bullets.map((bullet) => resolveText(bullet, language)),
  }));

  const education: readonly ResolvedEducation[] = about.education.map((entry) => {
    const resolved: {
      id: string;
      title: string;
      detail: string;
      period?: string;
    } = {
      id: entry.id,
      title: resolveText(entry.title, language),
      detail: resolveText(entry.detail, language),
    };

    if (entry.period !== undefined) {
      resolved.period = resolveText(entry.period, language);
    }

    return resolved;
  });

  const languages: readonly ResolvedLanguage[] = about.languages.map((entry) => ({
    id: entry.id,
    name: resolveText(entry.name, language),
    level: resolveText(entry.level, language),
  }));

  const stack: readonly ResolvedStackGroup[] = about.stack.map((group) => ({
    id: group.id,
    label: resolveText(group.label, language),
    items: [...group.items],
  }));

  return {
    profile: resolveText(about.profile, language),
    experience,
    education,
    languages,
    stack,
  };
}

/** The chip text of a program state, so the label has one source. */
function statusLabelOf(status: PortfolioAppStatus, statuses: AppStatusCopy): LocalizedText {
  switch (status) {
    case 'shipping':
      return statuses.shipping;
    case 'in-development':
      return statuses.inDevelopment;
    default:
      return statuses.planned;
  }
}

/** Resolves the applications index and derives each card's route from its slug. */
export function resolvePortfolioApps(
  apps: readonly PortfolioApp[],
  statuses: AppStatusCopy,
  language: Language,
): readonly ResolvedPortfolioApp[] {
  return apps.map((app) => ({
    slug: app.slug,
    name: resolveText(app.name, language),
    blurb: resolveText(app.blurb, language),
    status: app.status,
    statusLabel: resolveText(statusLabelOf(app.status, statuses), language),
    imageSlotId: app.imageSlotId,
    href: `/apps/${app.slug}`,
    hasPage: app.hasPage,
  }));
}

/**
 * Finds the program a route names.
 *
 * An unknown slug or an absent parameter returns `null`; the caller renders the
 * not-found state instead of guessing a program.
 */
export function findPortfolioApp<T extends { readonly slug: string }>(
  apps: readonly T[],
  slug: string | null,
): T | null {
  if (slug === null) {
    return null;
  }

  return apps.find((app) => app.slug === slug) ?? null;
}

/** Resolves the contributions list. */
export function resolveSupportEntries(
  entries: readonly SupportEntry[],
  language: Language,
): readonly ResolvedSupportEntry[] {
  return entries.map((entry) => resolveSupportEntry(entry, language));
}

/** Resolves a single support entry, such as the cafecito entry. */
export function resolveSupportEntry(
  entry: SupportEntry,
  language: Language,
): ResolvedSupportEntry {
  return {
    id: entry.id,
    title: resolveText(entry.title, language),
    body: resolveText(entry.body, language),
    action: resolveText(entry.action, language),
    href: entry.href,
  };
}
