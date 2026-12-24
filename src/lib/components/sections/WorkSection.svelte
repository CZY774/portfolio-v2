<script lang="ts">
	import { works, type Works, type WorkItem as WorkItemType } from '$lib/data/portfolio';
	import { track } from '@vercel/analytics';
	import WorkItem from '$lib/components/WorkItem.svelte';
	import { reveal } from '$lib/actions';

	let { openModal } = $props<{
		openModal: (content: WorkItemType, type: 'image' | 'video') => void;
	}>();

	let currentFilter = $state('all');

	let filteredWorks = $derived.by(() => {
		if (currentFilter === 'all') {
			return [...works.apps, ...works.photo, ...works.videos];
		}
		return works[currentFilter as keyof Works] || [];
	});

	function handleFilterChange(filter: string) {
		currentFilter = filter;
		track('filter_change', { filter });
	}
</script>

<section id="work" class="section relative z-10 px-8 py-32">
	<div class="container mx-auto max-w-7xl">
		<h2 class="animate-in section-title mb-24" use:reveal>selected work</h2>

		<div class="animate-in mb-16 flex flex-wrap gap-4" use:reveal>
			{#each [{ key: 'all', label: 'all' }, { key: 'apps', label: 'apps' }, { key: 'videos', label: 'videos' }] as filter (filter.key)}
				<button
					onclick={() => handleFilterChange(filter.key)}
					class="px-6 py-2 transition-colors {currentFilter === filter.key
						? 'text-(--accent-text)'
						: 'hover:text-(--accent-text)'}"
					aria-pressed={currentFilter === filter.key}
					aria-label="Filter by {filter.label}"
				>
					{filter.label}
				</button>
			{/each}
		</div>

		<div class="space-y-24">
			{#each filteredWorks as work, index (work.title)}
				<WorkItem {work} {index} {openModal} />
			{/each}
		</div>
	</div>
</section>
