<script lang="ts">
	import type { WorkItem } from '$lib/data/portfolio';
	import WorkLink from '$lib/components/WorkLink.svelte';
	import { reveal } from '$lib/actions';

	let { work, openModal } = $props<{
		work: WorkItem;
		openModal: (content: WorkItem, type: 'image' | 'video') => void;
	}>();
</script>

<li
	class="animate-in flex flex-col gap-4 border-b border-gray-800 py-8 md:flex-row md:items-baseline md:justify-between md:gap-16"
	use:reveal
>
	<div>
		<!-- The heading stays a heading; the control lives inside it. -->
		<h3 class="text-2xl leading-snug font-light md:text-3xl">
			<WorkLink {work} {openModal} class="link-hover">{work.title}</WorkLink>
		</h3>
		<p class="mt-2 max-w-[64ch] text-lg leading-relaxed text-gray-400">{work.desc}</p>
	</div>
	<div class="shrink-0 text-lg text-(--accent-text)">
		<WorkLink {work} {openModal} class="hover:underline" />
	</div>
</li>
