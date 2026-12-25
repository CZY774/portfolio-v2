import type { Picture } from 'vite-imagetools';

/**
 * Work images resolved at build time.
 *
 * `<enhanced:img src={someString}>` looks optimised but is not: the
 * preprocessor only rewrites literal paths and imported modules, so a runtime
 * string falls through to a plain `<img>` with no srcset, no modern formats and
 * no intrinsic dimensions. Globbing the directory with `query: { enhanced: true }`
 * hands every file to the image pipeline instead, and the component receives a
 * `Picture` object that compiles into a real `<picture>` element.
 *
 * The widths are listed because the default is `1x, 2x`, which ignores `sizes`
 * and turns into widths once the images come from the build cache. An image is
 * never enlarged, so a small one gets fewer versions.
 */
const modules = import.meta.glob<{ default: Picture }>(
	'/src/lib/assets/work/*.{avif,gif,heif,jpeg,jpg,png,tiff,webp}',
	{ eager: true, query: { enhanced: true, w: '640;1280;1920;2880;3900' } }
);

/**
 * Look up a work image by file name, e.g. `workImage('website-1.png')`.
 * Returns undefined for an unknown name so a typo degrades to no image rather
 * than a crash; callers already guard with `{#if work.image}`.
 */
export function workImage(file: string | undefined): Picture | undefined {
	if (!file) return undefined;
	return modules[`/src/lib/assets/work/${file}`]?.default;
}
