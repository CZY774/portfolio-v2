<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { browser, dev } from '$app/environment';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';
	import { preloadData } from '$app/navigation';
	import { setupPageTransitions } from '$lib/utils/page-transitions';

	injectAnalytics({ mode: dev ? 'development' : 'production' });
	injectSpeedInsights();

	let { children } = $props();
	let darkMode = $state(
		browser ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
	);

	setupPageTransitions();

	onMount(() => {
		const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
		darkMode = mediaQuery.matches;

		const handleColorSchemeChange = (e: MediaQueryListEvent) => {
			darkMode = e.matches;
		};

		mediaQuery.addEventListener('change', handleColorSchemeChange);
		void preloadData('/');
		void preloadData('/blog');
		import('$lib/utils/perf').then(({ measureTTI }) => measureTTI());
		performance.mark('interactive');

		return () => {
			mediaQuery.removeEventListener('change', handleColorSchemeChange);
		};
	});

	$effect(() => {
		document.documentElement.classList.toggle('dark', darkMode);
		const bgColor = darkMode ? 'rgb(3, 7, 18)' : 'white';
		document.documentElement.style.backgroundColor = bgColor;
		document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
		document.body.style.backgroundColor = bgColor;
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" />
	<link rel="dns-prefetch" href="https://fonts.googleapis.com" />
	<link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
	<link rel="dns-prefetch" href="https://cdnjs.cloudflare.com" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
		rel="stylesheet"
	/>
	<link
		rel="preload"
		as="style"
		href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
	/>
	<link
		rel="stylesheet"
		href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css"
	/>
	<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js" async></script>
	<script
		src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js"
		async
	></script>
	<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" async></script>
</svelte:head>

<div class="min-h-screen text-black dark:text-white" style="background-color: var(--page-bg);">
	<!-- Targets #main-content, not #landing. The landing id exists only on the
	     homepage, so on the blog listing and every article this link used to point
	     at nothing. The prerenderer is what surfaced it. -->
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-[#0736fe] focus:px-4 focus:py-2 focus:text-white focus:outline-none"
	>
		Skip to main content
	</a>
	<main id="main-content">
		{@render children?.()}
	</main>
</div>

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
