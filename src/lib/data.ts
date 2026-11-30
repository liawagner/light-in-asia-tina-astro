/**
 * Per-collection data loaders + the data shapes they return.
 *
 * Loaders call the generated Tina client and pipe the result through
 * `requestWithMetadata()` so the editor overlay flows in when the page
 * renders inside the admin iframe and `tinaField()` has its metadata.
 *
 * Types below are pure derivations — no hand-written shapes. Each one is
 * either inferred from a loader's return type (`CmsConfig`/`CmsPage`/
 * `CmsBlog`) or `Extract`/index-accessed off those. The Tina collection
 * is the source of truth; regen with `tinacms dev` and everything
 * downstream updates.
 */
import type { TinaRichTextContent } from '@tinacms/astro';
import { requestWithMetadata } from '@tinacms/astro/data';
import client from '../../tina/__generated__/client';
import type { Locale } from '../i18n/ui';

/**
 * Content is organised in locale folders (`page/en/home.mdx`,
 * `blog/de/foo.mdx`, `config/en/config.json`), like the Next.js site.
 * Try the locale file first, then fall back to a locale-less root file.
 * The fallback runs *before* `requestWithMetadata`, which swallows query
 * errors (so a missing file can't be detected after it).
 */
async function firstFound<T>(query: (relativePath: string) => Promise<T>, paths: string[]): Promise<T> {
	let firstError: unknown;
	for (const relativePath of paths) {
		try {
			return await query(relativePath);
		} catch (error) {
			firstError ??= error;
		}
	}
	throw firstError;
}

export const getConfig = (locale: Locale) =>
	requestWithMetadata(
		firstFound((relativePath) => client.queries.config({ relativePath }), [`${locale}/config.json`, 'config.json']),
	);

export const getPage = (slug: string, locale: Locale) =>
	requestWithMetadata(
		firstFound((relativePath) => client.queries.page({ relativePath }), [`${locale}/${slug}.mdx`, `${slug}.mdx`]),
		{ priority: 'primary' },
	);

export const getBlog = (slug: string, locale: Locale) =>
	requestWithMetadata(
		firstFound((relativePath) => client.queries.blog({ relativePath }), [`${locale}/${slug}.mdx`, `${slug}.mdx`]),
		{ priority: 'primary' },
	);

/** Locale-less slug: `breadcrumbs` minus the leading locale folder. */
const slugOf = (node: { _sys: { breadcrumbs: string[] } }) => node._sys.breadcrumbs.slice(1).join('/');
const inLocale = (locale: Locale) => (node: { _sys: { breadcrumbs: string[] } }) =>
	node._sys.breadcrumbs[0] === locale;

/** Walk every page of a Tina connection (they are paginated). */
async function allNodes<N>(
	fetchPage: (after?: string) => Promise<{ edges?: ({ node?: N | null } | null)[] | null; pageInfo: { hasNextPage: boolean; endCursor: string } }>,
): Promise<N[]> {
	const nodes: N[] = [];
	let after: string | undefined;
	for (;;) {
		const conn = await fetchPage(after);
		for (const edge of conn.edges ?? []) if (edge?.node) nodes.push(edge.node);
		if (!conn.pageInfo.hasNextPage) return nodes;
		after = conn.pageInfo.endCursor;
	}
}

export async function listPages(locale: Locale) {
	const nodes = await allNodes(async (after) =>
		(await client.queries.pageConnection({ first: 50, after })).data.pageConnection);
	return nodes.filter(inLocale(locale)).map((node) => ({ ...node, slug: slugOf(node) }));
}

export async function listBlogs(locale: Locale) {
	const nodes = await allNodes(async (after) =>
		(await client.queries.blogConnection({ first: 50, after })).data.blogConnection);
	return nodes
		.filter(inLocale(locale))
		.map((node) => ({ ...node, slug: slugOf(node) }))
		.sort((a, b) => {
			const ad = a.pubDate ? new Date(a.pubDate).valueOf() : 0;
			const bd = b.pubDate ? new Date(b.pubDate).valueOf() : 0;
			return bd - ad;
		});
}

export type CmsConfig = Awaited<ReturnType<typeof getConfig>>['data']['config'];
export type CmsPage = Awaited<ReturnType<typeof getPage>>['data']['page'];
export type CmsBlog = Awaited<ReturnType<typeof getBlog>>['data']['blog'];

export type PageBlock = NonNullable<NonNullable<CmsPage['blocks']>[number]>;
export type PageBlockTypename = PageBlock['__typename'];

export type HeroBlock = Extract<PageBlock, { __typename: 'PageBlocksHero' }>;
export type CalloutBlock = Extract<PageBlock, { __typename: 'PageBlocksCallout' }>;
export type FeaturesBlock = Extract<PageBlock, { __typename: 'PageBlocksFeatures' }>;
export type StatsBlock = Extract<PageBlock, { __typename: 'PageBlocksStats' }>;
export type CtaBlock = Extract<PageBlock, { __typename: 'PageBlocksCta' }>;
export type ContentBlock = Extract<PageBlock, { __typename: 'PageBlocksContent' }>;
export type TestimonialBlock = Extract<PageBlock, { __typename: 'PageBlocksTestimonial' }>;
export type VideoBlock = Extract<PageBlock, { __typename: 'PageBlocksVideo' }>;
export type SplitBlock = Extract<PageBlock, { __typename: 'PageBlocksSplit' }>;
export type Hero2Block = Extract<PageBlock, { __typename: 'PageBlocksHero2' }>;
export type Content2Block = Extract<PageBlock, { __typename: 'PageBlocksContent2' }>;
export type ImageContentBlock = Extract<PageBlock, { __typename: 'PageBlocksImageContent' }>;

export type CmsConfigNav = NonNullable<NonNullable<CmsConfig['nav']>[number]>;
export type CmsConfigContactLink = NonNullable<NonNullable<CmsConfig['contactLinks']>[number]>;
export type CmsConfigSeo = NonNullable<CmsConfig['seo']>;

export type Action = NonNullable<NonNullable<HeroBlock['actions']>[number]>;
export type ImageField = NonNullable<HeroBlock['image']>;
export type FeatureItem = NonNullable<NonNullable<FeaturesBlock['items']>[number]>;
export type StatItem = NonNullable<NonNullable<StatsBlock['stats']>[number]>;
export type TestimonialItem = NonNullable<NonNullable<TestimonialBlock['testimonials']>[number]>;

/** Tina rich-text bodies are typed as `any` in the generated client; this is what `<TinaMarkdown>` expects. */
export type RichText = TinaRichTextContent;
