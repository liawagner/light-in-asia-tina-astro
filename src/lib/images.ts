import type { ImageMetadata } from 'astro';

/**
 * Tina's media manager stores images in `public/` (media root = the whole
 * folder, uploads normally land in `public/uploads/`), and Astro never
 * optimizes images it only knows by a `/public` URL string. Globbing the
 * folder turns each file into an ESM image import, so `<Image>` can resize
 * and transcode it at build time while the CMS keeps using plain `/...` paths.
 * Only the files a page actually renders are processed.
 */
const publicImages = import.meta.glob<{ default: ImageMetadata }>(
	'/public/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
	{ eager: true },
);

/**
 * Resolve a CMS image path such as `/uploads/photos/Family1440.jpg` (spaces may
 * be raw or `%20`-encoded) to its optimizable import. Returns `undefined` for
 * anything that isn't a local raster image in `public/`, such as a remote URL,
 * an SVG, or a file added after the build (a fresh upload in visual editing).
 * Callers then fall back to a plain `<img>`; see `components/ui/CmsImage.astro`.
 */
export function resolvePublicImage(src: string | null | undefined): ImageMetadata | undefined {
	if (!src?.startsWith('/') || src.startsWith('//')) return undefined;
	let path = src.split(/[?#]/)[0];
	try {
		path = decodeURI(path);
	} catch {
		// Malformed escape sequence: use the path as written.
	}
	return publicImages[`/public${path}`]?.default;
}
