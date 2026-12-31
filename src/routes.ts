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

/** URL for a driver's season stats as of a weekend, e.g. `/2024/6/driver/hamilton?view=post`. */
export function driverPath(season: number, round: number, driverId: string, view: WeekendView): string {
  return `/${season}/${round}/driver/${encodeURIComponent(driverId)}?view=${view}`;
}

/** URL for a team's season stats as of a weekend, e.g. `/2024/6/team/mclaren?view=pre`. */
export function teamPath(season: number, round: number, constructorId: string, view: WeekendView): string {
  return `/${season}/${round}/team/${encodeURIComponent(constructorId)}?view=${view}`;
}
