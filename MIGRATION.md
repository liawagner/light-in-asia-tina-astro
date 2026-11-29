# Migration ledger: shadcn/ui → bejamas/ui

Replacing the shadcn-style components (ported from the Next.js site `../light-in-asia-site`, shadcn new-york v4) with [bejamas/ui](https://github.com/bejamas/ui), one component at a time, at pixel parity with the Next site. The site's own theme tokens (`src/styles/global.css`) stay as they are.

## How to resume

- Astro (port): `pnpm dev` → http://localhost:4321 (Tina datalayer on :9000)
- Reference: in `../light-in-asia-site`, `pnpm exec next start -p 3000` (existing `.next` build; `pnpm build` to rebuild)
- Measure: `node ../.agents/skills/migrate-react-sites/scripts/run.mjs <probe.js> http://localhost:3000/en http://localhost:4321/en/ --width=<1440|390>`
- Production build while `pnpm dev` holds :9000: `pnpm astro build --outDir ./.dist-check` (output must stay inside the project)
- Add a component: `npm_config_ignore_workspace_root_check=true pnpm exec bejamas add <name>`, then re-check `global.css` (see conventions)

## Work units

| Unit | Source (Next) | Astro | bejamas | Status |
|---|---|---|---|---|
| Language dropdown | `components/layout/nav/locale-switcher-select.tsx` (shadcn Select) | `src/components/LocaleSwitcher.astro` | `select` | verified |
| Button | `components/ui/button.tsx` | `src/components/ui/Button.astro` (hand port) | `button` | todo |
| Card / CardHeader / CardContent | `components/ui/card.tsx` | `src/components/ui/Card*.astro` | `card` | todo |
| Avatar | `components/ui/avatar.tsx` | `src/components/ui/Avatar.astro` | `avatar` | todo |
| Mobile nav | header.tsx | `Header.astro` (hand-rolled toggle) | `hamburger-menu` / `collapsible` | todo |

## Porting conventions

- bejamas components live in `src/components/ui/<name>/` and import `@/lib/utils` (`@/*` → `src/*` in tsconfig). Don't edit them.
- Parity resets for shadcn new-york go in `src/lib/shadcn.ts`, one export per component, applied at the call site.
- Icons: bejamas ships inline SVGs or `@lucide/astro`; site code keeps `astro-icon` + tabler.

## Verification: language dropdown

At 1440 and 390, light and dark, `run.mjs` probes on `/en` and `/en/about` against the Next site:
- Trigger 118×36, padding 12px, gap 8px, chevron 16px at 0.5 opacity: identical.
- Popup 128×74, 5px below the trigger, left-aligned, 1px border, `shadow-md`; items 32px tall, padding 8/32px: identical.
- Keyboard open → Escape restores focus to the trigger; picking Deutsch → `/de/about` with the history entry replaced; works again after a ClientRouter navigation: identical.
- Colors differ by design (the Astro site has its own tokens). The Next site has no dark mode.

## Gaps and approximations

- Without JavaScript the switcher no longer works (the old `<details>` version used plain links). The Next site needs JS too. `<link rel="alternate" hreflang>` in the head still exposes the locale URLs to crawlers; check `BaseHead.astro` if that changes.
- The `up` prop is gone: the popper flips on collision like Radix.

## Follow-ups

- `src/lib/cn.ts` and `src/lib/utils.ts` are duplicates; merge them once the remaining units have moved over.
- `shadcn` (devDependency) and `class-variance-authority` came in with `bejamas init`.

## Skill feedback

- `bejamas init` (0.6.1) on an existing site needs a path alias first; the site had none, so `@/*` was added.
- `bejamas init` replaced the site's `:root`/`.dark` tokens with neutral defaults, removed `@fontsource-variable/inter` and `@iconify-json/tabler` (still in use) from package.json, swapped `--font-sans` for Astro Google Fonts config, and added base `@apply` rules. All of that was reverted; only the `tw-animate-css` and `bejamas/tailwind.css` imports were kept. Worth a warning in the Astro-source workflow.
- `@data-slot/select` sets an inline `min-width` (the trigger width) on the content, so a `min-w-*` class on the content has no effect.
