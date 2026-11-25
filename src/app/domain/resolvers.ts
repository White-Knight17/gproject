import { resolveText } from './language';
import type {
  AppSummary,
  Capability,
  ContactChannel,
  Language,
  MediaSlot,
  ResolvedAppSummary,
  ResolvedCapability,
  ResolvedContactChannel,
  ResolvedMediaSlot,
  ResolvedRoadmapAct,
  ResolvedSpecRow,
  RoadmapAct,
  SpecRow,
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
