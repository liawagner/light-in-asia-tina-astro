# AI Assistant Instructions

**Do NOT commit or push. ALWAYS ASK FIRST!**

Guidance for AI coding assistants (Claude Code, GitHub Copilot and others) working in this repository.
Adapted from the sister project's `CLAUDE.md` (`../light-in-asia-site`, Next.js + next-intl) for this Astro site.

## Working rules

### Programming

- **Keep it simple.** No features, abstractions or configurability beyond what was asked.
- **Keep code changes to the minimum** needed to reach the goal. Touch only what you must; match the existing style; don't refactor or "improve" adjacent code. Mention unrelated problems instead of fixing them.
- Follow TypeScript best practices along the lines of the Astro project: `astro/tsconfigs/strict`, typed `interface Props` in every `.astro` component, `import type` for type-only imports, no `any`. Derive types from the generated Tina types (see `src/lib/data.ts`) instead of hand-writing shapes.
- Use the Astro UI library [bejamas/ui](https://ui.bejamas.com/docs) where a UI component is needed (see [bejamas/ui](#bejamasui) below).
- **Minimize client-side JavaScript.** The site ships no framework runtime (no React, no `client:*` islands). Prefer HTML and CSS (CSS animations and transitions, `<details>`, `:hover`/`:focus-visible`, `@starting-style`) over scripts. When a script is unavoidable, keep it small and make it work with `<ClientRouter />` (re-run on `astro:page-load`).
- State assumptions; if a request is ambiguous, ask instead of guessing.

### Project management

- The toolchain is pinned in [mise.toml](mise.toml): `node` 24, `pnpm` 10.34.9, `vercel`, `gh`. Use these tools (`pnpm`, never `npm`/`yarn`; `gh` for GitHub; `vercel` for the Vercel project).
- If you need an additional tool, install it via mise (`mise use <tool>`, which adds it to `mise.toml`). If it isn't available in mise, ask.
- When changing a pinned version: Node also in `.nvmrc` and `engines` in `package.json` (and Vercel Project Settings); pnpm also in `packageManager` in `package.json`.
- Recommended VS Code extensions (Astro, ESLint, MDX, Claude Code) are listed in [.vscode/extensions.json](.vscode/extensions.json). Add new ones there when the project starts depending on them.

### Documentation

- After completing a task, **always add a changelog entry** (at most 2 lines) to [CHANGELOG.md](CHANGELOG.md), in date order (ascending), patterned like this:
  ```
  - 2025-08-07 Fix hero2 component invisibility by registering in block router and correcting type imports
  ```
- After completing a task, **always write a detailed git commit message** in a fenced code block in your reply, so it can be copy-pasted. Use the repo's Conventional Commits style (`feat:`, `fix:`, `docs:`, `chore:`, `build:`, optional scope like `feat(i18n):`): a short subject line, a blank line, then bullets saying what changed and why.
- Update [README.md](README.md) or [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md) when a change alters what they describe.

### Git

- **Do NOT commit** unless instructed. **Do NOT push** to GitHub unless instructed. Ask first!
- **Always work on a feature branch** (e.g. `feat/<name>`, `fix/<name>`, `docs/<name>`). Never work directly on `main`. If you are on `main`, create a branch before editing.
- Never commit secrets: `.env`, `.env.local`, `.vercel/` and `plans/` are git-ignored; keep it that way.

## This repository

The Light in Asia site: an **Astro 6** site (static output, Tailwind CSS v4) edited with **TinaCMS** through `@tinacms/astro` (vanilla-JS visual editing, no React in the page tree), internationalized with **Astro's built-in i18n routing** (English and German). It deploys to Vercel. It is a port of the Next.js sister project `../light-in-asia-site`; see [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md) for how i18n was added and how it maps to next-intl.

### Where things live

```
astro.config.mjs                    # i18n, adapter (Vercel on VERCEL=1, else Node), image, Tina integration
src/
├── pages/
│   ├── index.astro                 # On-demand: `/` → /<locale>/ (LOCALE cookie → Accept-Language → en)
│   ├── 404.astro                   # On-demand, locale from the URL
│   ├── [locale]/index.astro        # Home: src/content/page/<locale>/home.mdx
│   ├── [locale]/[...slug].astro    # Pages: src/content/page/<locale>/<slug>.mdx
│   ├── [locale]/blog/              # Blog index + posts, filtered by locale
│   ├── [locale]/rss.xml.ts         # One RSS feed per locale
│   └── tina-island/[name].ts       # Visual-editing endpoint (prerender = false)
├── layouts/                        # Base.astro (html lang, header/footer islands), BlogPost.astro
├── components/
│   ├── blocks/                     # <Name>.astro (UI) + <name>.template.ts (Tina schema); Blocks.astro maps __typename
│   ├── islands/                    # PageBody / BlogBody: what a TinaIsland re-renders
│   ├── mdx/                        # TinaMarkdown overrides: a, img, code_block, YouTubeEmbed (components.ts)
│   ├── ui/                         # Button, Card, CmsImage, Icon, Section, ... (bejamas/ui goes in ui/<name>/)
│   ├── space/                      # Decorative starfield / orbit / aurora components
│   └── Header, Footer, BaseHead, LocaleSwitcher, ThemeToggle, FormattedDate
├── i18n/                           # ui.ts (locales + UI strings), utils.ts (getLocale, useTranslations, localizeHref), island-locale.ts
├── lib/
│   ├── data.ts                     # Tina loaders (getPage/getBlog/getConfig, listPages/listBlogs) + derived types
│   ├── islands.ts                  # Island registry: every editable region
│   ├── images.ts                   # resolvePublicImage(): /public path → optimizable import
│   └── cn.ts                       # clsx + tailwind-merge
├── content/                        # Content files, edited in Tina
│   ├── page/<locale>/*.mdx
│   ├── blog/<locale>/*.mdx
│   └── config/<locale>/config.json # Nav, SEO, footer per locale
└── styles/global.css               # Tailwind v4, theme tokens, .dark variant
tina/
├── config.ts                       # TinaCMS config (branch, media root = public/)
├── collections/                    # page, blog, global-config (import block templates from src/components/blocks)
├── tina-lock.json                  # Commit it
└── __generated__/                  # Generated by tinacms, git-ignored: never edit
public/
├── uploads/                        # Tina media uploads
├── blocks/*.png                    # Block previews shown in the Tina block picker
└── admin/                          # Built Tina admin
```

### Commands

```bash
pnpm dev            # tinacms dev + astro dev → http://localhost:4321, editor at /admin/ (Tina datalayer on :9000)
pnpm build:local    # Tina build from local content, no TinaCloud keys needed, then astro build
pnpm build          # Needs PUBLIC_TINA_CLIENT_ID and TINA_TOKEN (fails fast with ERR_MISSING_CLOUD_CREDS)
pnpm astro check    # Type-check .astro and .ts files
pnpm lint           # ESLint (eslint.config.mjs): JS/TS, Astro and accessibility rules
pnpm lint:fix       # ESLint with auto-fix
pnpm preview        # Or: node ./dist/server/entry.mjs
```

While `pnpm dev` holds port 9000, test a production build with `pnpm astro build --outDir ./.dist-check` (output must stay inside the project). Restart the dev server after changing `astro.config.mjs`.

### Checks before committing

```bash
pnpm lint
pnpm astro check
pnpm build:local
```

Also test the change in both locales (`/en/…`, `/de/…`) and in visual editing (`pnpm dev`, then `/admin`).

### Linting

[eslint.config.mjs](eslint.config.mjs) is a flat config built from `@eslint/js` recommended, `typescript-eslint` recommended, and `eslint-plugin-astro` (Astro's recommended plugin) with its `recommended` and `jsx-a11y-recommended` (accessibility) configs. Node globals apply to `*.mjs` and `tina/**/*.ts`. Build output, `tina/__generated__/`, `public/admin/` and `.agents/` are ignored.

- Fix lint errors in code you touch; don't silence rules with `eslint-disable` without saying why in the comment.
- `eslint-plugin-jsx-a11y` 6.10 declares peer support only up to ESLint 9, but works with ESLint 10 here (pnpm prints a peer warning on install). Recheck when either is upgraded.

## Rules specific to this repo

- **Links**: Astro has no locale-aware `<Link>`. Run internal hrefs through `localizeHref(href, locale)` from `src/i18n/utils.ts` (already done in `ui/Button.astro`, the header nav, `Callout` and rich text via `mdx/RichTextLink.astro`), or use `getRelativeLocaleUrl` from `astro:i18n`. Keep hrefs in content locale-neutral (`/about`, not `/de/about`).
- **Current locale**: use `getLocale(Astro)`, not `Astro.currentLocale` directly. Inside island renders `Astro.currentLocale` is wrong (derived from `/tina-island/…`); `getLocale` reads the island's AsyncLocalStorage first. Same for paths: `getPagePath(Astro)`.
- **Locales**: `locales`/`defaultLocale` live in both `astro.config.mjs` and `src/i18n/ui.ts` (the config can't import TS). Keep them in sync. Adding a language: see "Adding a language" in INTERNATIONALIZATION.md.
- **UI strings** go in `src/i18n/ui.ts` under both `en` and `de` (flat `Namespace.key` strings). Read them with `useTranslations(locale)`. Editable content belongs in Tina, not in `ui.ts`.
- **Content paths**: content lives in locale folders. Load it only through `src/lib/data.ts` (`getPage(slug, locale)` etc.), which tries `${locale}/${slug}.mdx` then a root fallback. Breadcrumbs start with the locale; drop it for URLs (`breadcrumbs.slice(1)`, already done as `slug` by `listPages`/`listBlogs`). Use the same filename in every locale so the switcher can map between them. New documents created in `/admin` must go inside an `en/` or `de/` folder.
- **Schema/UI split**: block schemas are `src/components/blocks/<name>.template.ts`, imported by `tina/collections/*.ts`. They may only `import type` from `tinacms`. Never import a value from `tinacms` (or `tina/collections`, `tina/config`) into site code: that pulls the CMS editor into the build. Site code imports from `@tinacms/astro/*` and `tina/__generated__/{client,types}`.
- **Tina client**: `import client from '../../tina/__generated__/client'` (default export), only in `src/lib/data.ts`.
- **Static output**: every page is prerendered via `getStaticPaths` (which only emits configured locales, so no `hasLocale` check is needed). Only `/`, the 404 page and `/tina-island/[name]` run on demand (`export const prerender = false`).
- **Images**: render every CMS image with `ui/CmsImage.astro` (pass `src`, `widths` and `sizes`), never a plain `<img>`. Rich-text images get it via the `img` override in `mdx/components.ts`. See [Image optimization](#image-optimization).
- **Icons**: site code uses `astro-icon` with the Tabler set (`ui/Icon.astro`). bejamas components may use `@lucide/astro` internally.
- **Package manager**: pnpm. Don't add a second lockfile.
- **React**: `react`/`react-dom` are pinned dev dependencies for the Tina admin build only (tinacms#6985). Keep both at the same version, and never use React in site code.

## TinaCMS with Astro (`@tinacms/astro`)

### Key concepts

Astro's visual editing does **not** use `useTina()`. It uses a vanilla-JS postMessage bridge (`/admin/bridge.js`) and re-renders editable regions on the server:

- **`requestWithMetadata()`** (`@tinacms/astro/data`): wrap every Tina query with it, so the editor gets `{ data, query, variables, id }`. Pass `{ priority: 'primary' }` for the page's main document. It swallows query errors, so any fallback logic has to run *before* it (see `firstFound` in `data.ts`).
- **`<TinaIsland>`** (`@tinacms/astro/TinaIsland.astro`): wraps each editable region on a static page. Its `name` and `wrapper` must match the entry in `src/lib/islands.ts`; mark the main region `primary`; always pass `locale` in `params`.
- **Island registry** (`src/lib/islands.ts`): maps each island name (`page`, `blog`, `global`, `global-footer`) to a fetcher, component, wrapper and `propsFromData`. The bridge POSTs to `/tina-island/<name>` on every keystroke, and `[name].ts` re-renders the component through Astro's container API.
- **`tinaField()`** (`@tinacms/astro/tina-field`): stamps `data-tina-field` for click-to-edit.
- **`ui.router`** on a collection is required for live preview; this repo maps `en/about.mdx` → `/en/about`, `home` → `/<locale>/`.

### Core pattern: page + island

```astro
---
// src/pages/[locale]/[...slug].astro (simplified)
import Base from '../../layouts/Base.astro';
import TinaIsland from '@tinacms/astro/TinaIsland.astro';
import PageBody from '../../components/islands/PageBody.astro';
import { getPage, listPages } from '../../lib/data';
import { islands } from '../../lib/islands';
import { getLocale, locales } from '../../i18n/utils';

export async function getStaticPaths() {
	const paths = await Promise.all(
		locales.map(async (locale) =>
			(await listPages(locale)).filter((p) => p.slug !== 'home').map((p) => ({ params: { locale, slug: p.slug } })),
		),
	);
	return paths.flat();
}

const locale = getLocale(Astro);
const slug = (Astro.params.slug ?? '').toString();
const data = (await getPage(slug, locale)).data?.page;
if (!data) return new Response('Not Found', { status: 404 });
---
<Base title={data.seoTitle}>
	<TinaIsland name="page" wrapper={islands.page.wrapper} params={{ slug, locale }} primary>
		<PageBody data={data} />
	</TinaIsland>
</Base>
```

Adding a new editable region means one registry entry in `src/lib/islands.ts` plus a `<TinaIsland>` with matching `name`/`wrapper` and a `locale` param. The `[name].ts` route picks it up automatically.

### Component pattern: a block

```astro
---
import { tinaField } from '@tinacms/astro/tina-field';
import CmsImage from '../ui/CmsImage.astro';
import type { HeroBlock } from '../../lib/data';

interface Props { data: HeroBlock }
const { data } = Astro.props;
---
<section>
	<h1 data-tina-field={tinaField(data, 'headline')}>{data.headline}</h1>
	{data.image?.src && (
		<div data-tina-field={tinaField(data, 'image')}>
			<CmsImage src={data.image.src} alt={data.image.alt} widths={[640, 1280, 1920]} sizes="100vw" />
		</div>
	)}
</section>
```

### Adding a block

1. Schema: `src/components/blocks/<name>.template.ts` exporting a `Template` (`import type { Template } from 'tinacms'`). Use `sectionBlockSchemaField` from `./section-background` for the background picker; set `ui.previewSrc: '/blocks/<name>.png'` and a `ui.defaultItem`.
2. Register it in the `blocks` field's `templates` in `tina/collections/page.ts`.
3. Type: add `export type <Name>Block = Extract<PageBlock, { __typename: 'PageBlocks<Name>' }>` to `src/lib/data.ts`.
4. UI: `src/components/blocks/<Name>.astro`, typed with that type, with `tinaField()` on editable elements.
5. Add a `case 'PageBlocks<Name>'` to `src/components/blocks/Blocks.astro`.
6. Add a preview image to `public/blocks/`.
7. Run `pnpm dev` (or `pnpm build:local`) to regenerate `tina/__generated__` and `tina/tina-lock.json`, and commit the lock file.

Tailwind classes stored as content (e.g. section backgrounds) must appear literally somewhere in `src/` (as in `section-background.ts`), or Tailwind won't generate them.

### Rich text

- `type: 'string'` fields: render the text directly.
- `type: 'rich-text'` fields: `import TinaMarkdown from '@tinacms/astro/TinaMarkdown.astro'` (the full path; the bare package import doesn't resolve in Astro) and pass `components={mdxComponents}` from `src/components/mdx/components.ts`.
- Adding a rich-text template: add an `.astro` renderer to `mdx/components.ts`, and a matching template (like `mdx/YouTubeEmbed.template.ts`) to the rich-text field's `templates` in the schema.

### data-tina-field

```astro
<h1 data-tina-field={tinaField(post, 'title')}>{post.title}</h1>       <!-- field -->
<p data-tina-field={tinaField(post.author, 'name')}>{post.author.name}</p> <!-- nested field -->
<div data-tina-field={tinaField(block)}>...</div>                        <!-- whole block / list item -->
```

- ✅ `tinaField(object, 'fieldName')` on every user-editable element; the field name must match the schema exactly
- ❌ Not on metadata, non-visible or computed content
- ❌ No string literals like `data-tina-field="post.title"`

### Gotchas found so far

- `requestWithMetadata()` swallows errors: decide "not found" / fallbacks before calling it.
- Inside island renders, `Astro.currentLocale` and `Astro.url` belong to `/tina-island/…`: always use `getLocale` / `getPagePath`.
- An image uploaded during visual editing isn't in the build's image glob yet, so `CmsImage` falls back to a plain `<img>` until the next build. That's expected.
- `src/content.config.ts` only declares the `config` collection to silence Astro's content-layer warning; content is read through Tina, not `astro:content`.
- `/en/home` and `/de/home` redirect to the locale root (`redirects` in `astro.config.mjs`).
- The sitemap filters out `/` (it only redirects).
- `build.inlineStylesheets: 'always'` inlines the CSS into `<head>`; keep the CSS small.
- Scripts in `Header`, `ThemeToggle` and `LocaleSwitcher` are `is:inline` and re-run on `astro:page-load`; `BaseHead` re-applies `.dark` after ClientRouter swaps. Follow that pattern.
- Common Tina errors: https://tina.io/docs/forestry/common-errors (`[NoAdapterInstalled]` means `tina()` is missing from `astro.config.mjs`).

## bejamas/ui

[bejamas/ui](https://github.com/bejamas/ui) is an Astro-native, shadcn-compatible component library (copy the code, own it). A first migration (the language dropdown → `select`) lives on branch `feat/bejamas-ui`; its `MIGRATION.md` is the ledger.

- Add a component: `npm_config_ignore_workspace_root_check=true pnpm exec bejamas add <name>`. Components land in `src/components/ui/<name>/` and import `@/lib/utils`, which needs the `@/*` → `./src/*` path alias in `tsconfig.json`. Don't edit them; put parity overrides at the call site.
- ⚠️ `bejamas init` on this site replaced the `:root`/`.dark` theme tokens in `global.css`, removed `@fontsource-variable/inter` and `@iconify-json/tabler` from `package.json`, and swapped the font config. Review its diff and revert all of that; only keep the `tw-animate-css` and `bejamas/tailwind.css` imports.
- `src/lib/cn.ts` and bejamas' `src/lib/utils.ts` are duplicates; merge them once the migration is done.
- The `migrate-react-sites` skill (from bejamas/ui, in `.agents/skills/`) covers restyling an Astro site with bejamas/ui in place ("Astro source" workflow), bejamas known issues, and scripts to measure pixel parity.

## Claude Code files

| File | Shared? | Purpose |
|---|---|---|
| `CLAUDE.md` | committed | Project instructions and insights for every assistant session. Put lasting project knowledge here. |
| `.claude/settings.json` | committed | Shared permissions: lint/check/build and read-only git are allowed, `git commit`/`git push` always ask. |
| `.claude/settings.local.json` | git-ignored | Personal permission overrides. |
| `CLAUDE.local.md` | git-ignored | Personal notes and preferences. |
| `.agents/skills/<name>/` | committed | Agent skills (cross-tool location), installed with the `skills` CLI and pinned in `skills-lock.json`. |
| `.claude/skills/<name>` | committed | Symlinks to `.agents/skills/<name>`, so Claude Code finds the skills. |

Claude Code's automatic memory is per user (in `~/.claude/projects/…`) and keyed by the folder a session starts in: start sessions in this folder.

## Image optimization

Editors upload originals in Tina (stored in `public/uploads/`); the build converts every image to WebP in several widths with `srcset`/`sizes`, never upscales, and keeps the original at its `/uploads/...` URL.

- Astro only optimizes images it can `import`, never plain `/public` URL strings. [src/lib/images.ts](src/lib/images.ts) globs `public/`, so `resolvePublicImage('/uploads/…')` returns an importable image (raw spaces and `%20` both work).
- [src/components/ui/CmsImage.astro](src/components/ui/CmsImage.astro) wraps Astro's `<Image>`. Use it for any new image field instead of `<img>`.
- Anything that can't be resolved (remote URLs, SVGs, an upload newer than the build) falls back to a plain `<img>`, so nothing breaks.
- Prerendered pages get their variants at build time (`dist/client/_astro/`); on-demand routes (404, visual-editing island) use Astro's `/_image` endpoint.
- Test performance with https://pagespeed.web.dev/ and https://gtmetrix.com/.

## Deployment

- Vercel builds with `@astrojs/vercel` (auto-detected via `VERCEL=1`); local builds use `@astrojs/node` standalone. Force one with `DEPLOY_ADAPTER=vercel|node`.
- `SITE_URL` feeds the sitemap, RSS and OpenGraph; without it Vercel's production URL is used.
- `pnpm build` needs `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (see `.env.example`). Tina's `branch` comes from `GITHUB_BRANCH` / `VERCEL_GIT_COMMIT_REF`, else `main`.

## Code style

- **Files**: Astro components PascalCase (`Hero2.astro`, `CmsImage.astro`); TypeScript modules and schemas kebab-case or lower case (`image-content.template.ts`, `island-locale.ts`)
- **Types**: PascalCase (`CmsPage`, `Hero2Block`); **fields and functions**: camelCase
- Tabs for indentation, single quotes in `src/` (match the file you edit)
- Never edit `tina/__generated__/`; regenerate it

## Patterns to avoid

```astro
<!-- ❌ React components or client:* framework islands in site code -->
<Carousel client:load />

<!-- ❌ Plain <img> for CMS images (no optimization) -->
<img src={data.image.src} />

<!-- ❌ Unlocalized internal link -->
<a href="/about">…</a>   <!-- use localizeHref('/about', locale) -->
```

```ts
// ❌ Value import from tinacms in site code (pulls the CMS editor into the bundle)
import { defineConfig } from 'tinacms';

// ❌ Bare TinaMarkdown import
import { TinaMarkdown } from '@tinacms/astro';

// ❌ Hardcoded or locale-less content path, or a query without requestWithMetadata
client.queries.page({ relativePath: 'about.mdx' });

// ❌ Astro.currentLocale in components (wrong during island renders)
const locale = Astro.currentLocale;
```

## Checklist

- [ ] Working on a feature branch, not `main`
- [ ] Minimal change; no new client JS unless needed (CSS first)
- [ ] Loaders go through `src/lib/data.ts` with `requestWithMetadata`
- [ ] Editable regions are inside a `<TinaIsland>` with a `locale` param; editable elements use `tinaField()` with schema-accurate names
- [ ] Internal links go through `localizeHref` / `getRelativeLocaleUrl`
- [ ] New UI strings exist in `en` and `de` in `src/i18n/ui.ts`
- [ ] New content exists for every locale that should show it
- [ ] CMS images use `CmsImage`
- [ ] `pnpm lint`, `pnpm astro check` and `pnpm build:local` pass
- [ ] Tested in both locales and in visual editing (`pnpm dev`, then `/admin`)
- [ ] CHANGELOG.md entry added; commit message provided; nothing committed or pushed without asking

## References

**Astro**
- Docs: https://docs.astro.build
- i18n routing: https://docs.astro.build/en/guides/internationalization/
- Images: https://docs.astro.build/en/guides/images/
- TinaCMS & Astro: https://docs.astro.build/en/guides/cms/tina-cms/
- Building Astro sites with AI tools: https://docs.astro.build/en/guides/build-with-ai/
- For AI tools: https://docs.astro.build/llms.txt, Astro Docs MCP server: `claude mcp add --transport http astro-docs https://mcp.docs.astro.build/mcp`

**TinaCMS**
- Docs: https://tina.io/docs
- Astro setup: https://tina.io/docs/frameworks/astro/
- Astro visual editing: https://tina.io/docs/contextual-editing/astro/
- Click-to-edit (`tinaField`): https://tina.io/docs/contextual-editing/tinafield/
- Router (`ui.router`): https://tina.io/docs/contextual-editing/router/
- Content modeling: https://tina.io/docs/schema/
- Data fetching: https://tina.io/docs/features/data-fetching/
- Vibe coding with TinaCMS: https://tina.io/docs/vibe-coding
- For AI tools: https://tina.io/llms.txt
- `@tinacms/astro` README: https://github.com/tinacms/tinacms/blob/main/packages/@tinacms/astro/README.md
- Upstream starter: https://github.com/tinacms/tina-astro-starter

**Linting**
- ESLint: https://eslint.org/docs/latest/
- eslint-plugin-astro: https://ota-meshi.github.io/eslint-plugin-astro/
- Astro editor setup (linting): https://docs.astro.build/en/editor-setup/
- typescript-eslint: https://typescript-eslint.io

**Other**
- bejamas/ui: https://ui.bejamas.com/docs
- Tailwind CSS v4: https://tailwindcss.com/docs
- mise: https://mise.jdx.dev
