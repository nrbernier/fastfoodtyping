import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Branch previews (tools/build-site.sh) set VITE_BASE to their own folder and
// VITE_PREVIEW_BRANCH to the branch name. Previews skip the offline service
// worker so they always load fresh, and the main site's worker leaves them alone.
const base = process.env.VITE_BASE ?? '/fastfoodtyping/';
const preview = Boolean(process.env.VITE_PREVIEW_BRANCH);

// The commit's date, not the build's: the site is rebuilt for every branch push,
// and an unchanged game must not look like a new version.
function commitDate(): string {
  try {
    return execSync('git log -1 --format=%cI', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

export default defineConfig({
  base,
  define: { __GAME_VERSION__: JSON.stringify(commitDate()) },
  plugins: [
    !preview && VitePWA({
      // A new version waits until the player loads it from the title menu or
      // closes the game; src/offline registers the worker and handles both.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'favicon-32.png'],
      manifest: {
        name: 'Short-Order Hero',
        short_name: 'ShortOrder',
        description: "A 50's diner typing arcade game — type fast, serve weird.",
        theme_color: '#2f7f7b',
        background_color: '#2f7f7b',
        display: 'standalone',
        // Hot Dog Hank; regenerate with `python3 tools/make-icons.py`.
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['preview/**'],
        navigateFallbackDenylist: [/\/preview\//],
      },
    }),
  ],
});
