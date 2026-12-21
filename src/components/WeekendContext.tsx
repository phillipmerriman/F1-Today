import { createContext, useContext } from 'react';
import type { WeekendView } from '../lib/weekend';

export interface WeekendLinkTarget {
  season: number;
  round: number;
  view: WeekendView;
}

/**
 * The weekend being shown. Driver names inside it link to that driver's
 * stats as of this weekend; outside it they are plain text.
 */
export const WeekendContext = createContext<WeekendLinkTarget | null>(null);

export const useWeekendContext = () => useContext(WeekendContext);
