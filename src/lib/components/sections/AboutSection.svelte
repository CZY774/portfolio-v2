<script lang="ts">
	import { techStack, career } from '$lib/data/portfolio';
	import { reveal } from '$lib/actions';
</script>

<section id="about" class="section relative z-10 px-8 py-32">
	<div class="container mx-auto max-w-7xl">
		<h2 class="animate-in mb-24 text-6xl font-light md:text-8xl" use:reveal>about me</h2>

		<div class="animate-in mb-32 grid grid-cols-1 items-center gap-16 lg:grid-cols-5" use:reveal>
			<div class="lg:col-span-3">
				<p class="text-xl leading-relaxed font-light text-gray-600 dark:text-gray-400">
					i am an application developer at polytron indonesia, a freelance fullstack developer with
					codingo singapore, and an informatics engineering graduate with a 3.93 gpa. before that i
					built internal warehouse systems during an internship at alfamart supply & distribution.
					my work focuses on backend engineering, operational workflows, and digital products that
					stay close to real user needs.
				</p>
			</div>
			<div class="lg:col-span-2">
				<div class="marquee-container">
					<div class="marquee-track">
						<div class="marquee-copy">
							{#each techStack as tech (tech + '-1')}
								<i class="{tech} tech-icon"></i>
							{/each}
						</div>
						<div class="marquee-copy" aria-hidden="true">
							{#each techStack as tech (tech + '-2')}
								<i class="{tech} tech-icon"></i>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="animate-in" use:reveal>
			<h3 class="mb-16 text-4xl font-light">career journey</h3>
			<div class="space-y-12">
				{#each career as item (item.institution + item.date)}
					<div
						class="border-b border-gray-200 pb-12 transition-colors duration-300 hover:border-[#0736fe] dark:border-gray-800"
					>
						<div class="mb-4 flex flex-col justify-between md:flex-row md:items-center">
							<!-- No hover colour here: career entries have no destination, and a
							     colour change on hover reads as "clickable" when nothing is. -->
							<h4 class="text-2xl font-medium">
								{item.institution}
							</h4>
							<span class="text-gray-600 dark:text-gray-400">{item.date}</span>
						</div>
						<p class="mb-4 text-xl text-(--accent-text)">{item.role}</p>
						<p class="text-lg text-gray-600 dark:text-gray-400">{item.achievement}</p>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>
