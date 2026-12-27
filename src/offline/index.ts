import { Updater, versionName } from './updater';

declare const __GAME_VERSION__: string;

/** When this build's code was committed. */
export const GAME_VERSION = versionName(__GAME_VERSION__);

/** Null where there is no offline copy: dev server, branch previews, blocked service workers. */
export const updater: Updater | null =
  import.meta.env.PROD && !import.meta.env.VITE_PREVIEW_BRANCH && 'serviceWorker' in navigator
    ? new Updater({
        container: navigator.serviceWorker,
        url: `${import.meta.env.BASE_URL}sw.js`,
        scope: import.meta.env.BASE_URL,
        reload: () => window.location.reload(),
      })
    : null;

const RECHECK_MS = 60 * 60 * 1000;

export function startOffline(): void {
  if (!updater) return;
  const u = updater;
  // After load, so saving files never competes with starting the game.
  const begin = () => void u.start();
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load', begin, { once: true });
  // Ask the browser not to clear the saved game when space runs low.
  void navigator.storage?.persist?.().catch(() => {});
  // Home-screen apps can stay open for days: look again when they come back.
  let last = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < RECHECK_MS) return;
    last = Date.now();
    void u.refresh();
  });
}
