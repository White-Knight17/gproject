/**
 * The wiring of the ecosystem map (S17): one connector per node, drawn from the
 * house at the centre.
 *
 * Pure geometry only — no Angular, no DOM. A point is a percentage pair inside a
 * `100 × 100` box, which is exactly the `viewBox` of the decorative `svg` layer
 * (`preserveAspectRatio="none"`), so the same numbers work at any size.
 *
 * The map renders the ring layout first, so the diagram is whole before anything
 * is measured and stays whole on a platform that cannot measure at all; the
 * component then re-points each connector at the node it measured.
 */

/** A position inside the map box, in percent of its width and height. */
export interface MapPoint {
  readonly x: number;
  readonly y: number;
}

/** One connector of the map, owned by the node it reaches. */
export interface MapLink {
  readonly id: string;
  readonly d: string;
}

/** Where the house sits: the centre of the map box. */
export const HOUSE_POINT: MapPoint = { x: 50, y: 50 };

/** Radii of the fallback ring, in percent of the map box. */
const RING_RADIUS_X = 32;
const RING_RADIUS_Y = 30;

/** Two decimals: enough for a 100-unit box, short enough to read in the DOM. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * A cubic from the house to one node.
 *
 * The control points follow the axis the node actually lies on, so a node above
 * the house gets a vertical elbow and a node beside it gets a horizontal one —
 * the same shape the diagram has always been drawn with.
 */
export function spokePath(from: MapPoint, to: MapPoint): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const vertical = Math.abs(dy) >= Math.abs(dx);
  const first = vertical
    ? { x: from.x, y: round(from.y + dy * 0.55) }
    : { x: round(from.x + dx * 0.55), y: from.y };
  const second = vertical
    ? { x: to.x, y: round(to.y - dy * 0.55) }
    : { x: round(to.x - dx * 0.55), y: to.y };

  return `M${from.x} ${from.y} C${first.x} ${first.y} ${second.x} ${second.y} ${round(to.x)} ${round(to.y)}`;
}

/**
 * The fallback ring: every node evenly spaced around the house, starting at the
 * top. Deterministic, so a connector exists for every node even when the platform
 * reports no geometry — a test DOM, a hidden tab, a browser without layout.
 */
export function ringPoints(ids: readonly string[]): ReadonlyMap<string, MapPoint> {
  const points = new Map<string, MapPoint>();
  const step = (2 * Math.PI) / Math.max(1, ids.length);

  ids.forEach((id, index) => {
    const angle = -Math.PI / 2 + index * step;

    points.set(id, {
      x: round(HOUSE_POINT.x + Math.cos(angle) * RING_RADIUS_X),
      y: round(HOUSE_POINT.y + Math.sin(angle) * RING_RADIUS_Y),
    });
  });

  return points;
}

/** One connector per node, house to node, in catalog order. */
export function ringLinks(ids: readonly string[]): readonly MapLink[] {
  const links: MapLink[] = [];

  for (const [id, point] of ringPoints(ids)) {
    links.push({ id, d: spokePath(HOUSE_POINT, point) });
  }

  return links;
}
