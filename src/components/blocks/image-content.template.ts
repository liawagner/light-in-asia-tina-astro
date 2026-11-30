import type { Template } from 'tinacms';
import { sectionBlockSchemaField } from './section-background';

export const imageContentBlockSchema: Template = {
	name: 'imageContent',
	label: 'Image + Content',
	ui: {
		previewSrc: '/blocks/image-content.png',
		defaultItem: {
			body: '## Your Content Here\n\nThis is where your markdown content will appear. You can include **bold text**, *italic text*, and lists.\n\n- List items\n- Work great too',
			image: { src: '', alt: 'Image description' },
			imagePosition: 'Left',
		},
	},
	fields: [
		sectionBlockSchemaField,
		{
			type: 'string', label: 'Image Position', name: 'imagePosition',
			options: [{ label: 'Left', value: 'Left' }, { label: 'Right', value: 'Right' }],
		},
		{
			type: 'object', label: 'Image', name: 'image',
			fields: [
				{ type: 'image', label: 'Image Source', name: 'src' },
				{ type: 'string', label: 'Alt Text', name: 'alt' },
			],
		},
		{ type: 'rich-text', label: 'Content', name: 'body' },
	],
};
