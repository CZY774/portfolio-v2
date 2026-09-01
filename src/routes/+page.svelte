<script lang="ts">
	import { onMount } from 'svelte';
	import { throttle, RAFThrottle } from '$lib/utils/perf';
	import { initGSAP, initSmoothScrolling } from '$lib/utils/animations';
	import { initThreeJS } from '$lib/utils/threejs';
	import type { WorkItem } from '$lib/data/portfolio';
	import { track } from '@vercel/analytics';
	import SEO from '$lib/components/SEO.svelte';
	import Loader from '$lib/components/Loader.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import WebGLBackground from '$lib/components/WebGLBackground.svelte';
	import WorkModal from '$lib/components/WorkModal.svelte';
	import LandingSection from '$lib/components/sections/LandingSection.svelte';
	import AboutSection from '$lib/components/sections/AboutSection.svelte';
	import WorkSection from '$lib/components/sections/WorkSection.svelte';
	import FooterSection from '$lib/components/sections/FooterSection.svelte';

	let canvas = $state<HTMLCanvasElement>();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let scene: any, camera: any, renderer: any, particles: any;
	let isLoading = $state(true);
	let isModalOpen = $state(false);
	let modalContent = $state<WorkItem | null>(null);
	let modalType = $state<'image' | 'video' | null>(null);
	let mobileMenuOpen = $state(false);
	let mouse = $state({ x: 0, y: 0 });

	onMount(() => {
		let idleHandle: number | undefined;
		let cleanupThree: (() => void) | null = null;
		const requestIdle: (callback: () => void, options?: { timeout: number }) => number =
			'requestIdleCallback' in window
				? (callback, options) => window.requestIdleCallback(callback, options)
				: (callback) => window.setTimeout(callback, 1);
		const cancelIdle: (handle: number) => void =
			'cancelIdleCallback' in window
				? (handle) => window.cancelIdleCallback(handle)
				: (handle) => window.clearTimeout(handle);

		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register('/sw.js').catch(() => {});
		}

		initGSAP();
		initSmoothScrolling();

		const handleMouse = throttle((e: MouseEvent) => {
			mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
			mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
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

		// Lazy load Three.js after page is interactive (skip if reduced motion)
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (!prefersReducedMotion) {
			idleHandle = requestIdle(
				() => {
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					const THREE = (window as any).THREE;
					if (THREE && canvas) {
						try {
							const threeScene = initThreeJS(canvas, THREE);
							if (threeScene) {
								scene = threeScene.scene;
								camera = threeScene.camera;
								renderer = threeScene.renderer;
								particles = threeScene.particles;
								cleanupThree = threeScene.cleanup;
								animate();
							}
						} catch {
							console.warn('WebGL not supported, falling back to static background');
						}
					}
				},
				{ timeout: 2000 }
			);
		}

		return () => {
			document.removeEventListener('mousemove', handleMouse);
			if (idleHandle !== undefined) {
				cancelIdle(idleHandle);
			}
			rafThrottle?.stop();
			cleanupThree?.();
		};
	});

	let rafThrottle: { run: (callback: (delta: number) => void) => void; stop: () => void } | null =
		null;

	async function animate() {
		if (!particles || !renderer || !scene || !camera) return;

		if (!rafThrottle) {
			rafThrottle = new RAFThrottle(60);
			rafThrottle.run(() => {
				if (!particles || !renderer || !scene || !camera) return;
				particles.rotation.x += 0.0003 + mouse.y * 0.0001;
				particles.rotation.y += 0.0005 + mouse.x * 0.0001;
				const scale = 1 + (mouse.x * 0.02 + mouse.y * 0.02) * 0.1;
				particles.scale.set(scale, scale, scale);
				renderer.render(scene, camera);
			});
		}
	}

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

<WebGLBackground bind:canvas />

<Navigation bind:mobileMenuOpen />

<LandingSection />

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
