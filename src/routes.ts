import type { WeekendView } from './lib/weekend';

/**
 * URL for a weekend page, e.g. `/2024/5?view=post`. `round` can be "last"
 * for the final round of a season. `date` records the date the user picked,
 * so the page can say "as of …".
 */
export function weekendPath(season: number, round: number | 'last', view: WeekendView, date?: string): string {
  const params = new URLSearchParams({ view });
  if (date) params.set('date', date);
  return `/${season}/${round}?${params}`;
}
