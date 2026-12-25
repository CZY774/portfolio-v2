<script lang="ts">
	import type { Action } from 'svelte/action';
	import type { WorkItem } from '$lib/data/portfolio';
	import { workImage } from '$lib/utils/images';
	import WorkLink from '$lib/components/WorkLink.svelte';

	let { items, openModal } = $props<{
		items: WorkItem[];
		openModal: (content: WorkItem, type: 'image' | 'video') => void;
	}>();

	/* One project per screen. The first picture grows to the width of the page, and
	   every next one comes up from below and covers the one before it.

	   This is the condition of the media query in the styles below. Where it does
	   not hold, the projects are simply listed one under the other. */
	const STAGED =
		'(prefers-reduced-motion: no-preference) and (min-height: 500px) and (scripting: enabled)';

	// Scroll distances in screens, counted from the moment the stage sticks. The
	// height of `.run` follows from them: 1 + the end of the last cut + 0.65.
	const GROW_FROM = -0.35;
	const GROW_TO = 0.75;
	const cutFrom = (index: number) => 1.35 + (index - 1) * 1.6;

	const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
	const part = (value: number, from: number, to: number) => clamp((value - from) / (to - from));
	const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

	const stage: Action<HTMLElement> = (run) => {
		const media = window.matchMedia(STAGED);
		const bed = run.firstElementChild as HTMLElement;
		const projects = [...bed.children].map((project) => {
			const find = (name: string) => project.querySelector<HTMLElement>(name)!;
			return {
				project: project as HTMLElement,
				picture: find('.picture'),
				art: find('.art'),
				title: find('.title'),
				note: find('.note')
			};
		});
		const last = projects.length - 1;
		const end = last > 0 ? cutFrom(last) + 1 : GROW_TO;

		let width = 0;
		let height = 0;
		let left = 0;
		let at = NaN;
		let frame = 0;
		let time = 0;

		const goal = () => clamp(-run.getBoundingClientRect().top / bed.offsetHeight, GROW_FROM, end);

		function draw() {
			const grown = ease(part(at, GROW_FROM, GROW_TO));
			const shown = projects.map((_, i) =>
				i ? ease(part(at, cutFrom(i), cutFrom(i) + 1)) : grown
			);

			projects.forEach(({ project, picture, art, title, note }, i) => {
				const covered = shown[i + 1] ?? 0;
				const lift = covered * height * 0.22;
				if (i === 0) {
					const start = width < 768 ? 0.56 : 0.42;
					const scale = start + (1 - start) * grown;
					const x = left * (1 - grown);
					picture.style.clipPath = `inset(0 ${width - x - width * scale}px ${height * (1 - scale)}px ${x}px)`;
					art.style.transform = `translate(${x}px, ${-lift}px) scale(${scale})`;
				} else {
					picture.style.clipPath = `inset(${(1 - shown[i]) * 100}% 0 0 0)`;
					art.style.transform = `translateY(${(1 - shown[i]) * height * 0.35 - lift}px)`;
				}

				const named = i ? shown[i] : ease(part(grown, 0.55, 1));
				title.style.transform = `translateY(${(1 - named - covered) * 110}%)`;
				note.style.opacity = String(part(named, 0.7, 1) * (1 - part(covered, 0, 0.3)));
				project.toggleAttribute('data-active', named > 0.5 && covered <= 0.5);
			});
		}

		// Runs only while the picture still trails the scroll position.
		function tick(now: number) {
			const target = goal();
			const passed = Math.min(now - time, 64);
			time = now;
			at =
				Math.abs(target - at) < 0.0005
					? target
					: at + (target - at) * (1 - Math.exp(-passed / 110));
			draw();
			frame = at === target ? 0 : requestAnimationFrame(tick);
		}

		function onScroll() {
			if (frame || goal() === at) return;
			time = performance.now();
			frame = requestAnimationFrame(tick);
		}

		function jump() {
			cancelAnimationFrame(frame);
			frame = 0;
			at = goal();
			draw();
		}

		// A link of a project that is not on screen can still be reached with Tab.
		function onFocus(event: FocusEvent) {
			const target = event.target as HTMLElement;
			const i = projects.findIndex(({ project }) => project.contains(target));
			if (i < 0 || projects[i].project.hasAttribute('data-active')) return;
			if (!target.matches(':focus-visible')) return;
			const rest = i ? cutFrom(i) + 1.1 : 1;
			const top = window.scrollY + run.getBoundingClientRect().top + rest * bed.offsetHeight;
			window.scrollTo({ top, behavior: 'instant' });
			jump();
		}

		function measure() {
			width = bed.clientWidth;
			height = projects[0].picture.clientHeight;
			left = projects[0].title.getBoundingClientRect().left;
			jump();
		}

		const resize = new ResizeObserver(measure);

		function stop() {
			cancelAnimationFrame(frame);
			frame = 0;
			resize.disconnect();
			window.removeEventListener('scroll', onScroll);
			run.removeEventListener('focusin', onFocus);
			projects.forEach(({ project, picture, art, title, note }) => {
				project.removeAttribute('data-active');
				[picture, art, title, note].forEach((element) => element.removeAttribute('style'));
			});
		}

		function start() {
			stop();
			if (!media.matches) return;
			measure();
			resize.observe(bed);
			resize.observe(projects[0].picture);
			window.addEventListener('scroll', onScroll, { passive: true });
			run.addEventListener('focusin', onFocus);
		}

		start();
		media.addEventListener('change', start);
		return {
			destroy() {
				media.removeEventListener('change', start);
				stop();
			}
		};
	};
</script>

<div class="run" style="--count: {items.length}" use:stage>
	<div class="stage">
		{#each items as work (work.title)}
			{@const picture = workImage(work.image)}
			<div class="project">
				<div class="picture">
					<div class="art">
						{#if picture}
							<!-- The picture is up to 66.667vw high and cropped at the sides, so a
							     wide image is drawn wider than the screen. -->
							<enhanced:img
								src={picture}
								alt="{work.title} preview"
								class="h-full w-full object-cover"
								sizes="{Math.max(100, Math.round((picture.img.w / picture.img.h) * 66.667))}vw"
								loading="lazy"
							/>
						{/if}
					</div>
				</div>
				<div class="px-8">
					<div class="container mx-auto max-w-7xl">
						<div class="name">
							<h3 class="title">
								<WorkLink {work} {openModal} class="link-hover">{work.title}</WorkLink>
							</h3>
						</div>
						<div
							class="note flex flex-col gap-3 text-lg md:flex-row md:items-baseline md:justify-between md:gap-16"
						>
							<p class="max-w-[64ch] leading-relaxed text-gray-400">{work.desc}</p>
							<div class="shrink-0 text-(--accent-text)">
								<WorkLink {work} {openModal} class="hover:underline" />
							</div>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.run {
		margin-top: 5rem;
	}

	.project + .project {
		margin-top: 8rem;
	}

	.picture {
		aspect-ratio: 3 / 2;
		overflow: hidden;
	}

	.art {
		height: 100%;
	}

	/* The room around the title keeps its focus ring from being cut off. */
	.name {
		margin: 1rem -6px 0;
		padding: 6px;
	}

	.title {
		font-size: clamp(2.5rem, min(6vw, 9svh), 5rem);
		line-height: 1.3;
	}

	@media (min-width: 768px) {
		.picture {
			aspect-ratio: 5 / 2;
		}
	}

	@media (prefers-reduced-motion: no-preference) and (min-height: 500px) and (scripting: enabled) {
		.run {
			height: calc((0.8 + 1.6 * var(--count)) * 100svh);
			margin-top: 0;
		}

		/* All projects share the two rows: pictures in the first, texts in the
		   second. The padding is the height of the menu. */
		.stage {
			position: sticky;
			top: 0;
			display: grid;
			grid-template-rows: minmax(0, 66.667vw) auto;
			grid-template-columns: 100%;
			align-content: start;
			height: 100svh;
			padding: 5rem 0 clamp(1rem, 4svh, 2.5rem);
			overflow: clip;
		}

		.project {
			display: contents;
			pointer-events: none;
		}

		.project:global([data-active]) {
			pointer-events: auto;
		}

		.picture {
			grid-area: 1 / 1;
			aspect-ratio: auto;
		}

		.picture + div {
			grid-area: 2 / 1;
		}

		.art {
			transform-origin: 0 0;
			will-change: transform;
		}

		.name {
			overflow: clip;
		}
	}

	@media (min-width: 768px) and (prefers-reduced-motion: no-preference) and (min-height: 500px) and (scripting: enabled) {
		.stage {
			padding-top: 4.75rem;
		}
	}
</style>
