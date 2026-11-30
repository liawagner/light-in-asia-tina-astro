import type { Template } from 'tinacms';
import { sectionBlockSchemaField } from './section-background';

export const hero2BlockSchema: Template = {
	name: 'hero2',
	label: 'Hero 2 (Banner)',
	ui: {
		previewSrc: '/blocks/hero2.png',
		defaultItem: {
			background: 'bg-default',
			actions: [{ label: 'Get Started', type: 'button', link: '/' }],
		},
	},
	fields: [
		sectionBlockSchemaField,
		{
			type: 'object', label: 'Actions', name: 'actions', list: true,
			ui: {
				defaultItem: { label: 'Action Label', type: 'button', link: '/' },
				itemProps: (item: { label?: string }) => ({ label: item.label ?? '' }),
			},
			fields: [
				{ type: 'string', label: 'Label', name: 'label' },
				{ type: 'string', label: 'Type', name: 'type', options: [{ label: 'Button', value: 'button' }, { label: 'Link', value: 'link' }] },
				{ type: 'string', label: 'Icon (Tabler name)', name: 'icon' },
				{ type: 'string', label: 'Link', name: 'link' },
			],
		},
		{
			type: 'object', label: 'Image', name: 'image',
			fields: [
				{ name: 'src', label: 'Image Source', type: 'image' },
				{ name: 'alt', label: 'Alt Text', type: 'string' },
				{
					name: 'videoUrl', label: 'Video URL', type: 'string',
					description: 'Optional YouTube URL. When set, the image becomes a click-to-play video (the image, if any, is used as its poster).',
				},
			],
		},
	],
};
