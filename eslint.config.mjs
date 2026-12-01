// ESLint flat config: https://eslint.org/docs/latest/use/configure/
// Astro rules: https://ota-meshi.github.io/eslint-plugin-astro/
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
	// Build output, Tina's generated client and admin bundle, and agent skills
	globalIgnores(['dist/', '.astro/', '.vercel/', '.dist-check/', 'public/admin/', 'tina/__generated__/', '.agents/']),
	js.configs.recommended,
	tseslint.configs.recommended,
	astro.configs.recommended,
	// Accessibility rules for .astro markup (needs eslint-plugin-jsx-a11y)
	astro.configs['jsx-a11y-recommended'],
	// Node-side files: Astro and Tina config
	{ files: ['*.mjs', 'tina/**/*.ts'], languageOptions: { globals: globals.node } },
]);
