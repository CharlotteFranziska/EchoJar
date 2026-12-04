import { CAVITY, MAX_SIZE, MIN_SIZE, planLayout, type Point } from '../bottleLayout';

function closestDistance(points: Point[]): number {
  let min = Infinity;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      min = Math.min(min, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
    }
  }
  return min;
}

const COUNTS = Array.from({ length: 50 }, (_, i) => i + 1);

describe('planLayout', () => {
  it('liefert für eine leere Flasche nichts', () => {
    expect(planLayout(0)).toEqual({ size: 0, points: [] });
  });

  it('legt eine einzelne Erinnerung groß in die Mitte', () => {
    const { size, points } = planLayout(1);
    expect(size).toBe(MAX_SIZE);
    expect(points).toEqual([{ x: CAVITY.cx, y: CAVITY.cy }]);
  });

  it.each(COUNTS)('gibt %i Erinnerungen je einen Platz', (count) => {
    expect(planLayout(count).points).toHaveLength(count);
  });

  it.each(COUNTS)('hält die Kugelgröße bei %i Erinnerungen in den Grenzen', (count) => {
    const { size } = planLayout(count);
    expect(size).toBeGreaterThanOrEqual(MIN_SIZE);
    expect(size).toBeLessThanOrEqual(MAX_SIZE);
  });

  it.each(COUNTS)('lässt bei %i Erinnerungen keine Kugel aus dem Innenraum ragen', (count) => {
    const { size, points } = planLayout(count);
    const radius = size / 2;
    for (const { x, y } of points) {
      expect(Math.abs(x - CAVITY.cx) + radius).toBeLessThanOrEqual(CAVITY.rx + 1e-9);
      expect(Math.abs(y - CAVITY.cy) + radius).toBeLessThanOrEqual(CAVITY.ry + 1e-9);
    }
  });

  it.each(COUNTS)('lässt Kugeln bei %i Erinnerungen nur leicht überlappen', (count) => {
    const { size, points } = planLayout(count);
    if (count < 2 || size === MIN_SIZE) return;
    // Bei voller Überlappung läge eine Kugel auf der anderen; erlaubt ist ein Rand.
    expect(closestDistance(points)).toBeGreaterThanOrEqual(size * 0.6);
  });

  it('macht die Kugeln kleiner, je voller die Flasche wird', () => {
    expect(planLayout(30).size).toBeLessThan(planLayout(3).size);
  });
});
