import { useSyncExternalStore } from 'react';

// The settings dialog's open state lives outside React, so any screen can open it.
let open = false;
const listeners = new Set<() => void>();

function setOpen(next: boolean) {
  open = next;
  listeners.forEach((l) => l());
}

export const openSpoilerSettings = () => setOpen(true);
export const closeSpoilerSettings = () => setOpen(false);

export function useSettingsDialogOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
  );
}
