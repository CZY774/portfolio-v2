<script lang="ts">
	import { onMount } from 'svelte';
	import { getAllPosts } from '$lib/data/blog';
	import { initThreeJS } from '$lib/utils/threejs';
	import { RAFThrottle } from '$lib/utils/perf';
	import SEO from '$lib/components/SEO.svelte';
	import WebGLBackground from '$lib/components/WebGLBackground.svelte';

	const posts = getAllPosts();
	let canvas = $state<HTMLCanvasElement>();
	let listing = $state<HTMLElement>();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let scene: any, camera: any, renderer: any, particles: any;
	let mouse = $state({ x: 0, y: 0 });

	function formatDate(dateString: string) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
	}

	onMount(() => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const gsap = (window as any).gsap;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const ScrollTrigger = (window as any).ScrollTrigger;

		// Everything GSAP creates is scoped to this page, so one revert() on
		// unmount takes the tweens and their ScrollTriggers with it.
		let ctx: { revert: () => void } | null = null;

		// GSAP comes from a CDN <script async> and may not have arrived yet. This
		// used to be an early return, which also skipped the Three.js setup below
		// and silently dropped the particle background whenever the CDN was slow.
		if (gsap && ScrollTrigger && listing) {
			gsap.registerPlugin(ScrollTrigger);

			ctx = gsap.context(() => {
				// Hero title animation
				gsap.from('.blog-title', {
					duration: 1.2,
					y: 120,
					opacity: 0,
					ease: 'power3.out',
					delay: 0.2
				});

				gsap.from('.blog-subtitle', {
					duration: 1,
					y: 40,
					opacity: 0,
					ease: 'power3.out',
					delay: 0.5
				});

				// Post items animation
				gsap.from('.blog-post', {
					scrollTrigger: {
						trigger: '.blog-posts',
						start: 'top 80%'
					},
					duration: 0.8,
					y: 60,
					opacity: 0,
					stagger: 0.2,
					ease: 'power3.out'
				});
			}, listing);
		}

		// Three.js initialization
		let idleHandle: number | undefined;
		let cleanupThree: (() => void) | null = null;
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (!prefersReducedMotion) {
			idleHandle = requestIdleCallback(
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
							console.warn('WebGL not supported');
						}
					}
				},
				{ timeout: 2000 }
			);
		}

		return () => {
			ctx?.revert();
			if (idleHandle !== undefined) {
				cancelIdleCallback(idleHandle);
			}
			rafThrottle?.stop();
			cleanupThree?.();
		};
	});

	let rafThrottle: { run: (callback: (delta: number) => void) => void; stop: () => void } | null =
		null;

	function animate() {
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
</script>

<SEO
	title="Blog - Cornelius Yoga"
	description="Writing by Cornelius Ardhani Yoga Pratama on warehouse system case studies from Alfamart, SvelteKit, offline-first apps, and on-device machine learning."
	path="/blog"
/>

<WebGLBackground bind:canvas />

<div bind:this={listing} class="min-h-screen bg-white dark:bg-gray-950">
	<div class="mx-auto max-w-5xl px-6 py-32 md:px-12">
		<!-- Back to Home -->
		<a
			href="/"
			class="mb-12 inline-flex items-center gap-2 text-gray-600 transition-colors hover:text-(--accent-text) dark:text-gray-400"
		>
			<svg
				class="h-5 w-5"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
				xmlns="http://www.w3.org/2000/svg"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M7 16l-4-4m0 0l4-4m-4 4h18"
				></path>
			</svg>
			back to home
		</a>

		<!-- Header -->
		<div class="mb-24">
			<h1 class="blog-title mb-6 text-7xl font-bold tracking-tight lowercase md:text-9xl">blog</h1>
			<p class="blog-subtitle text-2xl font-light text-gray-600 lowercase dark:text-gray-400">
				thoughts on code, design, and building things that matter.
			</p>
		</div>

		<!-- Posts List -->
		<div class="blog-posts space-y-16">
			{#each posts as post (post.slug)}
				<article class="blog-post group border-t border-gray-200 pt-12 dark:border-gray-800">
					<a href="/blog/{post.slug}" class="block">
						<h2
							class="mb-4 text-4xl font-bold tracking-tight lowercase transition-colors group-hover:text-(--accent-text) md:text-5xl"
						>
							{post.title}
						</h2>
						<div class="mb-6 flex items-center gap-3 text-sm text-gray-500 dark:text-gray-500">
							<time datetime={post.date}>{formatDate(post.date)}</time>
							<span>·</span>
							<span>{post.readTime} read</span>
						</div>
						<p class="mb-6 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
							{post.description}
						</p>
						<span
							class="inline-flex items-center gap-2 text-(--accent-text) transition-transform group-hover:translate-x-2"
						>
							read more
							<svg
								class="h-5 w-5"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M17 8l4 4m0 0l-4 4m4-4H3"
								></path>
							</svg>
						</span>
					</a>
				</article>
			{/each}
		</div>

		<!-- Back to Home -->
		<div class="mt-24 border-t border-gray-200 pt-12 dark:border-gray-800">
			<a
				href="/"
				class="inline-flex items-center gap-2 text-gray-600 transition-colors hover:text-(--accent-text) dark:text-gray-400"
			>
				<svg
					class="h-5 w-5"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M7 16l-4-4m0 0l4-4m-4 4h18"
					></path>
				</svg>
				back to home
			</a>
		</div>
	</div>
</div>
