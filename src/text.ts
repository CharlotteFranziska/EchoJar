/**
 * Wählt Einzahl oder Mehrzahl. In `many` wird `#` durch die Anzahl ersetzt:
 * plural(3, 'Eine Erinnerung', '# Erinnerungen') -> '3 Erinnerungen'
 */
export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many.replace('#', String(count));
}
