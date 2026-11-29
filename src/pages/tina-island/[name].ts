/**
 * Single dynamic endpoint that handles every island refetch the bridge
 * sends. The URL path (`/tina-island/page`, `/tina-island/global`, …)
 * selects an entry from the registry in `src/lib/islands.ts`; the route
 * itself comes from `@tinacms/astro/experimental`, so adding a new editable
 * region only ever touches the registry.
 */
import type { APIRoute } from 'astro';
import { experimental_createIslandRoute } from '@tinacms/astro/experimental';
import { islandLocale, islands } from '../../lib/islands';
import { islandContext } from '../../i18n/island-locale';

export const prerender = false;

const route = experimental_createIslandRoute(islands);

// Islands render outside their page, so `Astro.currentLocale` is meaningless
// here. Run the render inside an AsyncLocalStorage seeded from the island's
// `locale`/`path` params; `getLocale()` / `getPagePath()` read it first.
export const ALL: APIRoute = (context) =>
	islandContext.run(
		{
			locale: islandLocale(context.url.searchParams),
			path: context.url.searchParams.get('path') ?? '/',
		},
		() => route(context),
	);
