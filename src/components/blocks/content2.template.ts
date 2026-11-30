import type { Template } from 'tinacms';
import { sectionBlockSchemaField } from './section-background';

export const content2BlockSchema: Template = {
	name: 'content2',
	label: 'Content 2 (Two Columns)',
	ui: {
		previewSrc: '/blocks/content2.png',
		defaultItem: {
			body: 'Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Donec odio. Quisque volutpat mattis eros.',
			secondaryBody: 'This is the secondary content area. It displays side-by-side with the main content on desktop and stacks below it on mobile.',
		},
	},
	fields: [
		sectionBlockSchemaField,
		{ type: 'rich-text', label: 'Primary Content', name: 'body' },
		{ type: 'rich-text', label: 'Secondary Content', name: 'secondaryBody' },
	],
};
