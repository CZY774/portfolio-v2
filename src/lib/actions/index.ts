import type { Action } from 'svelte/action';

export const clickOutside: Action<HTMLElement, () => void> = (node, callback) => {
	const handleClick = (e: MouseEvent) => {
		if (!node.contains(e.target as Node)) callback?.();
	};
	document.addEventListener('click', handleClick, true);
	return { destroy: () => document.removeEventListener('click', handleClick, true) };
};

export const lazyLoad: Action<HTMLImageElement> = (node) => {
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					const img = entry.target as HTMLImageElement;
					img.src = img.dataset.src || '';
					observer.unobserve(img);
				}
			});
		},
		{ rootMargin: '50px' }
	);
	observer.observe(node);
	return { destroy: () => observer.disconnect() };
};

export const viewport: Action<HTMLElement, () => void> = (node, callback) => {
	const observer = new IntersectionObserver(
		(entries) => {
			if (entries[0].isIntersecting) callback?.();
		},
		{ threshold: 0.1 }
	);
	observer.observe(node);
	return { destroy: () => observer.disconnect() };
};

/**
 * Reveal an element once, when it scrolls into view. This only sets
 * `data-reveal`; what that looks like is up to the CSS of the element.
 *
 * An element that is already on screen is left alone. It has been painted, and
 * hiding it just to animate it back in would read as a flicker. The state is a
 * data attribute and not a class, because Svelte rewrites `class` whenever a
 * dynamic class changes and would drop it.
 */
export const reveal: Action<HTMLElement, number | undefined> = (node, threshold = 0.15) => {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	if (node.getBoundingClientRect().top < window.innerHeight) return;

	node.dataset.reveal = 'waiting';
	const observer = new IntersectionObserver(
		(entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			node.dataset.reveal = 'done';
			observer.disconnect();
		},
		{ threshold }
	);
	observer.observe(node);
	return { destroy: () => observer.disconnect() };
};
