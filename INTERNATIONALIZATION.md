# Internationalized (i18n) TinaCMS Astro Starter

This starter uses Astro's built-in [i18n routing](https://docs.astro.build/en/guides/internationalization/) to serve the TinaCMS Astro starter in English and German. The feature set matches the [next-intl setup](https://next-intl.dev/docs/getting-started/app-router/with-i18n-routing) of the Next.js sister project (`light-in-asia-site`, see its `INTERNATIONALIZATION.md`):

- Every locale is prefixed: `/en/…` and `/de/…`
- `/` redirects to the visitor's language, using the `LOCALE` cookie first, then the browser's `Accept-Language`, then `en`
- Pages, blog posts and the global config (nav, SEO, footer) are stored per locale
- UI strings are translated, as are the 404 page and date formatting
- A locale switcher with flags sits before the site name and in the mobile menu
- Internal links automatically get the current locale prefix
- `hreflang` alternates, `og:locale`, a localized sitemap and one RSS feed per locale
- Visual editing in `/admin` works in both languages

## next-intl vs Astro i18n

| | next-intl (Next.js) | Astro (this project) |
|---|---|---|
| Locale config | `i18n/routing.ts` | `i18n` block in `astro.config.mjs` + `src/i18n/ui.ts` |
| Prefix every locale | `localePrefix: 'always'` (default) | `routing.prefixDefaultLocale: true` |
| `/` → preferred locale | middleware (`NEXT_LOCALE` cookie + Accept-Language) | on-demand `src/pages/index.astro` (`LOCALE` cookie + `Astro.preferredLocale`) |
| Route folder | `app/[locale]/…` | `src/pages/[locale]/…` + `getStaticPaths` |
| Locale validation | `hasLocale()` + `notFound()` in every page | `getStaticPaths` only emits configured locales |
| Messages | `messages/*.json`, ICU, `useTranslations` | `src/i18n/ui.ts`, plain strings, `useTranslations(locale)` |
| Locale-aware links | `<Link>` from `createNavigation` | `localizeHref()` in `Button`, nav, callout and rich text |
| Admin exclusion | `matcher` excludes `/admin` | not needed (`/admin` is static, and Astro's i18n router ignores endpoints) |

Astro has no message catalogue and no `<Link>` component. Those are the two small helpers in `src/i18n/`.

## 1. Configure Astro i18n: `astro.config.mjs`

```js
i18n: {
  locales: ['en', 'de'],
  defaultLocale: 'en',
  routing: {
    prefixDefaultLocale: true,     // /en/… as well as /de/…
    redirectToDefaultLocale: false // `/` is our own on-demand page (step 5)
  },
},
redirects: { '/en/home': '/en/', '/de/home': '/de/' },
integrations: [
  sitemap({
    filter: (page) => new URL(page).pathname !== '/',
    i18n: { defaultLocale: 'en', locales: { en: 'en', de: 'de' } },
  }),
  // …
],
```

## 2. Add the locale list and messages: `src/i18n/ui.ts`

These take the place of `i18n/routing.ts` and `messages/{en,de}.json`. Keep `locales` in sync with `astro.config.mjs`. The ICU `{locale, select, …}` message becomes plain keys:

```ts
export const locales = ['en', 'de'] as const;
export const defaultLocale = 'en';

export const ui = {
  en: { 'NotFound.title': 'Lost in space', 'LocaleSwitcher.locale.de': '🇩🇪 Deutsch', /* … */ },
  de: { 'NotFound.title': 'Im All verloren', 'LocaleSwitcher.locale.de': '🇩🇪 Deutsch', /* … */ },
};
```

## 3. Add the helpers: `src/i18n/utils.ts`

- `getLocale(Astro)`: the current locale, the counterpart of next-intl's `getLocale()` / `useLocale()`
- `useTranslations(locale)`: looks up a string and falls back to `en` if the key is missing
- `localizeHref(href, locale)`: turns `/about` into `/de/about`. External URLs, `#anchors`, assets, `/admin` and links that already have a prefix pass through unchanged. This replaces the `next/link` → `@/i18n/navigation` swap.
- `stripLocale()`, `localeFromPath()`, `getPagePath()`: path utilities used by the switcher, hreflang and the 404 page

## 4. Move content into locale folders

This is the same layout as the Next.js site. Each file's first breadcrumb is its locale:

```
src/content/page/en/home.mdx        src/content/page/de/home.mdx
src/content/page/en/about.mdx       src/content/page/de/about.mdx
src/content/blog/en/*.mdx           src/content/blog/de/*.mdx
src/content/config/en/config.json   src/content/config/de/config.json
```

- Use the same filename in each locale, so the switcher can map `/en/blog/x/` to `/de/blog/x/`.
- Keep links locale-neutral (`/blog`, `/about`), both in the nav config and in rich text. They're prefixed when the page renders.
- **New documents** created in `/admin` must go inside an `en/` or `de/` folder.

### Loaders: `src/lib/data.ts`

`getPage(slug, locale)`, `getBlog(slug, locale)` and `getConfig(locale)` try `${locale}/${slug}.mdx` first and fall back to a root `${slug}.mdx`. This is the same try/catch as in `app/[locale]/page.tsx`. The fallback runs *before* `requestWithMetadata()`, because that function swallows query errors.

`listPages(locale)` / `listBlogs(locale)` page through the whole Tina connection, keep only nodes whose `_sys.breadcrumbs[0] === locale`, and return a locale-less `slug` (the counterpart of `breadcrumbsWithoutLocale`).

### Tina preview routing: `tina/collections/{page,blog}.ts`

```ts
router: ({ document }) => {
  const [locale, ...rest] = document._sys.breadcrumbs;
  const path = rest.join('/');
  return path === 'home' ? `/${locale}/` : `/${locale}/${path}`;
},
```

## 5. Set up the routes in `src/pages/`

```
src/pages/index.astro                 on-demand: `/` → /<locale>/
src/pages/404.astro                   on-demand: copy follows /<locale>/ in the URL
src/pages/[locale]/index.astro
src/pages/[locale]/[...slug].astro
src/pages/[locale]/blog/index.astro   only this locale's posts
src/pages/[locale]/blog/[...slug].astro
src/pages/[locale]/rss.xml.ts         /en/rss.xml, /de/rss.xml
src/pages/tina-island/[name].ts       unchanged URL, now locale-aware (step 6)
```

Every `getStaticPaths` returns `locales.flatMap(…)`. Everything except `/` and the 404 page is still prerendered to static HTML. Those two run on the adapter the starter already ships for `/tina-island`.

## 6. Make visual editing locale-aware

`<TinaIsland>` regions are re-rendered by `/tina-island/[name]` through Astro's container API, outside their page. There, `Astro.currentLocale` is derived from `/tina-island/…` and quietly falls back to `en`. To get the right locale anyway:

- Pages pass the locale in the island params: `params={{ slug, locale }}`. `Base.astro` passes `{ locale, path }` for the header and footer islands.
- `src/lib/islands.ts` forwards `params.get('locale')` to the loaders.
- `src/pages/tina-island/[name].ts` runs the render inside an `AsyncLocalStorage` (`src/i18n/island-locale.ts`), and `getLocale()` reads that store first. As a result, links, dates, translated strings and the switcher come out right during live edits, without passing a `locale` prop through every block.

## 7. Localize the layout and components

- `Base.astro`: sets `<html lang={locale}>`, calls `getConfig(locale)`, and passes island params
- `BaseHead.astro`: adds `<link rel="alternate" hreflang>` for each locale plus `x-default`, and `og:locale`
- `ui/Button.astro`: runs `href` through `localizeHref`, which covers the Hero, CTA and Split actions
- `blocks/Callout.astro`, `Header.astro` nav, `BlogPost.astro` "Back to blog": `localizeHref` / `getRelativeLocaleUrl`
- `mdx/RichTextLink.astro`: an `a` override for `<TinaMarkdown>` that localizes links inside rich-text bodies
- `FormattedDate.astro`: `toLocaleDateString(locale)`, so dates read `14. Jan. 2026` in German
- `Footer.astro`, `BlogBody.astro`, `404.astro`: translated strings

## 8. Add the locale switcher: `src/components/LocaleSwitcher.astro`

The Next.js site uses a Shadcn `<Select>`. This starter has no React, so the switcher is a native `<details>` dropdown with one plain link per locale, built with `getRelativeLocaleUrl(locale, currentPath)`. It works without JavaScript and crawlers can follow it. A small inline script stores the visited locale in the `LOCALE` cookie, just as next-intl does with `NEXT_LOCALE`, so `/` sends returning visitors back to their language.

## Adding a language

1. Add the code to `locales` in both `astro.config.mjs` and `src/i18n/ui.ts`, and add a `localeTags` entry.
2. Add its strings to `ui`, including `LocaleSwitcher.locale.<code>` for every locale.
3. Add `src/content/{page,blog,config}/<code>/…`.
4. Add `'/<code>/home': '/<code>/'` to `redirects` and the code to the sitemap `i18n.locales`.

## Verify

```sh
pnpm build:local          # dist/client/{en,de}/…, sitemap, rss per locale
node dist/server/entry.mjs
curl -sI -H 'Accept-Language: de' localhost:4321/   # 307 → /de/
curl -sI -b 'LOCALE=en' -H 'Accept-Language: de' localhost:4321/   # 307 → /en/
pnpm astro check
```
