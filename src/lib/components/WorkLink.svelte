<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { WorkItem } from '$lib/data/portfolio';

	let {
		work,
		openModal,
		class: className = '',
		children
	}: {
		work: WorkItem;
		openModal: (content: WorkItem, type: 'image' | 'video') => void;
		class?: string;
		/** The title. Without it the link shows its own label, such as "view project". */
		children?: Snippet;
	} = $props();

	// One place decides what a project does, so its title and its call to action
	// can never disagree about the destination.
	const href = $derived(
		(work.type === 'app' || work.type === 'case-study') && work.link ? work.link : undefined
	);
	const isExternal = $derived(work.type === 'app');
	const modalKind = $derived(
		work.type === 'photo' ? 'image' : work.type === 'video' && work.url ? 'video' : undefined
	);

	const labels: Record<string, string> = {
		app: 'view project',
		'case-study': 'read case study',
		photo: 'look closer',
		video: 'play video'
	};
</script>

{#snippet content()}
	{#if children}{@render children()}{:else}{labels[work.type]}{/if}
{/snippet}

{#if href}
	<a
		{href}
		target={isExternal ? '_blank' : undefined}
		rel={isExternal ? 'noopener noreferrer' : undefined}
		data-sveltekit-preload-data={isExternal ? undefined : 'hover'}
		class={className}>{@render content()}</a
	>
{:else if modalKind}
	<button type="button" onclick={() => openModal(work, modalKind)} class="text-left {className}"
		>{@render content()}</button
	>
{:else}
	{@render children?.()}
{/if}
