// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';
import tailwindcss from '@tailwindcss/vite';

// Deployed on Vercel: every content page prerenders to static HTML, and the
// one on-demand route (/tina-island, the visual-editing endpoint) runs as a
// Vercel function. Vercel sets VERCEL=1 during its builds; local builds and
// `pnpm preview` use a portable Node server instead. Set DEPLOY_ADAPTER to
// force one of them (e.g. `DEPLOY_ADAPTER=vercel pnpm build` to test the
// Vercel output locally).
async function getAdapter() {
	const vercel = async () => (await import('@astrojs/vercel')).default();
	const nodeStandalone = async () =>
		(await import('@astrojs/node')).default({ mode: 'standalone' });

	switch (process.env.DEPLOY_ADAPTER) {
		case 'vercel': return vercel();
		case 'node': return nodeStandalone();
		case undefined: break; // no override -> auto-detect below
		default:
			console.warn(`[astro.config] Unknown DEPLOY_ADAPTER "${process.env.DEPLOY_ADAPTER}" - ignoring and auto-detecting.`);
	}
	if (process.env.VERCEL) return vercel();

	return nodeStandalone();
}

// Prefer an explicit SITE_URL; otherwise use the URL the platform injects so
// Vercel deploys still emit absolute URLs (sitemap, RSS, OpenGraph).
// Local builds fall back to localhost.
function getSiteUrl() {
	if (process.env.SITE_URL) return process.env.SITE_URL;
	if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
	if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;

	return 'http://localhost:4321';
}

// https://astro.build/config
export default defineConfig({
	site: getSiteUrl(),
	output: 'static',
	adapter: await getAdapter(),
	// Internationalization — https://docs.astro.build/en/guides/internationalization/
	// Keep `locales`/`defaultLocale` in sync with src/i18n/ui.ts.
	// Every locale is prefixed (/en/…, /de/…), like next-intl's default
	// `localePrefix: 'always'`. `/` itself is the on-demand src/pages/index.astro
	// (cookie → Accept-Language → default), so Astro's own fixed redirect is off.
	i18n: {
		locales: ['en', 'de'],
		defaultLocale: 'en',
		routing: {
			prefixDefaultLocale: true,
			redirectToDefaultLocale: false,
		},
	},
	// `home.mdx` is served at the locale root; keep `/en/home` etc. working.
	redirects: { '/en/home': '/en/', '/de/home': '/de/' },
	integrations: [
		mdx(),
		sitemap({
			// `/` only redirects to a locale, so it doesn't belong in the sitemap
			// (left in, it'd also be mis-tagged as the unprefixed `en` alternate).
			filter: (page) => new URL(page).pathname !== '/',
			i18n: { defaultLocale: 'en', locales: { en: 'en', de: 'de' } },
		}),
		icon(),
		tina(),
	],
	build: {
		// Inline the (~10 KiB) bundled CSS into a <style> in <head> instead of a
		// separate render-blocking <link>. Astro's default ('auto') only inlines
		// stylesheets under ~4 KiB, leaving ours blocking first paint on mobile.
		inlineStylesheets: 'always',
	},
	// Tina Cloud rewrites CMS image src to assets.tina.io; let Astro
	// fetch those URLs at build time so <Image> can transcode + resize them.
	image: {
		// Astro 6 responsive images: auto-emit srcset so the browser picks a
		// variant matched to the rendered box + DPR, not the full intrinsic size.
		layout: 'constrained',
		remotePatterns: [{ protocol: 'https', hostname: 'assets.tina.io' }],
	},
	vite: {
		plugins: [tailwindcss(), tinaAdminDevRedirect()],
		// Bundle @tinacms/astro into the SSR build instead of resolving it
		// per-module on every cold request — otherwise each
		// `import TinaMarkdown from '@tinacms/astro/TinaMarkdown.astro'`
		// triggers a full Vite resolve + Astro-plugin compile of the
		// package's source `.astro` files on the first request.
		ssr: {
			noExternal: ['@tinacms/astro', '@tinacms/bridge'],
		},
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					if (warning.code === 'UNUSED_EXTERNAL_IMPORT' &&
						warning.exporter === 'tinacms/dist/client') {
						return;
					}
					warn(warning);
				}
			}
		}
	}
});
