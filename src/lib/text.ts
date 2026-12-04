/**
 * Wählt Einzahl oder Mehrzahl. In `many` wird `#` durch die Anzahl ersetzt:
 * plural(3, 'Eine Erinnerung', '# Erinnerungen') -> '3 Erinnerungen'
 */
export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many.replace('#', String(count));
}

/**
 * Kürzt den Text so, dass er in die Kugel passt, ohne mitten im Wort
 * umzubrechen. Kleine Kugeln (viele Erinnerungen) bekommen nur ein kurzes Wort.
 */
export function shortenForOrb(source: string, small: boolean): string {
  const words = source.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  if (small) {
    const first = words[0];
    return first.length > 5 ? `${first.slice(0, 4)}…` : first;
  }
  const clipped = words.slice(0, 3).map((w) => (w.length > 9 ? `${w.slice(0, 8)}…` : w));
  const joined = clipped.join(' ');
  return joined.length > 18 ? `${joined.slice(0, 17)}…` : joined;
}
