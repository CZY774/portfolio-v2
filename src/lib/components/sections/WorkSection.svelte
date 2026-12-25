<script lang="ts">
	import { works, type WorkItem as WorkItemType } from '$lib/data/portfolio';
	import FeaturedWork from '$lib/components/FeaturedWork.svelte';
	import WorkItem from '$lib/components/WorkItem.svelte';
	import { reveal } from '$lib/actions';

	let { openModal } = $props<{
		openModal: (content: WorkItemType, type: 'image' | 'video') => void;
	}>();

	const all = [...works.apps, ...works.photo, ...works.videos];
	const featured = all.filter((work) => work.featured);
	const rest = all.filter((work) => !work.featured);
</script>

<section id="work" class="section relative z-10 py-32">
	<div class="px-8">
		<h2 class="animate-in section-title container mx-auto max-w-7xl" use:reveal>selected work</h2>
	</div>

	<FeaturedWork items={featured} {openModal} />

	<div class="px-8 pt-32">
		<ul class="container mx-auto max-w-7xl">
			{#each rest as work (work.title)}
				<WorkItem {work} {openModal} />
			{/each}
		</ul>
	</div>
</section>
