import CodeBlock from './CodeBlock.astro';
import RichTextImage from './RichTextImage.astro';
import RichTextLink from './RichTextLink.astro';
import YouTubeEmbed from './YouTubeEmbed.astro';

export const mdxComponents = { YouTubeEmbed, code_block: CodeBlock, a: RichTextLink, img: RichTextImage };
