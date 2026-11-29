/**
 * Locale helpers — what next-intl's `useTranslations`, `getLocale` and
 * `createNavigation().Link` gave the Next.js site, rebuilt on Astro's
 * `astro:i18n` URL helpers.
 */
import { getRelativeLocaleUrl } from 'astro:i18n';
import { islandContext } from './island-locale';
import { defaultLocale, isLocale, locales, ui, type Locale, type UiKey } from './ui';

/**
 * Current locale for any component. Island renders first (see
 * `island-locale.ts`), then the URL-derived `Astro.currentLocale`.
 */
export function getLocale(astro: { currentLocale?: string | undefined }): Locale {
	const fromIsland = islandContext.getStore()?.locale;
	if (fromIsland) return fromIsland;
	return isLocale(astro.currentLocale) ? astro.currentLocale : defaultLocale;
}

/** Locale-less path of the current page (`/de/blog/x/` → `/blog/x/`). */
export function getPagePath(astro: { url: URL }): string {
	return islandContext.getStore()?.path ?? stripLocale(astro.url.pathname);
}

export function useTranslations(locale: Locale) {
	return (key: UiKey): string => ui[locale][key] ?? ui[defaultLocale][key];
}

/** First path segment if it is a configured locale. */
export function localeFromPath(pathname: string): Locale | undefined {
	const first = pathname.split('/').filter(Boolean)[0];
	return isLocale(first) ? first : undefined;
}

export function stripLocale(pathname: string): string {
	const segments = pathname.split('/').filter(Boolean);
	if (isLocale(segments[0])) segments.shift();
	const rest = segments.join('/');
	if (!rest) return '/';
	return `/${rest}${pathname.endsWith('/') ? '/' : ''}`;
}

/** Paths that must never get a locale prefix. */
const UNLOCALIZED = /^\/(admin|tina-island|_astro|_image)(\/|$)/;
const HAS_EXTENSION = /\/[^/]+\.[a-z0-9]+$/i;

/**
 * Prefix internal, root-relative links with the locale — the Astro
 * equivalent of swapping `next/link` for next-intl's `<Link>`. External
 * URLs, anchors, mailto:, assets and already-prefixed paths pass through.
 */
export function localizeHref<T extends string | null | undefined>(href: T, locale: Locale): T | string {
	if (!href || !href.startsWith('/') || href.startsWith('//')) return href;
	const match = /^([^?#]*)(.*)$/.exec(href)!;
	const path = match[1] || '/';
	const suffix = match[2];
	if (UNLOCALIZED.test(path) || HAS_EXTENSION.test(path) || localeFromPath(path)) return href;
	const localized = getRelativeLocaleUrl(locale, path.replace(/^\//, ''));
	// getRelativeLocaleUrl always appends a trailing slash; keep the author's form.
	const trimmed = path !== '/' && !path.endsWith('/') ? localized.replace(/\/$/, '') : localized;
	return trimmed + suffix;
}

export { locales, defaultLocale, isLocale, type Locale };
