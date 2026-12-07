import { useSyncExternalStore } from 'react';

const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
function syncDocument() {
  document.documentElement.dataset.motion = preference.matches ? 'off' : 'on';
}
syncDocument();
preference.addEventListener('change', syncDocument);
function subscribe(update: () => void) {
  preference.addEventListener('change', update);
  return () => preference.removeEventListener('change', update);
}
export function useMotionEnabled() {
  return useSyncExternalStore(subscribe, () => !preference.matches);
}
