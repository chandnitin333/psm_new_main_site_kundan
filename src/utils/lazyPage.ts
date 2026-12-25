import { lazy, type ComponentType } from 'react';

/**
 * React.lazy for route pages (code splitting: each page is its own small file, so the
 * first load is much faster).
 *
 * After a new deploy, a tab opened BEFORE the deploy may ask for an old chunk that no
 * longer exists → import fails. Reload the page once (fresh index.html → new chunk
 * names) instead of showing an error. A sessionStorage flag prevents reload loops.
 */
const RELOAD_FLAG = 'psm_chunk_reload';

export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(async () => {
    try {
      const mod = await load();
      sessionStorage.removeItem(RELOAD_FLAG);
      return mod;
    } catch (err) {
      if (!sessionStorage.getItem(RELOAD_FLAG)) {
        sessionStorage.setItem(RELOAD_FLAG, '1');
        window.location.reload();
        // keep suspense showing until the reload happens
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}
