/*
 * Spoiler settings, saved on this device (browser storage). Every screen
 * reads them through useSpoilerSettings(), so a change shows up everywhere
 * at once.
 */
import { useSyncExternalStore } from 'react';
import { isLater, type RoundRef } from './spoilers';

export interface SpoilerSettings {
  /** The last race the user has watched. Null means the spoiler shield is off. */
  watched: RoundRef | null;
  /** Hide weekend results until the user taps to reveal them. */
  tapToReveal: boolean;
}

const KEY = 'f1today.spoilers.v1';
const DEFAULTS: SpoilerSettings = { watched: null, tapToReveal: true };

function load(): SpoilerSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const saved = JSON.parse(raw) as Partial<SpoilerSettings>;
    const w = saved.watched;
    return {
      watched: w && Number.isInteger(w.season) && Number.isInteger(w.round) ? w : null,
      tapToReveal: saved.tapToReveal ?? DEFAULTS.tapToReveal,
    };
  } catch {
    return DEFAULTS;
  }
}

let current = load();
const listeners = new Set<() => void>();

function save(next: SpoilerSettings) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing or storage turned off: the setting lasts until the page is closed.
  }
  listeners.forEach((l) => l());
}

export function setSpoilerSettings(change: Partial<SpoilerSettings>) {
  save({ ...current, ...change });
}

/** Mark a race as watched. It never moves the marker backwards. */
export function markWatched(race: RoundRef) {
  if (!current.watched || isLater(race, current.watched)) save({ ...current, watched: race });
}

// Pick up changes made in another tab or window.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    current = load();
    listeners.forEach((l) => l());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSpoilerSettings(): SpoilerSettings {
  return useSyncExternalStore(subscribe, () => current);
}

/*
 * Weekends whose results the user has revealed in this visit. Kept in memory
 * only, so results are hidden again the next time the app opens.
 */
const revealed = new Set<string>();
const revealListeners = new Set<() => void>();
let revealVersion = 0;

export function reveal(season: number, round: number) {
  revealed.add(`${season}-${round}`);
  revealVersion++;
  revealListeners.forEach((l) => l());
}

export function useRevealed(season: number, round: number): boolean {
  useSyncExternalStore(
    (l) => {
      revealListeners.add(l);
      return () => revealListeners.delete(l);
    },
    () => revealVersion,
  );
  return revealed.has(`${season}-${round}`);
}
