<script lang="ts">
	const year = new Date().getFullYear();
</script>

<footer id="footer" class="section relative z-10 bg-black px-8 py-32 text-white">
	<div class="container mx-auto max-w-7xl">
		<div class="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
			<div>
				<p class="mb-1 text-lg font-light tracking-wider text-gray-500">vibecoded by</p>
				<h2 class="text-6xl leading-none font-light sm:text-7xl md:text-8xl lg:text-9xl">
					<span class="block text-white/90">cornelius</span>
					<span class="block text-white/90">ardhani</span>
					<span class="block text-[#0736fe]">yoga</span>
					<span class="block text-white/90">pratama</span>
				</h2>
			</div>
			<div class="text-right">
				<div class="space-y-8">
					<p class="text-xl leading-relaxed font-light text-gray-400">
						idk how many coffee<br />
						i've been drinking,<br />
						<span class="text-[#6c8cff]">good design needs time</span>
					</p>
					<a
						href="/blog"
						class="group inline-flex items-center gap-2 text-lg text-gray-400 transition-colors hover:text-[#6c8cff]"
					>
						read my blog
						<svg
							class="h-5 w-5 transition-transform group-hover:translate-x-1"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M17 8l4 4m0 0l-4 4m4-4H3"
							></path>
						</svg>
					</a>
					<div class="text-sm font-light text-gray-600">kudus, indonesia, {year}</div>
				</div>
			</div>
		</div>
	</div>
</footer>
