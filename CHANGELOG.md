# Changes sorted by date (ascending)

- 2026-12-01 Add CLAUDE.md with AI assistant instructions for the Astro + TinaCMS site (i18n, islands, blocks, images, bejamas/ui)
- 2026-12-01 Add CHANGELOG.md and working rules: minimal changes, CSS before client JS, mise tools, feature branches, no commits without asking
- 2026-12-01 Add ESLint (flat config with typescript-eslint and eslint-plugin-astro incl. a11y rules), `pnpm lint` scripts, VS Code extension recommendations
- 2026-12-01 Add shared .claude/settings.json and move the bejamas migrate-react-sites skill and skills-lock.json into the project
- 2026-12-01 Fix the 3 ESLint errors: unused catch binding in BaseHead, `any` casts in CodeBlock and YouTubeFacade replaced with real types
- 2026-12-01 Serve production at the apex lightinasia.org (www 308-redirects to it) and set SITE_URL in Vercel; document it in README
