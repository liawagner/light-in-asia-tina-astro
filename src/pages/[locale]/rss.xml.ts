import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { getConfig, listBlogs } from '../../lib/data';
import { isLocale, locales, defaultLocale } from '../../i18n/ui';

export const prerender = true;

export function getStaticPaths() {
	return locales.map((locale) => ({ params: { locale } }));
}

/** One feed per locale: `/en/rss.xml`, `/de/rss.xml`. */
export async function GET(context: APIContext) {
	const locale = isLocale(context.params.locale) ? context.params.locale : defaultLocale;
	const [posts, config] = await Promise.all([listBlogs(locale), getConfig(locale)]);
	const seo = config.data?.config?.seo;
	return rss({
		title: seo?.title ?? 'TinaCMS + Astro',
		description: seo?.description ?? '',
		site: context.site ?? '',
		customData: `<language>${locale}</language>`,
		items: posts.map((post) => ({
			title: post.title,
			description: post.description ?? undefined,
			pubDate: post.pubDate ? new Date(post.pubDate) : undefined,
			link: getRelativeLocaleUrl(locale, `blog/${post.slug}/`),
		})),
	});
}
