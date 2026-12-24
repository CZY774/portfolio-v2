<script lang="ts">
	import { onMount } from 'svelte';
	import { throttle } from '$lib/utils/perf';
	import { initSmoothScrolling } from '$lib/utils/animations';
	import type { WorkItem } from '$lib/data/portfolio';
	import { track } from '@vercel/analytics';
	import SEO from '$lib/components/SEO.svelte';
	import Loader from '$lib/components/Loader.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import WorkModal from '$lib/components/WorkModal.svelte';
	import LandingSection from '$lib/components/sections/LandingSection.svelte';
	import AboutSection from '$lib/components/sections/AboutSection.svelte';
	import WorkSection from '$lib/components/sections/WorkSection.svelte';
	import FooterSection from '$lib/components/sections/FooterSection.svelte';

	let isLoading = $state(true);
	let isModalOpen = $state(false);
	let modalContent = $state<WorkItem | null>(null);
	let modalType = $state<'image' | 'video' | null>(null);
	let mobileMenuOpen = $state(false);

	onMount(() => {
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register('/sw.js').catch(() => {});
		}

		initSmoothScrolling();

		const handleMouse = throttle((e: MouseEvent) => {
			const mouseX = (e.clientX / window.innerWidth) * 100;
			const mouseY = (e.clientY / window.innerHeight) * 100;
			document.body.style.setProperty('--mouse-x', `${mouseX}%`);
			document.body.style.setProperty('--mouse-y', `${mouseY}%`);
		}, 16);
		document.addEventListener('mousemove', handleMouse);

		// Nothing is being waited on here, so hide the loader as soon as the page
		// is mounted. The 300ms timer this replaces was pure padding and counted
		// straight against Largest Contentful Paint.
		isLoading = false;

		return () => {
			document.removeEventListener('mousemove', handleMouse);
		};
	});

	function openModal(content: WorkItem, type: 'image' | 'video') {
		modalContent = content;
		modalType = type;
		isModalOpen = true;
		track('modal_open', { title: content.title, type });
	}
</script>

<SEO />

<Loader bind:isLoading />

<WorkModal bind:isOpen={isModalOpen} bind:content={modalContent} bind:type={modalType} />

<Navigation bind:mobileMenuOpen />

<LandingSection ready={!isLoading} />

<AboutSection />

<WorkSection {openModal} />

<FooterSection />

<!--
	This route used to carry its own <style> block with a second, diverging copy
	of the cursor, scrollbar and pointer-gradient rules from app.css. Same
	selectors, same specificity, both !important, so whichever stylesheet loaded
	last won and the styling changed between the homepage and every other route.
	app.css is the single owner now.
-->
