![Vercel Deploy](https://deploy-badge.vercel.app/vercel/light-in-asia-tina-astra?name=Vercel)

# Light in Asia - a TinaCMS Astro Site with Internationalization

![Light in Asia site](Light-in-Asia-Site.png)

## TinaCMS Astro Starter Internationalized 🦙

- Sister project (Next.js + next-intl): https://github.com/liawagner/light-in-asia-site
- See internationalization of the Next.js starter: https://github.com/liawagner/tina-cloud-starter-intl

This site extends the official [TinaCMS Astro starter](https://github.com/tinacms/tina-astro-starter) with internationalization based on Astro's built-in i18n routing. It has a language switcher, and live visual editing works in every language.

Using this project:

- Existing projects: Follow [this guide](INTERNATIONALIZATION.md) to add internationalization to an unmodified TinaCMS Astro starter
- Reference: Use the [documented changes](INTERNATIONALIZATION.md) to extend internationalization to additional site components

Key Features:

- Multi-language content management (English and German) with live visual editing
- Dynamic language switching with URL-based routing (`/en/…`, `/de/…`) and browser-language redirect
- Localized pages, blog posts, global config and UI strings
- Light in Asia page blocks: Hero 2 (banner), Content 2 (two columns) and Image + Content
- SEO-optimized with `hreflang` alternates, a localized sitemap and one RSS feed per locale
- Prerendered static pages, deployable to Vercel (adapter auto-detected)

Whether you're starting fresh or adapting an existing TinaCMS Astro site, the [documentation](INTERNATIONALIZATION.md) gives both implementation guidance and architectural insights for building multilingual content experiences.

**[Step-by-step instructions for internationalization of TinaCMS with Astro i18n routing](INTERNATIONALIZATION.md)**

---

## Development setup

The toolchain (Node 24 LTS and pnpm 10.34) is pinned in [mise.toml](mise.toml), so every developer, and CI, runs the same versions. [mise](https://mise.jdx.dev) installs and switches them automatically per project.

### 1. Clone the repository

```sh
git clone git@github.com:liawagner/light-in-asia-tina-astra.git
cd light-in-asia-tina-astra
```

### 2. Install mise

```sh
curl https://mise.run | sh
```

### 3. Activate mise in your shell

Activation puts the pinned `node` and `pnpm` on your `PATH` whenever you are inside the project. Add the line for your shell, then open a new terminal.

```sh
# zsh (macOS)
echo 'eval "$(~/.local/bin/mise activate zsh)"' >> ~/.zshrc

# bash (Linux)
echo 'eval "$(~/.local/bin/mise activate bash)"' >> ~/.bashrc
```

### 4. Install the tools and dependencies

```sh
mise install     # installs the Node and pnpm versions from mise.toml
pnpm install     # installs the project's dependencies
```

Check that it worked:

```sh
node -v    # v24.x
pnpm -v    # 10.34.9
```

### 5. Run the site

```sh
pnpm dev
```

The site runs at http://localhost:4321 (it redirects to `/en/` or `/de/`), and the TinaCMS editor at http://localhost:4321/admin/. To build without TinaCloud, run `pnpm build:local`. Copy `.env.example` to `.env` and fill in the Tina values (`PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN`) if you want to connect to TinaCloud instead of editing local content, and set `SITE_URL` to the production URL.

To change a pinned version, edit `mise.toml`. For Node, also update `.nvmrc` and `engines` in `package.json`. For pnpm, also update `packageManager` in `package.json`.

Also set the Node.js version in Vercel Project Settings > Build and Deployment to 24.x (Vercel also reads `engines` from `package.json`).

---

## Original Tina Astro Starter README

This is an [TinaCMS](https://tina.io/) starter project.

Edit your site visually in the browser, ship it as fast static HTML.

## Getting started

Create the project:

```sh
pnpm dlx create-tina-app@latest --template tina-astro-starter
```

Install dependencies:

> [!NOTE]
> **[Which package manager is best for Node.js?](https://www.ssw.com.au/rules/best-package-manager-for-node)** The right one makes a real difference to your workflow. We recommend pnpm for its speed and efficient dependency handling — this SSW rule explains why.

```sh
pnpm install
```

Start the dev server, then edit visually at `localhost:4321/admin/`:

```sh
pnpm dev
```

![homepage](./public/home-page.png)

**Figure: Homepage UI**

## Features 

- Visual editing via [`@tinacms/astro`](https://www.npmjs.com/package/@tinacms/astro) — a vanilla-JS bridge, with no React in the page tree
- Tailwind CSS v4 block builder: Hero, CTA, Features, Stats, Testimonial, Callout, Content, Split, and Video
- Light/dark theme toggle with a Tina-ember space theme
- Markdown and MDX with `<TinaMarkdown>` rich-text rendering
- Collections for Pages, Blog, and global Config
- Astro view transitions, SEO meta, OpenGraph, sitemap, and RSS
- Icons via [`astro-icon`](https://github.com/natemoo-re/astro-icon) and the Tabler set
- English/German i18n with Astro's built-in routing (`/en/…`, `/de/…`), locale switcher and browser-language redirect. See [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md)

## Deploying

The starter is host-neutral — it isn't tied to any one platform. Every content page is prerendered to static HTML; the only on-demand route is the `/tina-island` endpoint that powers live visual editing.

`astro.config.mjs` picks the right adapter automatically from the platform's build environment — [Vercel](https://docs.astro.build/en/guides/integrations-guide/vercel/), [Cloudflare](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) (Pages or Workers) and [Netlify](https://docs.astro.build/en/guides/integrations-guide/netlify/) are detected and configured with no changes, and anywhere else falls back to a portable [Node](https://docs.astro.build/en/guides/integrations-guide/node/) server you can run with `node ./dist/server/entry.mjs`. The bundled `wrangler.jsonc` targets Cloudflare Workers and enables `nodejs_compat`, which the editing route's `node:async_hooks` needs.

Set `SITE_URL` to your production URL — it feeds the sitemap, RSS, and OpenGraph tags; see `.env.example`. Most platforms inject their own deploy URL as a fallback, but Cloudflare Workers exposes none, so set `SITE_URL` there to avoid `localhost` canonicals.

### Before your first deploy: TinaCloud credentials

The default `pnpm build` compiles the CMS against TinaCloud, so it needs your project credentials. Without them it fails fast with `ERR_MISSING_CLOUD_CREDS`. Create a project at [app.tina.io](https://app.tina.io), then set `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (see `.env.example`) in your host's environment variables.

To build without TinaCloud — a purely local/offline build with no auth — run `pnpm build:local` instead, which skips the cloud checks.

## A note on React

`react` and `react-dom` are both pinned to the same version (`^19.2.7`) in `devDependencies` for the TinaCMS admin UI build only — the site itself ships zero React. The pin keeps the two packages locked in lockstep; without it, pnpm's peer auto-install can pair mismatched `react` / `react-dom` versions and the admin crashes on init (`Cannot read properties of undefined (reading 'ReactCurrentDispatcher')`). This is tracked in [tinacms#6985](https://github.com/tinacms/tinacms/issues/6985); remove the pin once Tina declares `react` / `react-dom` as direct dependencies.

## Want to learn more?

Read the [TinaCMS documentation](https://tina.io/docs) and the [Astro documentation](https://docs.astro.build), or come and say hello in the [TinaCMS Discord server](https://discord.gg/cG2UNREu).
