/**
 * Team colours, keyed by the API's `constructorId`.
 *
 * Add or change teams here. The values follow the colours F1 uses on its
 * timing graphics and websites. Entries marked "approx." are best guesses
 * that are worth checking against the official graphics.
 */
const TEAM_COLORS: Record<string, string> = {
  // Current grid
  red_bull: '#3671C6',
  ferrari: '#E8002D',
  mercedes: '#27F4D2',
  mclaren: '#FF8000',
  aston_martin: '#229971',
  alpine: '#0093CC',
  williams: '#64C4FF',
  rb: '#6692FF',
  sauber: '#52E252',
  haas: '#B6BABD',
  audi: '#FF2D00', // approx.
  cadillac: '#C9A86A', // approx.

  // Recent former teams
  alphatauri: '#5E8FAA',
  alfa: '#C92D4B',
  toro_rosso: '#469BFF',
  racing_point: '#F596C8',
  force_india: '#F596C8',
  renault: '#FFF500',
  lotus_f1: '#FFB800',
  manor: '#ED1C24',
  marussia: '#6E0000',
  caterham: '#005030',
  hrt: '#B2945E',
  virgin: '#C82E37',
  toyota: '#CC0000',
  bmw_sauber: '#6CD3BF',
  honda: '#FFFFFF',
  brawn: '#B8FD6E',
  super_aguri: '#E4002B',
  spyker: '#F26722',
  jaguar: '#08623E',
  bar: '#E5E4E2',
  jordan: '#F6E600',
  minardi: '#2E2E2E',
  benetton: '#00A651',
  lotus: '#FFB800',
  tyrrell: '#1E3A8A',
  brabham: '#1D4E2C',
};

/** Used for teams with no entry above. */
export const FALLBACK_TEAM_COLOR = '#67676D';

export function getTeamColor(constructorId: string | undefined): string {
  if (!constructorId) return FALLBACK_TEAM_COLOR;
  return TEAM_COLORS[constructorId] ?? FALLBACK_TEAM_COLOR;
}
