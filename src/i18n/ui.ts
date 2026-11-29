/**
 * Locale list + UI strings — the Astro counterpart to next-intl's
 * `i18n/routing.ts` and `messages/{en,de}.json`.
 *
 * Astro's i18n config (astro.config.mjs) only knows about routing; it has
 * no message catalogue. Keep `locales`/`defaultLocale` here in sync with
 * the `i18n` block in astro.config.mjs (the config can't import TS).
 */
export const locales = ['en', 'de'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const isLocale = (value: unknown): value is Locale =>
	typeof value === 'string' && (locales as readonly string[]).includes(value);

/** BCP-47 tags for `og:locale` / `Intl` formatting. */
export const localeTags: Record<Locale, string> = { en: 'en_US', de: 'de_DE' };

export const ui = {
	en: {
		'NotFound.eyebrow': 'Error 404',
		'NotFound.title': 'Lost in space',
		'NotFound.description': "This page drifted out of orbit. Let's get you back to mission control.",
		'NotFound.link': 'Back to home',
		'LocaleSwitcher.label': 'Change language',
		'LocaleSwitcher.locale.en': '🇺🇸 English',
		'LocaleSwitcher.locale.de': '🇩🇪 Deutsch',
		'PostsList.title': 'Blog',
		'PostsList.back': 'Back to blog',
		'PostsList.updated': 'Last updated',
		'Footer.rights': 'All rights reserved.',
		'Footer.poweredBy': 'Powered by',
		'Header.toggleMenu': 'Toggle navigation menu',
	},
	de: {
		'NotFound.eyebrow': 'Fehler 404',
		'NotFound.title': 'Im All verloren',
		'NotFound.description': 'Diese Seite ist aus der Umlaufbahn geraten. Wir bringen dich zurück zur Bodenstation.',
		'NotFound.link': 'Zurück zur Startseite',
		'LocaleSwitcher.label': 'Sprache ändern',
		'LocaleSwitcher.locale.en': '🇺🇸 English',
		'LocaleSwitcher.locale.de': '🇩🇪 Deutsch',
		'PostsList.title': 'Blog',
		'PostsList.back': 'Zurück zum Blog',
		'PostsList.updated': 'Zuletzt aktualisiert',
		'Footer.rights': 'Alle Rechte vorbehalten.',
		'Footer.poweredBy': 'Betrieben mit',
		'Header.toggleMenu': 'Navigationsmenü umschalten',
	},
} as const satisfies Record<Locale, Record<string, string>>;

export type UiKey = keyof (typeof ui)[typeof defaultLocale];
