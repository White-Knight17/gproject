import { HOUSE_POINT, ringLinks, ringPoints, spokePath } from './ecosystem-links';

/**
 * The wiring of the ecosystem map is pure geometry: one connector per node, from
 * the house to the node. The diagram is drawn in a `100 × 100` box, so a point is
 * a percentage pair and the tests can read the numbers.
 */

const NODE_IDS = ['g-music', 'forgejo', 'nextcloud', 'navidrome', 'taskview', 'n8n'];

function numbersIn(path: string): number[] {
  return Array.from(path.matchAll(/-?\d+(?:\.\d+)?/g), (match) => Number.parseFloat(match[0]));
}

describe('spokePath', () => {
  it('draws a cubic from the house to the node', () => {
    const path = spokePath(HOUSE_POINT, { x: 20, y: 50 });

    expect(path.startsWith('M')).toBe(true);
    expect(path).toContain('C');
    expect(numbersIn(path)[0]).toBe(HOUSE_POINT.x);
    expect(numbersIn(path)[1]).toBe(HOUSE_POINT.y);
    expect(numbersIn(path).slice(-2)).toEqual([20, 50]);
  });

  it('turns the elbow along the axis the node actually lies on', () => {
    const sideways = numbersIn(spokePath(HOUSE_POINT, { x: 20, y: 50 }));
    const upward = numbersIn(spokePath(HOUSE_POINT, { x: 50, y: 12 }));

    // A horizontal spoke controls horizontally, a vertical one vertically.
    expect(sideways[2]).not.toBe(HOUSE_POINT.x);
    expect(sideways[3]).toBe(HOUSE_POINT.y);
    expect(upward[2]).toBe(HOUSE_POINT.x);
    expect(upward[3]).not.toBe(HOUSE_POINT.y);
  });
});

describe('ringLinks', () => {
  it('gives every node exactly one connector of its own', () => {
    const links = ringLinks(NODE_IDS);

    expect(links.map((link) => link.id)).toEqual(NODE_IDS);
    expect(new Set(links.map((link) => link.id)).size).toBe(NODE_IDS.length);
  });

  it('starts every connector at the house and inside the drawn box', () => {
    for (const point of ringPoints(NODE_IDS).values()) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(100);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(100);
    }

    for (const link of ringLinks(NODE_IDS)) {
      const numbers = numbersIn(link.d);

      expect(link.d.length).toBeGreaterThan(0);
      expect(numbers[0]).toBe(HOUSE_POINT.x);
      expect(numbers[1]).toBe(HOUSE_POINT.y);
    }
  });

  it('keeps the spacing even, so no two nodes share a connector', () => {
    const points = Array.from(ringPoints(NODE_IDS).values());
    const keys = new Set(points.map((point) => `${point.x}:${point.y}`));

    expect(keys.size).toBe(points.length);
  });

  it('has nothing to draw for an empty map', () => {
    expect(ringLinks([])).toEqual([]);
    expect(ringPoints([]).size).toBe(0);
  });
});
