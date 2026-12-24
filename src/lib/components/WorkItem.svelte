<script lang="ts">
	import type { WorkItem } from '$lib/data/portfolio';
	import { workImage } from '$lib/utils/images';
	import { reveal } from '$lib/actions';

	let { work, index, openModal } = $props<{
		work: WorkItem;
		index: number;
		openModal: (content: WorkItem, type: 'image' | 'video') => void;
	}>();

	const picture = $derived(workImage(work.image));

	// One place decides what an item does, so the title and the call to action
	// can never disagree about the destination.
	const href = $derived(
		(work.type === 'app' || work.type === 'case-study') && work.link ? work.link : undefined
	);
	const isExternal = $derived(work.type === 'app');
	const modalKind = $derived(
		work.type === 'photo' ? 'image' : work.type === 'video' && work.url ? 'video' : undefined
	);

	// A portrait screenshot loses most of its content to a 4:3 object-cover crop,
	// so it is fitted inside the frame instead and the gradient plate shows at
	// the sides. Sources are measured at build time by enhanced-img.
	const isPortrait = $derived(picture ? picture.img.h > picture.img.w : false);
	const mediaClass = $derived(`h-full w-full ${isPortrait ? 'object-contain' : 'object-cover'}`);
</script>

<div
	class="work-item group {index % 2 === 0
		? 'md:flex-row'
		: 'md:flex-row-reverse'} flex flex-col items-center gap-16 md:flex"
>
	<div class="w-full md:w-1/2">
		<div
			class="media-frame relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#0736fe]/20 to-[#0736fe]/40"
			class:has-image={picture}
			use:reveal={0.4}
		>
			<div class="tint absolute inset-0 flex items-center justify-center">
				<span class="numeral text-8xl font-light">
					{String(index + 1).padStart(2, '0')}
				</span>
			</div>

			{#if picture}
				<enhanced:img
					src={picture}
					alt="{work.title} portfolio preview"
					class={mediaClass}
					sizes="(min-width: 768px) 50vw, 100vw"
					loading="lazy"
				/>
			{/if}
		</div>
	</div>

	<div class="w-full space-y-6 md:w-1/2 {index % 2 === 0 ? 'md:pl-8' : 'md:pr-8'}">
		<div class="space-y-2">
			<span class="text-sm font-medium tracking-wider text-(--accent-text)"
				>{work.type.replace('-', ' ')}</span
			>
			<!-- The heading stays a heading; the control lives inside it. The hover
			     colour used to sit on a bare <h3>, which signalled "clickable" on an
			     element that could not be clicked or reached by keyboard. -->
			<h3 class="text-4xl leading-tight font-light">
				{#if href}
					<a
						{href}
						target={isExternal ? '_blank' : undefined}
						rel={isExternal ? 'noopener noreferrer' : undefined}
						data-sveltekit-preload-data={isExternal ? undefined : 'hover'}
						class="transition-colors duration-300 hover:text-(--accent-text)"
					>
						{work.title}
					</a>
				{:else if modalKind}
					<button
						type="button"
						onclick={() => openModal(work, modalKind)}
						class="text-left transition-colors duration-300 hover:text-(--accent-text)"
					>
						{work.title}
					</button>
				{:else}
					{work.title}
				{/if}
			</h3>
		</div>

		<p class="text-xl leading-relaxed text-gray-600 dark:text-gray-400">{work.desc}</p>

		<div class="pt-4">
			{#if work.type === 'app' && work.link}
				<a
					href={work.link}
					target="_blank"
					rel="noopener noreferrer"
					class="group inline-flex items-center space-x-2 text-(--accent-text) hover:underline"
				>
					<span class="text-lg">view project</span>
					<svg
						class="h-5 w-5 transition-transform group-hover:translate-x-1"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17 8l4 4m0 0l-4 4m4-4H3"
						></path>
					</svg>
				</a>
			{:else if work.type === 'case-study' && work.link}
				<a
					href={work.link}
					data-sveltekit-preload-data="hover"
					class="group inline-flex items-center space-x-2 text-(--accent-text) hover:underline"
				>
					<span class="text-lg">read case study</span>
					<svg
						class="h-5 w-5 transition-transform group-hover:translate-x-1"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M17 8l4 4m0 0l-4 4m4-4H3"
						></path>
					</svg>
				</a>
			{:else if work.type === 'photo'}
				<button
					onclick={() => openModal(work, 'image')}
					class="group inline-flex items-center space-x-2 text-(--accent-text) hover:underline"
				>
					<span class="text-lg">look closer</span>
					<svg
						class="h-5 w-5 transition-transform group-hover:scale-110"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
						></path>
					</svg>
				</button>
			{:else if work.type === 'video' && work.url}
				<button
					onclick={() => openModal(work, 'video')}
					class="group inline-flex items-center space-x-2 text-(--accent-text) hover:underline"
				>
					<span class="text-lg">play video</span>
					<svg
						class="h-5 w-5 transition-transform group-hover:scale-110"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.01M15 10h1.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
						></path>
					</svg>
				</button>
			{/if}
		</div>
	</div>
</div>

<style>
	.work-item {
		transition:
			transform 0.3s ease,
			filter 0.3s ease;
	}

	.work-item:hover {
		transform: translateY(-5px);
		filter: brightness(1.05);
	}

	/* No artwork: the numbered plate is the whole visual, so it stays strong. */
	.tint {
		background-color: rgb(7 54 254 / 0.6);
	}

	/* Positioned so it paints above the curtain below. */
	.numeral {
		position: relative;
		color: rgb(255 255 255 / 0.4);
		transition: color 0.7s ease;
	}

	/* With artwork, the default is the artwork showing under a light tint. That
	   is also what a visitor gets without JavaScript or with reduced motion. */
	.has-image .tint {
		background-color: rgb(7 54 254 / 0.2);
	}

	.has-image .numeral {
		color: rgb(255 255 255 / 0.2);
	}

	/* The curtain. It covers the artwork only while the `reveal` action marks the
	   frame as waiting, then rolls up once. `data-reveal` never appears in the
	   markup, so it needs :global or Svelte drops these rules as unused. */
	.has-image .tint::before {
		content: '';
		position: absolute;
		inset: 0;
		background-color: color-mix(in srgb, #0736fe 72%, var(--page-bg));
		transform: scaleY(0);
		transform-origin: top;
	}

	.has-image:global([data-reveal='waiting']) .tint::before {
		transform: scaleY(1);
	}

	.has-image:global([data-reveal='waiting']) .numeral {
		color: rgb(255 255 255 / 0.4);
	}

	.has-image:global([data-reveal='done']) .tint::before {
		transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.15s;
	}
</style>
