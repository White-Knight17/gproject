import { resolveText } from './language';
import type {
  AppStatusCopy,
  AppSummary,
  Capability,
  ContactChannel,
  Language,
  LocalizedText,
  MediaSlot,
  PortfolioApp,
  PortfolioAppStatus,
  ResolvedAppSummary,
  ResolvedCapability,
  ResolvedContactChannel,
  ResolvedMediaSlot,
  ResolvedPortfolioApp,
  ResolvedRoadmapAct,
  ResolvedSpecRow,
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
