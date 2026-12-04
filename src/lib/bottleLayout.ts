/*
 * Koordinatensystem der Flasche. Alle Werte sind App-Koordinaten; der
 * Bildschirm skaliert sie später auf die tatsächliche Breite.
 */

/** Sichtbarer Ausschnitt (SVG-viewBox). */
export const VIEWBOX_WIDTH = 200;
export const VIEWBOX_HEIGHT = 266;
export const VIEWBOX_TOP = 30;

/** Innenraum, in dem die Erinnerungen schweben dürfen (Ellipse). */
export const CAVITY = { cx: 100, cy: 207, rx: 72, ry: 60 };

export type Point = { x: number; y: number };

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
export const MAX_SIZE = 64;
export const MIN_SIZE = 28;
/** > 1: Kugeln dürfen sich leicht überlappen, wie echte Blasen in einem Glas. */
const OVERLAP = 1.38;

/** Sonnenblumen-Muster: n Punkte gleichmäßig in einer Ellipse. */
function spiral(n: number, rx: number, ry: number): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const radius = n === 1 ? 0 : Math.sqrt((i + 0.5) / n);
    const angle = i * GOLDEN_ANGLE;
    return {
      x: CAVITY.cx + radius * rx * Math.cos(angle),
      y: CAVITY.cy + radius * ry * Math.sin(angle),
    };
  });
}

function closestPair(points: Point[]): number {
  let min = Infinity;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      if (d < min) min = d;
    }
  }
  return min;
}

/**
 * Bestimmt Plätze und Größe der Kugeln in Flaschen-Koordinaten.
 *
 * Größe und Plätze hängen voneinander ab: große Kugeln brauchen einen
 * kleineren Innenraum (Abstand zur Glaswand), was die Kugeln wieder enger
 * zusammenrücken lässt. Ein paar Durchläufe finden den stabilen Punkt;
 * dabei dürfen sich Nachbarn leicht überlappen (OVERLAP), damit die
 * Kugeln auch bei vielen Erinnerungen groß bleiben.
 */
export function planLayout(count: number): { size: number; points: Point[] } {
  if (count <= 0) return { size: 0, points: [] };

  let size = MAX_SIZE;
  if (count > 1) {
    for (let pass = 0; pass < 5; pass++) {
      const probe = spiral(count, CAVITY.rx - size / 2, CAVITY.ry - size / 2);
      const next = Math.max(MIN_SIZE, Math.min(MAX_SIZE, closestPair(probe) * OVERLAP));
      const settled = Math.abs(next - size) < 0.4;
      size = next;
      if (settled) break;
    }
  }

  const points = spiral(
    count,
    Math.max(8, CAVITY.rx - size / 2),
    Math.max(10, CAVITY.ry - size / 2)
  );
  return { size, points };
}
