<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';

	onMount(() => {
		const handleMouseMove = (e: MouseEvent) => {
			document.body.style.setProperty('--mouse-x', `${(e.clientX / window.innerWidth) * 100}%`);
			document.body.style.setProperty('--mouse-y', `${(e.clientY / window.innerHeight) * 100}%`);
		};

		document.addEventListener('mousemove', handleMouseMove);

		return () => {
			document.removeEventListener('mousemove', handleMouseMove);
		};
	});
</script>

<section class="relative z-10 flex min-h-screen items-center justify-center px-8 py-24">
	<div class="mx-auto max-w-7xl">
		<div class="grid grid-cols-1 items-center gap-20 lg:grid-cols-2 lg:gap-32">
			<div>
				<h1
					class="error-status mb-12 text-9xl leading-none font-light md:text-[12rem] lg:text-[16rem]"
				>
					<span class="inline-block text-[#0736fe]">{$page.status}</span>
				</h1>
				<p
					class="error-copy mb-12 text-2xl leading-relaxed font-light text-gray-600 dark:text-gray-400"
				>
					{#if $page.status === 404}
						page not found
					{:else if $page.status >= 500}
						server error
					{:else}
						something went wrong
					{/if}
				</p>
			</div>
			<div class="error-action text-left lg:text-right">
				<p class="mb-12 text-2xl font-light text-gray-600 dark:text-gray-400">
					{$page.error?.message || 'an unexpected error occurred'}
				</p>
				<a
					href="/"
					class="text-lg font-light text-(--accent-text) transition-opacity hover:opacity-70"
				>
					← return home
				</a>
			</div>
		</div>
	</div>
</section>

<style>
	.error-status,
	.error-copy,
	.error-action {
		animation: error-reveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
		opacity: 0;
		transform: translateY(64px);
	}

	.error-copy {
		animation-delay: 0.16s;
		transform: translateY(40px);
	}

	.error-action {
		animation-delay: 0.28s;
		transform: translateY(40px);
	}

	@keyframes error-reveal {
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.error-status,
		.error-copy,
		.error-action {
			animation: none;
			opacity: 1;
			transform: none;
		}
	}
</style>
