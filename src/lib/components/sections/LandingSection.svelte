<script lang="ts">
	import { scrollToSection } from '$lib/utils/animations';
	import { track } from '@vercel/analytics';

	// True once the loader is gone. The intro starts then, not underneath it.
	let { ready = true }: { ready?: boolean } = $props();
</script>

<section
	id="landing"
	class="section relative z-10 flex min-h-screen items-center justify-center px-8 py-24"
>
	<div class="mx-auto max-w-7xl">
		<div class="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
			<div>
				<h1
					class="hero-title mb-12 text-6xl leading-none font-light sm:text-7xl md:text-8xl lg:text-9xl"
				>
					<span class="word inline-block" class:rise-in={ready} style="--rise: 80px">cornelius</span
					>
					<span
						class="word inline-block text-[#0736fe]"
						class:rise-in={ready}
						style="--rise: 80px; animation-delay: 0.08s">yoga</span
					>
				</h1>
				<div class="hero-desc" class:rise-in={ready} style="animation-delay: 0.16s">
					<p class="mb-12 text-2xl leading-relaxed font-light text-gray-600 dark:text-gray-400">
						application developer at polytron indonesia
					</p>
				</div>
			</div>
			<div class="hero-desc text-right" class:rise-in={ready} style="animation-delay: 0.16s">
				<div class="mb-12">
					<div class="mb-8 flex flex-wrap justify-end gap-x-6 gap-y-3">
						<a
							href="https://instagram.com/corneliusyoga"
							class="link-hover"
							aria-label="Visit Instagram profile"
							onclick={() => track?.('social_click', { platform: 'instagram' })}>ig</a
						>
						<a
							href="https://github.com/CZY774"
							class="link-hover"
							aria-label="Visit GitHub profile"
							onclick={() => track?.('social_click', { platform: 'github' })}>gh</a
						>
						<a
							href="https://www.linkedin.com/in/corneliusyoga/"
							class="link-hover"
							aria-label="Visit LinkedIn profile"
							onclick={() => track?.('social_click', { platform: 'linkedin' })}>li</a
						>
						<a
							href="https://youtube.com/@CZY774"
							class="link-hover"
							aria-label="Visit YouTube channel"
							onclick={() => track?.('social_click', { platform: 'youtube' })}>yt</a
						>
						<a
							href="/Cornelius Yoga_IT CV.pdf"
							download
							class="link-hover"
							aria-label="Download CV"
							onclick={() => track?.('cv_download')}>cv</a
						>
					</div>
				</div>
				<div class="flex justify-end gap-4">
					<button onclick={() => scrollToSection('work')} class="link-hover"> view work </button>
				</div>
			</div>
		</div>
	</div>
</section>
