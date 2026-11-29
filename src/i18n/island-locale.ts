/**
 * Carries the locale into Tina visual-editing island renders.
 *
 * Islands are re-rendered by `/tina-island/[name]` through Astro's
 * container API, outside the page that owns them — so `Astro.currentLocale`
 * there is derived from `/tina-island/...` and silently falls back to the
 * default locale. The island route runs each request inside this store
 * (seeded from the `locale` island param), and `getLocale()` reads it first.
 */
import { AsyncLocalStorage } from 'node:async_hooks';
import type { Locale } from './ui';

export interface IslandContext {
	locale: Locale;
	/** Locale-less path of the page that owns the island, e.g. `/blog/foo/`. */
	path: string;
}

export const islandContext = new AsyncLocalStorage<IslandContext>();
