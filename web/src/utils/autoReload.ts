// GitHub Pages caches index.html for 10 minutes, so a visitor can keep an old build after a deploy.
// Compare our build id with the deployed version.json and reload past the cache when it changed.

const CHECK_EVERY_MS = 5 * 60 * 1000;
const PARAM = 'v';

async function check() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}version.json`, { cache: 'no-store' });
    if (!response.ok) return;
    const { buildId } = (await response.json()) as { buildId: string };
    const url = new URL(window.location.href);
    // Already reloaded towards this build but still served the old page: don't loop
    if (buildId === import.meta.env.VITE_BUILD_ID || url.searchParams.get(PARAM) === buildId)
      return;
    url.searchParams.set(PARAM, buildId); // new URL = new cache entry for index.html
    window.location.replace(url);
  } catch {
    // offline or blocked: keep the current version
  }
}

export function startAutoReload() {
  if (!import.meta.env.PROD) return;
  const url = new URL(window.location.href);
  if (url.searchParams.get(PARAM) === import.meta.env.VITE_BUILD_ID) {
    url.searchParams.delete(PARAM);
    window.history.replaceState(window.history.state, '', url);
  }
  void check();
  setInterval(check, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void check();
  });
}
