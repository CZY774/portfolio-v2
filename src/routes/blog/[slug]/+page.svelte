<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import { initThreeJS } from '$lib/utils/threejs';
	import { RAFThrottle } from '$lib/utils/perf';
	import SEO from '$lib/components/SEO.svelte';
	import WebGLBackground from '$lib/components/WebGLBackground.svelte';
	import ImageModal from '$lib/components/ImageModal.svelte';
	// Static `?enhanced` imports: the preprocessor optimizes these at build time
	// and gives back a Picture, whose `img.src` is the plain URL the zoom modal
	// needs. ImageModal renders a bare <img src>, so it cannot take a Picture.
	import returSepihak from '$lib/assets/work/alfamart-retur-sepihak.png?enhanced';
	import pickingPdt from '$lib/assets/work/alfamart-picking-pdt.png?enhanced';
	import soInput from '$lib/assets/work/alfamart-so-input.png?enhanced';

	let { data }: { data: PageData } = $props();
	// Derived, not destructured: SvelteKit reuses this component when navigating
	// between two posts, so a plain `const` would keep showing the first article.
	const post = $derived(data.post);
	let canvas = $state<HTMLCanvasElement>();
	let article = $state<HTMLElement>();
	let readingProgress = $state(0);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let scene: any, camera: any, renderer: any, particles: any;
	let mouse = $state({ x: 0, y: 0 });

	let modalOpen = $state(false);
	let modalSrc = $state('');
	let modalAlt = $state('');

	function openImageModal(src: string, alt: string) {
		modalSrc = src;
		modalAlt = alt;
		modalOpen = true;
	}

	function formatDate(dateString: string) {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
	}

	// Placeholder image URL - dynamic based on post slug
	const heroImage = $derived(
		post.slug === 'graduating-into-ai-shaped-job-market'
			? `https://placehold.co/1200x600/0736fe/white?text=Graduating+Into+AI`
			: post.slug === 'building-czmoney-offline-first'
				? `https://placehold.co/1200x600/0736fe/white?text=CZMoney`
				: post.slug === 'why-sveltekit-my-go-to'
					? `https://placehold.co/1200x600/0736fe/white?text=SvelteKit`
					: post.slug === 'building-warehouse-return-system-alfamart'
						? `https://placehold.co/1200x600/0736fe/white?text=Warehouse+Return+System`
						: post.slug === 'building-warehouse-picking-api-alfamart'
							? `https://placehold.co/1200x600/0736fe/white?text=Warehouse+Picking+API`
							: post.slug === 'building-stock-opname-pda-alfamart'
								? `https://placehold.co/1200x600/0736fe/white?text=Stock+Opname+PDA`
								: `https://placehold.co/1200x600/0736fe/white?text=TanyaBuah+ML`
	);

	onMount(() => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const gsap = (window as any).gsap;
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const ScrollTrigger = (window as any).ScrollTrigger;

		// Everything GSAP creates goes into a context scoped to this article, so a
		// single ctx.revert() below kills the tweens and their ScrollTriggers.
		// Without it, navigating between posts left triggers attached to detached
		// nodes, and they accumulated for the lifetime of the tab.
		let ctx: { revert: () => void } | null = null;

		// GSAP arrives from a CDN <script async>, so it may not be ready yet.
		// Skip the animations in that case, but still set up the background below.
		if (gsap && ScrollTrigger && article) {
			gsap.registerPlugin(ScrollTrigger);

			ctx = gsap.context(() => {
				// Hero title animation
				gsap.from('.post-title', {
					duration: 1.2,
					y: 120,
					opacity: 0,
					ease: 'power3.out',
					delay: 0.2
				});

				gsap.from('.post-meta', {
					duration: 1,
					y: 40,
					opacity: 0,
					ease: 'power3.out',
					delay: 0.5
				});

				gsap.from('.post-hero-image', {
					duration: 1,
					y: 60,
					opacity: 0,
					ease: 'power3.out',
					delay: 0.7
				});

				// Content sections animation
				gsap.from('.prose > *', {
					scrollTrigger: {
						trigger: '.prose',
						start: 'top 80%'
					},
					duration: 0.8,
					y: 40,
					opacity: 0,
					stagger: 0.1,
					ease: 'power3.out'
				});
			}, article);
		}

		// Reading progress. Long-form posts lost their only sense of position when
		// the scrollbar was hidden; this survives even where the bar is subtle.
		let progressFrame: number | null = null;
		function updateProgress() {
			progressFrame = null;
			const doc = document.documentElement;
			const scrollable = doc.scrollHeight - doc.clientHeight;
			readingProgress = scrollable > 0 ? Math.min(doc.scrollTop / scrollable, 1) : 0;
		}
		const onScroll = () => {
			if (progressFrame === null) {
				progressFrame = requestAnimationFrame(updateProgress);
			}
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		updateProgress();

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
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (progressFrame !== null) {
				cancelAnimationFrame(progressFrame);
			}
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
	title="{post.title} - Cornelius Yoga"
	description={post.description}
	path="/blog/{post.slug}"
	type="article"
	publishedDate={post.date}
/>

<WebGLBackground bind:canvas />

<div
	class="reading-progress"
	style="transform: scaleX({readingProgress})"
	role="progressbar"
	aria-label="Reading progress"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={Math.round(readingProgress * 100)}
></div>

<article bind:this={article} class="min-h-screen bg-white dark:bg-gray-950">
	<div class="mx-auto max-w-4xl px-6 py-32 md:px-12">
		<!-- Back to Blog (Top) -->
		<a
			href="/blog"
			class="mb-12 inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-[#0736fe] dark:text-gray-500"
		>
			<svg
				class="h-4 w-4"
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
			back to blog
		</a>

		<!-- Header -->
		<header class="mb-16">
			<h1 class="post-title mb-6 text-6xl font-bold tracking-tight lowercase md:text-8xl">
				{post.title}
			</h1>
			<div class="post-meta flex items-center gap-3 text-sm text-gray-500 dark:text-gray-500">
				<time datetime={post.date}>{formatDate(post.date)}</time>
				<span>·</span>
				<span>cornelius yoga</span>
				<span>·</span>
				<span>{post.readTime} read</span>
			</div>
		</header>

		<!-- Hero Image -->
		<div class="post-hero-image mb-16">
			<img
				src={heroImage}
				alt={post.title}
				class="w-full rounded-lg"
				loading="lazy"
				width="1200"
				height="600"
			/>
		</div>

		<!-- Content -->
		{#if post.slug === 'graduating-into-ai-shaped-job-market'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					on june 17, 2026, i passed yudisium and officially closed one chapter of my informatics
					engineering journey. the timing feels interesting: i am entering the job market at the
					same time ai tools are changing how people learn, build, and evaluate software work.
				</p>

				<h2>graduation feels less like a finish line now</h2>
				<p>
					graduating used to sound like a clean transition: finish university, send applications,
					get the first job, and start from there. the reality feels less linear. by the time i
					graduated, the baseline for technical work had already moved. code generation is faster,
					debugging help is more accessible, and writing a basic app is no longer a strong
					differentiator by itself. that does not make an informatics degree useless. it just means
					the degree has to be backed by judgment, ownership, and evidence that the work solves a
					real problem.
				</p>

				<p>
					i do not see ai as a shortcut that replaces learning. i see it as pressure to become more
					precise. if a tool can produce boilerplate, then the valuable part shifts toward
					understanding requirements, questioning assumptions, reading existing systems, validating
					output, and explaining trade-offs. those are harder to fake in an interview, and they are
					also the parts that separate a project demo from work that survives real users.
				</p>

				<h2>what university actually gave me</h2>
				<p>
					my coursework gave me the foundation: data structures, databases, web programming, and the
					habit of breaking problems down. being a teaching assistant made that foundation more
					concrete because i had to explain concepts to other students, not just pass my own
					assignments. explaining something repeatedly is humbling. it exposes whether you really
					understand the topic or only memorized the happy path.
				</p>

				<p>
					student organizations and competitions taught a different lesson. technical skill matters,
					but people, timing, communication, and follow-up decide whether an event or project
					actually works. leading FIT Competition 2024 and later supporting related activities made
					me more aware that execution is rarely clean. there are sponsors, judges, participants,
					committee divisions, deadlines, and last-minute constraints. that experience matters to me
					because software work also fails when coordination fails.
				</p>

				<h2>alfamart changed how i look at software</h2>
				<p>
					my internship at Alfamart Supply & Distribution changed my view of software from "build
					features" to "support operations." warehouse systems are not just screens and buttons.
					they carry workflows: stock opname, picking, supplier returns, barcode scanning, PDA
					usage, approval controls, multilingual users, legacy constraints, and transaction
					accuracy. when a system touches operational work, small details are not cosmetic. they
					shape whether users can finish their job correctly.
				</p>

				<p>
					that experience also made me more careful with claims. it is easy to write broad labels on
					a portfolio, but real systems force better questions: what is actually deployed, what is
					still ongoing, what security trade-off exists because of legacy constraints, what was
					tested, what was only manually verified, and what still needs improvement. i would rather
					describe the work accurately than overstate it and lose trust when someone asks for
					details.
				</p>

				<h2>where ai fits into my job search</h2>
				<p>
					ai makes the entry-level market more competitive because basic coding ability is easier to
					augment. that is the uncomfortable part. but it also clarifies what i should sell: not
					just "i can code," but "i can understand workflows, build backend logic, work with
					databases, communicate constraints, and keep improving the system after the first version
					works." for me, that points toward software roles related to backend engineering, internal
					tools, full-stack systems, system analysis, and digital operations.
				</p>

				<p>
					at the same time, i am not closing the door on management trainee or graduate development
					programs. my strongest evidence is still technical, but the pattern behind it is broader:
					i like understanding how systems operate, how people use tools, and how digital work
					connects to business execution. that is why i treat IT roles as my main track and MT
					programs as a selective track, especially when the program values operations, digital
					transformation, analytical thinking, and cross-functional coordination.
				</p>

				<h2>what i am trying to prove next</h2>
				<p>
					the next step is not to pretend i am already a senior engineer or a business leader. i am
					a fresh graduate with strong project evidence, real internship exposure, and a lot still
					to learn. what i can offer now is practical: i can learn fast, read systems carefully,
					translate messy workflows into structured implementation, and be honest about what is
					done, what is risky, and what should be improved next.
				</p>

				<p>
					graduating into an ai-shaped job market is not comfortable, but it is clarifying. the
					market is asking for more than syntax. it is asking for judgment, communication, and
					evidence. that is the bar i am trying to meet.
				</p>
			</div>
		{:else if post.slug === 'building-czmoney-offline-first'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					back in my first year of college, i started tracking every rupiah i spent in google
					sheets. simple, accessible, cross-platform—it worked. until it didn't.
				</p>

				<h2>the spreadsheet struggle</h2>
				<p>
					the setup was straightforward: one column for the month, rows for income, more rows for
					expenses, and a total at the bottom. worked great for january through march. but by
					december? i was scrolling endlessly, hunting for the right cell, losing track of where i
					was.
				</p>

				<p>
					i tried a horizontal layout—six months across, then six more below. better, but not by
					much. june and december still meant awkward scrolling and squinting at tiny cells on my
					phone. the breaking point came mid-month when i checked my balance and realized i was
					almost broke. again. the spreadsheet wasn't helping me stay aware; it was just recording
					my mistakes.
				</p>

				<p>
					that's when the idea hit: why not build an app? i had the time, the curiosity, and a real
					problem to solve. czmoney was born from that frustration.
				</p>

				<h2>starting simple, thinking big</h2>
				<p>
					the first version was bare-bones: authentication, basic crud operations, and a pwa setup
					so it could work offline. nothing fancy. but as i used it daily, i kept noticing friction
					points. syncing across devices was clunky. i wanted insights, not just data. i needed it
					to work seamlessly whether i had internet or not.
				</p>

				<p>
					so i kept iterating. over 600+ commits, czmoney evolved from a simple tracker into a
					full-stack progressive web app with features i genuinely needed:
				</p>

				<ul>
					<li>
						<strong>offline-first architecture</strong> with indexeddb—transactions save locally first,
						sync when online
					</li>
					<li>
						<strong>ai-powered insights</strong> using google gemini 2.5 flash—monthly summaries, spending
						patterns, budget alerts
					</li>
					<li>
						<strong>real-time sync</strong> via supabase realtime—changes reflect instantly across devices
					</li>
					<li>
						<strong>smart categorization</strong>—auto-categorizes expenses based on description
						patterns
					</li>
					<li>
						<strong>comprehensive security</strong>—rate limiting with upstash redis, input
						validation, xss protection
					</li>
				</ul>

				<h2>system architecture</h2>
				<p>
					the architecture follows a layered approach with clear separation between client state,
					application logic, and external services. the client layer handles ui rendering and
					offline persistence, while the application layer manages synchronization and real-time
					updates. api routes provide a security boundary with authentication and rate limiting
					before reaching external services.
				</p>

				<div class="my-12 overflow-x-auto">
					<button
						onclick={() =>
							openImageModal('/diagrams/czmoney-architecture.svg', 'CZMoney System Architecture')}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
					>
						<img
							src="/diagrams/czmoney-architecture.svg"
							alt="CZMoney System Architecture"
							class="mx-auto h-auto w-full rounded-lg bg-white p-8 shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
						/>
					</button>
				</div>

				<h2>offline-first data flow</h2>
				<p>
					when users create transactions offline, the system immediately saves to indexeddb and
					updates the ui optimistically. once connectivity returns, the sync service processes the
					queue with idempotency guarantees to prevent duplicates. supabase realtime broadcasts
					changes across all connected clients, ensuring consistency without manual refreshes.
				</p>

				<div class="my-12 overflow-x-auto">
					<button
						onclick={() =>
							openImageModal('/diagrams/czmoney-dataflow.svg', 'CZMoney Offline-First Data Flow')}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
					>
						<img
							src="/diagrams/czmoney-dataflow.svg"
							alt="CZMoney Offline-First Data Flow"
							class="mx-auto h-auto w-full rounded-lg bg-white p-8 shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
						/>
					</button>
				</div>

				<h2>the technical journey</h2>
				<p>
					building czmoney taught me more than any tutorial ever could. here are the key challenges
					i tackled:
				</p>

				<h3>1. offline-first is harder than it sounds</h3>
				<p>
					making an app work offline isn't just about caching. it's about handling conflicts,
					managing sync queues, and ensuring data consistency. i implemented an optimistic ui
					pattern where changes appear instantly, then sync in the background. if something fails,
					it rolls back gracefully.
				</p>

				<pre><code class="language-typescript"
						>{`// Simplified sync queue logic
const syncQueue = {
  pending: [],
  async process() {
    while (this.pending.length > 0) {
      const transaction = this.pending[0];
      try {
        await api.sync(transaction);
        this.pending.shift(); // Remove on success
      } catch (error) {
        if (error.status === 409) {
          // Handle conflict
          await this.resolveConflict(transaction);
        } else {
          break; // Retry later
        }
      }
    }
  }
};`}</code
					></pre>

				<h3>2. ai integration without breaking the bank</h3>
				<p>
					i wanted ai-powered insights, but the project budget was tight. then i discovered google's
					student program—free gemini 2.5 flash for a year. perfect timing. the api was fast, the
					streaming responses made the ux feel snappy, and i didn't have to worry about costs piling
					up. i added rate limiting (3 requests per minute for ai endpoints) to keep things
					reasonable, but honestly, the free tier was more than enough for my needs.
				</p>

				<h3>3. security from day one</h3>
				<p>
					as a personal project, it's tempting to skip security. i treated the app as a real
					deployment and implemented:
				</p>

				<ul>
					<li>multi-tier rate limiting (10 req/10s standard, 3 req/min for ai)</li>
					<li>input validation with zod schemas</li>
					<li>xss protection using dompurify</li>
					<li>row-level security in supabase</li>
					<li>csrf protection and secure headers</li>
				</ul>

				<h3>4. performance obsession</h3>
				<p>
					i didn't want czmoney to feel like a throwaway portfolio project, so i focused on
					perceived performance:
				</p>

				<ul>
					<li>skeleton loaders instead of spinners</li>
					<li>debounced search (300ms delay)</li>
					<li>lazy-loaded components</li>
					<li>prefetch navigation on hover</li>
					<li>optimistic ui updates</li>
				</ul>

				<p>
					the result? the app feels instant, even on slow connections. users see their changes
					immediately, and syncing happens invisibly in the background.
				</p>

				<h2>lessons learned</h2>

				<h3>start with a real problem</h3>
				<p>
					czmoney wasn't built to pad my resume. it solved my actual problem. that kept me motivated
					through repeated iterations and debugging sessions. when you're solving your own pain
					point, you naturally build something useful.
				</p>

				<h3>iterate based on usage</h3>
				<p>
					the best features came from using the app daily. the ai insights? added after manually
					analyzing my spending for the third time. the smart categorization? born from typing
					"makan" for the hundredth time. real usage reveals real needs.
				</p>

				<h3>deployment discipline means thinking ahead</h3>
				<p>
					i could've skipped rate limiting, proper error handling, and security measures. but
					building those parts from the start taught me how deployed systems actually work. it's the
					difference between a portfolio piece and something you'd actually deploy.
				</p>

				<h3>documentation matters</h3>
				<p>
					i wrote comprehensive readme documentation not just for others, but for future me. six
					months later, i can still understand why i made certain architectural decisions. good docs
					are a gift to your future self.
				</p>

				<h2>the stack</h2>
				<p>here's what powers czmoney:</p>

				<ul>
					<li><strong>frontend:</strong> sveltekit 5, typescript, tailwindcss 4, apexcharts</li>
					<li>
						<strong>backend:</strong> supabase (postgresql), restful api with auth middleware
					</li>
					<li>
						<strong>ai:</strong> google gemini 2.5 flash with streaming responses
					</li>
					<li>
						<strong>caching:</strong> upstash redis for rate limiting
					</li>
					<li>
						<strong>deployment:</strong> vercel
					</li>
					<li>
						<strong>offline:</strong> indexeddb, service workers, background sync
					</li>
				</ul>

				<h2>what's next</h2>
				<p>
					czmoney is live at <a
						href="https://czmoney.vercel.app"
						target="_blank"
						rel="noopener noreferrer">czmoney.vercel.app</a
					>. i use it every day, and it's saved me from more "wait, where did my money go?" moments
					than i can count.
				</p>

				<p>
					but i'm not done. upcoming features include budget forecasting, recurring transaction
					support, and multi-currency handling. the codebase is on
					<a href="https://github.com/CZY774/czmoney" target="_blank" rel="noopener noreferrer"
						>github</a
					>
					if you want to dive deeper.
				</p>

				<h2>final thoughts</h2>
				<p>
					building czmoney taught me that the best projects come from scratching your own itch. it's
					not about using the trendiest tech or building something massive. it's about solving a
					real problem well, iterating based on feedback (even if that feedback is just you using
					it), and caring enough to handle the operational details that make an app usable after
					deployment.
				</p>

				<p>
					from a frustrated spreadsheet user to shipping a full-stack pwa—that's the journey. and
					honestly? i'm just getting started.
				</p>
			</div>
		{:else if post.slug === 'why-sveltekit-my-go-to'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					after experimenting with a dozen frameworks during college, i found one that consistently
					delivered the best developer experience. here's why sveltekit became my default choice for
					fullstack development.
				</p>

				<h2>the framework exploration phase</h2>

				<p>
					in my third year of college, i started systematically testing different frameworks and
					stacks. react, vue, svelte, next.js, springboot, express, django, jetpack compose—each
					with their own philosophies and trade-offs. i wasn't looking for the most popular or the
					most hyped. i was looking for what actually made me productive.
				</p>

				<p>
					svelte stood out immediately. not because of its ecosystem—react dominates there. not
					because of its community size—vue has more resources. but because of something more
					fundamental: it removed friction from the development process.
				</p>

				<h2>what makes sveltekit different</h2>

				<p>
					the first thing you notice is the simplicity. no jsx/tsx mixing concerns. no virtual dom
					overhead. no complex state management boilerplate. just clean separation of html, css, and
					javascript with reactive primitives built in.
				</p>

				<pre><code
						>// React approach
const [count, setCount] = useState(0);

function increment() &#123;
  setCount(count + 1);
&#125;

// Svelte approach
let count = $state(0);

function increment() &#123;
  count++;
&#125;</code
					></pre>

				<p>
					this isn't just syntactic sugar. it's a fundamental difference in how you think about
					reactivity. svelte compiles to vanilla javascript, eliminating the runtime overhead of
					virtual dom diffing. the result? smaller bundles and faster runtime performance by
					default.
				</p>

				<h2>fullstack capabilities out of the box</h2>

				<p>
					sveltekit extends this philosophy to fullstack development. file-based routing,
					server-side rendering, api routes, form actions, and load functions—all integrated without
					configuration hell.
				</p>

				<p>
					when i built czmoney, i needed server-side authentication, api endpoints for supabase
					integration, and optimistic ui updates. sveltekit's form actions and load functions made
					this straightforward. no separate backend setup. no api route configuration. just
					+page.server.ts files that handle both data loading and mutations.
				</p>

				<h2>technical advantages in practice</h2>

				<p>here's what matters after deployment:</p>

				<ul>
					<li>
						<strong>smaller bundle sizes</strong> - no runtime framework overhead. czmoney's initial
						bundle is 40% smaller than equivalent react apps
					</li>
					<li>
						<strong>built-in transitions</strong> - no framer-motion or react-spring needed. native transition
						directives handle 90% of animation needs
					</li>
					<li>
						<strong>scoped styles by default</strong> - no css-in-js libraries. styles are scoped to
						components automatically
					</li>
					<li>
						<strong>typescript integration</strong> - first-class support with automatic type generation
						for load functions and form actions
					</li>
					<li>
						<strong>progressive enhancement</strong> - forms work without javascript. critical for accessibility
						and resilience
					</li>
				</ul>

				<h2>real-world performance impact</h2>

				<p>
					in czmoney, i implemented optimistic ui updates for transaction creation. with sveltekit's
					reactive stores and form actions, the entire flow—client update, server validation,
					database write, rollback on error—took under 100 lines of code.
				</p>

				<p>
					the equivalent implementation in next.js would require react query or swr, custom hooks
					for optimistic updates, and careful state synchronization. sveltekit's stores and
					invalidation system handle this natively.
				</p>

				<h2>the ecosystem trade-off</h2>

				<p>
					yes, svelte's ecosystem is smaller. fewer third-party libraries. fewer stack overflow
					answers. but this hasn't been a limitation in practice.
				</p>

				<p>
					the framework's simplicity means you rarely need external libraries. built-in transitions,
					stores, and context api cover most use cases. when you do need something specific, the
					official documentation and discord community are responsive and helpful.
				</p>

				<p>
					more importantly, a smaller community means less churn. no weekly "you're doing it wrong"
					blog posts. no paradigm shifts every quarter. just stable, well-documented patterns that
					work.
				</p>

				<h2>why it matters after deployment</h2>

				<p>
					choosing a framework isn't about popularity or job market trends. it's about what lets you
					ship quality software efficiently.
				</p>

				<p>
					sveltekit delivers on this. faster development cycles. smaller bundles. better
					performance. less boilerplate. these aren't abstract benefits—they translate directly to
					better user experience and faster iteration speed.
				</p>

				<p>
					for personal projects and deployed applications alike, sveltekit has proven to be the most
					pragmatic choice. not because it's trendy, but because it consistently gets out of the way
					and lets me focus on solving actual problems.
				</p>
			</div>
		{:else if post.slug === 'building-tanyabuah-mobile-ml'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					deploying machine learning models to mobile devices requires more than just training
					accuracy. here's how i built an educational android app that detects 21 types of fruit
					with 96% accuracy while running smoothly on mid-range devices.
				</p>

				<h2>the problem space</h2>

				<p>
					during my final year research project, i identified a gap in educational technology for
					elementary students. traditional methods of teaching fruit recognition—picture books and
					flashcards—lacked the interactivity that digital-native children expect. meanwhile, most
					educational apps were either too simple (static images) or too complex (requiring constant
					internet connectivity).
				</p>

				<p>
					the challenge was clear: build a mobile app that could recognize fruit in real-time,
					offline, on devices that elementary schools and parents could actually afford. this meant
					optimizing for constraints that academic papers often ignore—battery life, storage space,
					inference speed, and user experience for 7-year-olds.
				</p>

				<h2>architecture decisions</h2>

				<p>
					the first critical decision was choosing the right model architecture. i evaluated three
					candidates: resnet50, efficientnet-b0, and mobilenetv2. while resnet and efficientnet
					offered higher theoretical accuracy, mobilenetv2 provided the optimal balance for mobile
					deployment.
				</p>

				<p>here's why mobilenetv2 won:</p>

				<ul>
					<li>
						<strong>model size</strong> - 3.5mb after int8 quantization vs. 25mb+ for alternatives
					</li>
					<li>
						<strong>inference speed</strong> - 500ms per frame on mid-range android devices
					</li>
					<li>
						<strong>accuracy trade-off</strong> - 96.28% validation accuracy, only 2-3% lower than heavier
						models
					</li>
					<li>
						<strong>tensorflow lite support</strong> - first-class optimization for mobile deployment
					</li>
					<li>
						<strong>depthwise separable convolutions</strong> - reduced computational overhead without
						sacrificing feature extraction quality
					</li>
				</ul>

				<p>
					for an educational app where response time directly impacts user engagement, the 2-3%
					accuracy trade-off was worth the 5x speed improvement and 7x size reduction.
				</p>

				<h2>system architecture overview</h2>

				<p>
					the complete pipeline from dataset to android deployment involves multiple stages, each
					with specific optimization decisions. the architecture prioritizes mobile constraints at
					every stage—from dataset augmentation strategies to quantization for deployment. each
					decision trades theoretical accuracy for practical usability on resource-constrained
					devices.
				</p>

				<div class="my-12 overflow-x-auto">
					<button
						onclick={() =>
							openImageModal(
								'/diagrams/tanyabuah-pipeline.svg',
								'TanyaBuah ML Pipeline Architecture'
							)}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
					>
						<img
							src="/diagrams/tanyabuah-pipeline.svg"
							alt="TanyaBuah ML Pipeline Architecture"
							class="mx-auto h-auto w-full rounded-lg bg-white p-8 shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
						/>
					</button>
				</div>

				<p>
					the data pipeline begins with 126k images split 80/20 for training and validation.
					training data flows through imagedatagenerator with rotation, shift, zoom, and brightness
					augmentation, while validation data receives only normalization to [-1, 1] range. both
					streams feed into the mobilenetv2 base model with frozen imagenet weights, followed by
					global average pooling, batch normalization, and two dense layers (512 and 256 neurons)
					with dropout regularization before the final 21-class softmax output.
				</p>

				<p>
					training employs adam optimizer with gradient clipping and multiple callbacks—early
					stopping, learning rate reduction, model checkpointing, and tensorboard logging. after
					initial training converges at 27 epochs, fine-tuning unfreezes the last 30 mobilenetv2
					layers with reduced learning rate for additional refinement. the resulting 14mb keras
					model undergoes int8 quantization using a representative dataset, compressing to 3.5mb
					(75% reduction) while maintaining 96.28% validation accuracy.
				</p>

				<p>
					deployment to android integrates the tflite model with camerax for real-time capture,
					preprocessing (resize + normalize), and inference running at ~500ms per frame. predictions
					exceeding 70% confidence threshold trigger ui display via jetpack compose, completing the
					end-to-end pipeline from raw camera input to educational content delivery.
				</p>

				<h2>dataset engineering</h2>

				<p>
					model performance starts with data quality. i curated a dataset of 126,219 images across
					21 fruit classes—apples, bananas, mangoes, dragon fruit, and 17 others common in
					indonesia.
				</p>

				<p>
					the dataset distribution was intentionally imbalanced to reflect real-world usage. apples
					(22,529 images) and pears (16,623 images) received more samples because they have higher
					visual variance—different colors, sizes, and varieties. meanwhile, durian (1,026 images)
					needed fewer samples due to its distinctive spiky texture that's easy to recognize.
				</p>

				<p>key dataset decisions:</p>

				<ul>
					<li>
						<strong>80/20 train-validation split</strong> - 100,920 training images, 25,299 validation
						images
					</li>
					<li>
						<strong>augmentation strategy</strong> - rotation, brightness adjustment, horizontal flip.
						deliberately avoided vertical flip since fruit orientation matters
					</li>
					<li>
						<strong>preprocessing pipeline</strong> - resize to 224x224, normalize pixels to [-1, 1]
						range
					</li>
					<li>
						<strong>class weighting</strong> - applied inverse frequency weighting to prevent model bias
						toward overrepresented classes
					</li>
				</ul>

				<h2>training and optimization</h2>

				<p>
					training took 27 epochs with early stopping based on validation loss. the model converged
					smoothly—training accuracy increased from 62.93% (epoch 1) to 95.65% (epoch 27), while
					validation accuracy peaked at 96.28% on epoch 26.
				</p>

				<p>
					the minimal gap between training and validation accuracy (95.65% vs 96.28%) indicated good
					generalization without overfitting. top-3 accuracy reached 99.14%, meaning the correct
					fruit appeared in the top 3 predictions 99% of the time—critical for building user
					confidence even when the top prediction isn't perfect.
				</p>

				<p>
					post-training optimization involved int8 quantization, which reduced model size from 14mb
					to 3.5mb (75% reduction) with only 0.3% accuracy loss. this compression was essential for
					app distribution—users won't download a 50mb+ app for a simple educational tool.
				</p>

				<h2>mobile implementation challenges</h2>

				<p>
					deploying the model to android revealed constraints that don't show up in jupyter
					notebooks. the app needed to handle camera permissions, real-time inference, ui
					responsiveness, and battery efficiency simultaneously.
				</p>

				<p>technical implementation stack:</p>

				<ul>
					<li>
						<strong>jetpack compose</strong> - modern declarative ui for building child-friendly interfaces
					</li>
					<li>
						<strong>camerax</strong> - consistent camera api across android versions and manufacturers
					</li>
					<li>
						<strong>tensorflow lite interpreter</strong> - optimized ml runtime for mobile devices
					</li>
					<li>
						<strong>kotlin coroutines</strong> - non-blocking inference to prevent ui freezing
					</li>
				</ul>

				<p>
					the inference pipeline runs on a background thread with 500ms throttling to prevent
					excessive battery drain. when confidence score exceeds 70%, the app displays a modal with
					the fruit name, confidence percentage, and educational content (vitamin content, fun
					facts, health benefits).
				</p>

				<h2>real-world validation</h2>

				<p>
					lab accuracy means nothing if the app fails in actual use. i conducted field testing at
					two retail locations—midifresh alfa tower and aeon mall alam sutera—to validate
					performance under real lighting conditions and fruit variations.
				</p>

				<p>results from 16 fruit types tested:</p>

				<ul>
					<li>
						<strong>perfect detection (100%)</strong> - banana, pear, pineapple, melon, salak. distinctive
						textures and shapes
					</li>
					<li>
						<strong>high confidence (95-99%)</strong> - orange (97%), strawberry (98%), durian (98%),
						tomato (97%)
					</li>
					<li>
						<strong>moderate confidence (78-90%)</strong> - mango (78%), papaya (78%), avocado (80%),
						apple (82%)
					</li>
				</ul>

				<p>
					the lower scores for mango, papaya, and avocado revealed an important limitation: smooth,
					reflective surfaces with similar green-to-orange gradients confused the model. this makes
					sense—even humans struggle to distinguish unripe mango from avocado at a glance.
				</p>

				<p>
					viewpoint sensitivity was another discovery. detection accuracy dropped significantly when
					photographing fruit from the side rather than top-down. this is a known challenge in
					computer vision—viewpoint invariance requires either multi-view training data or 3d
					augmentation techniques.
				</p>

				<h2>designing for children</h2>

				<p>
					technical performance is only half the equation. the app needed to be usable by
					7-year-olds with minimal reading ability and short attention spans.
				</p>

				<p>ux decisions based on child development research:</p>

				<ul>
					<li>
						<strong>single-screen interface</strong> - no complex navigation. camera preview fills the
						entire screen
					</li>
					<li>
						<strong>instant feedback</strong> - detection results appear within 500ms to maintain engagement
					</li>
					<li>
						<strong>large fonts (18sp+)</strong> - readable without squinting on small screens
					</li>
					<li>
						<strong>high contrast colors</strong> - bright, saturated colors that appeal to children
					</li>
					<li>
						<strong>auto-hide modals</strong> - result cards disappear after 3 seconds to prevent confusion
					</li>
					<li>
						<strong>fun facts</strong> - "apples float in water because they contain air!" keeps learning
						playful
					</li>
				</ul>

				<p>
					user acceptance testing with 14 second-grade students at sd kristen 04 eben haezer
					salatiga validated these decisions. 100% found the app enjoyable, 92.8% found it easy to
					use, and 100% said they learned fruit names and benefits. more importantly, observing
					children use the app revealed unexpected behaviors—they got excited when detecting manggis
					(mangosteen) after learning it's called "queen of fruits," and associated pineapple
					texture with spongebob squarepants.
				</p>

				<h2>intellectual property protection</h2>

				<p>
					beyond technical implementation, i registered the app with indonesia's directorate general
					of intellectual property (hki). this wasn't just bureaucratic paperwork—it demonstrated
					understanding that software is intellectual property with commercial potential.
				</p>

				<p>
					the hki registration process required comprehensive documentation: technical architecture,
					source code samples, user manual, and copyright transfer agreements. completing this
					process taught me how to position software as a product, not just a project.
				</p>

				<h2>lessons learned</h2>

				<p>
					building mobile ml systems requires different thinking than academic research or web
					applications. here's what mattered most:
				</p>

				<ul>
					<li>
						<strong>constraints drive architecture</strong> - mobilenetv2 wasn't the most accurate model,
						but it was the right model for the constraints
					</li>
					<li>
						<strong>quantization is non-negotiable</strong> - 75% size reduction with minimal accuracy
						loss makes deployment feasible
					</li>
					<li>
						<strong>field testing reveals truth</strong> - lab accuracy doesn't predict real-world performance
						under varied lighting and viewpoints
					</li>
					<li>
						<strong>ux matters as much as accuracy</strong> - 96% accuracy means nothing if children
						can't figure out how to use the app
					</li>
					<li>
						<strong>domain knowledge is critical</strong> - understanding child cognitive development
						shaped every design decision
					</li>
				</ul>

				<h2>future improvements</h2>

				<p>
					if i were to iterate on this project, three areas would get priority. first, multi-view
					training with 3d augmentation to handle viewpoint variance. second, implementing
					efficientformer architecture which recent research shows achieves mobilenet-level speed
					with higher accuracy. third, adding voice feedback for pre-readers and gamification
					elements (point systems, achievement badges) to increase long-term engagement.
				</p>

				<p>
					the technical foundation is solid. the model generalizes well, the app runs smoothly, and
					users find it valuable. these improvements would push it from "functional educational
					tool" toward a more polished learning product.
				</p>

				<h2>why this matters</h2>

				<p>
					this project taught me that building ml systems isn't just about maximizing accuracy
					metrics. it's about understanding constraints, making informed trade-offs, validating with
					real users, and shipping software that actually works in the real world.
				</p>

				<p>
					the gap between "96% validation accuracy" and "children successfully learning fruit names"
					is filled with engineering decisions that academic papers rarely discuss. that's the work
					that matters.
				</p>
			</div>
		{:else if post.slug === 'building-warehouse-return-system-alfamart'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					during my internship at alfamart supply & distribution, i was assigned to replace a legacy
					visual basic pdt application used by warehouse operators to process supplier returns. what
					followed was six months of building a flask backend that had to handle real operational
					constraints: concurrent barcode scanning, credential re-entry before finalization, offline
					device sync, and a database migration from oracle to postgresql.
				</p>

				<h2>the problem with the legacy system</h2>
				<p>
					the existing vb application was tightly coupled to windows ce pdt devices and an oracle
					database. it had no web interface, no audit trail, and no way to handle the two distinct
					return workflows the business needed: invoice-backed returns where operators scan items
					against a purchase invoice, and unilateral returns where operators retrieve existing
					pending documents by supplier and license plate. the business wanted a web-based
					replacement that could run on modern android pda devices with barcode scanners, support
					multilingual operators, and require operators to re-enter their credentials before any
					return batch was finalized.
				</p>

				<p>
					i was responsible for the entire backend. a teammate handled the html/css/js templates and
					the internationalization pipeline. the split was clean: backend api contracts were mine,
					presentation layer was theirs.
				</p>

				<div class="my-12">
					<button
						onclick={() =>
							openImageModal(returSepihak.img.src, 'Unilateral return pickup screen on the PDT')}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
						aria-label="Enlarge: unilateral return pickup screen on the PDT"
					>
						<enhanced:img
							src={returSepihak}
							alt="Unilateral return pickup screen on the PDT"
							class="mx-auto h-auto w-full rounded-lg shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
							sizes="(min-width: 1024px) 896px, 100vw"
						/>
					</button>
				</div>

				<h2>architecture overview</h2>
				<p>
					the backend is a flask 3.x application organized into nine blueprints: authentication, two
					return flow handlers, list-of-value endpoints for supplier and item lookups, barcode
					scanning, offline sync, and audit logging. the application uses the factory pattern so the
					app instance is created at runtime, which made it straightforward to configure gunicorn
					workers correctly.
				</p>

				<div
					class="my-12 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
				>
					<pre class="overflow-x-auto text-sm"><code
							>graph TD
    A[PDA Device / Browser] -->|HTTPS| B[Gunicorn WSGI]
    B --> C[Flask App Factory]
    C --> D[Auth Blueprint]
    C --> E[Return Flow A: Invoice-Backed]
    C --> F[Return Flow B: Unilateral]
    C --> G[LOV Endpoints]
    C --> H[Barcode Scan + Rate Limit]
    C --> I[Offline Sync]
    D --> J[(PostgreSQL)]
    E --> J
    F --> J
    G --> J
    H --> J
    H --> K[(Redis)]
    I --> J
    D --> K
    J --> L[Oracle Legacy Tables via psycopg3]</code
						></pre>
				</div>

				<p>
					postgresql is the primary database using psycopg3 with a synchronous connection pool. the
					pool is initialized in the application factory and reinitialized in gunicorn's
					<code>post_fork</code> hook. this is not optional: psycopg3's sync pool opens connections in
					the master process, and if workers inherit those connections after forking, they share broken
					socket state. the post-fork hook closes and recreates the pool in each worker so every worker
					has its own clean connections.
				</p>

				<h2>the finalization confirmation flow</h2>
				<p>
					the most operationally critical feature was the finalization step. when an operator
					finishes scanning a batch of return items, finalizing it is not a single tap. the operator
					has to enter their username and password again before the batch is committed. it is worth
					being precise about what this is and what it is not. this is a confirmation step, not a
					separation of duties control. the same operator who scanned the batch can confirm it with
					their own credentials, and nobody with higher authority is required to sign off. it is the
					credential equivalent of an "are you sure" dialog, chosen over a plain confirmation modal
					because it forces a deliberate pause on an action that cannot be undone.
				</p>

				<div
					class="my-12 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
				>
					<pre class="overflow-x-auto text-sm"><code
							>sequenceDiagram
    participant Op as Operator
    participant App as Flask Backend
    participant DB as PostgreSQL
    participant Redis

    Op->>App: POST /finalize/request (session token)
    App->>Redis: check rate limit (5/min)
    Redis-->>App: allowed
    App->>DB: validate batch completeness
    DB-->>App: all items scanned
    App-->>Op: 200 OK, awaiting confirmation

    Op->>App: POST /finalize/confirm (re-entered credentials)
    App->>Redis: check rate limit (5/min)
    Redis-->>App: allowed
    App->>DB: verify credentials
    DB-->>App: valid
    App->>DB: BEGIN TRANSACTION
    App->>DB: update batch status = finalized
    App->>DB: write audit log entry
    App->>DB: COMMIT
    DB-->>App: success
    App-->>Op: 200 OK, batch finalized</code
						></pre>
				</div>

				<p>
					the finalization endpoint is rate-limited to five attempts per minute using flask-limiter
					with a redis backend. csrf protection via flask-wtf uses the x-csrftoken header pattern
					for xhr requests. all scan inputs are sanitized with bleach before being written to the
					database. every auth event and state change is written to rotating json audit log files
					using python's rotatingfilehandler.
				</p>

				<h2>atomic sequential document numbers</h2>
				<p>
					each finalized return batch needs a unique sequential document number, generated daily and
					reset each day. the naive approach of select max + insert breaks under concurrent requests
					because two workers can read the same max value simultaneously. i solved this with a
					dedicated sequence table and postgresql's <code>on conflict do update</code> pattern:
				</p>

				<pre><code class="language-sql"
						>{`-- sequence table: (date TEXT, last_val INT, PRIMARY KEY(date))
INSERT INTO doc_sequence (date, last_val)
VALUES (%(today)s, 1)
ON CONFLICT (date)
DO UPDATE SET last_val = doc_sequence.last_val + 1
RETURNING last_val;`}</code
					></pre>

				<p>
					the sequence increment and the batch header insert happen inside the same transaction, so
					if the header insert fails, the sequence increment rolls back. no gaps, no duplicates, no
					race conditions.
				</p>

				<h2>idempotent offline sync</h2>
				<p>
					pda devices in a warehouse lose connectivity regularly. operators scan items while
					offline, and the app queues those scans locally. when connectivity returns, the device
					replays the queue to the backend's <code>/sync/push</code> endpoint. the problem is that a
					device might replay the same scan twice if the first request timed out before the server responded.
				</p>

				<div
					class="my-12 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
				>
					<pre class="overflow-x-auto text-sm"><code
							>sequenceDiagram
    participant Device
    participant App as Flask /sync/push
    participant DB as PostgreSQL

    Device->>App: POST /sync/push [scan_key, plu, qty, ...]
    loop for each scan
        App->>App: compute SHA-256(session_token + plu + trunc(ts, minute))
        App->>DB: SELECT 1 FROM dedup_log WHERE key = %(key)s
        alt key not seen
            DB-->>App: no row
            App->>DB: INSERT scan + INSERT dedup_log key
            App-->>Device: accepted
        else key already processed
            DB-->>App: row exists
            App-->>Device: skipped (idempotent)
        end
    end</code
						></pre>
				</div>

				<p>
					the deduplication key is a sha-256 hash of the session token, the plu code, and the
					timestamp truncated to the minute. truncating to the minute means a scan replayed within
					the same minute window is treated as a duplicate. this is intentional: device clocks
					drift, and we cannot trust sub-minute precision. first-write-wins is the correct
					resolution strategy here because the operator physically scanned the item once.
				</p>

				<h2>oracle to postgresql migration</h2>
				<p>
					the legacy hr and master data tables were in oracle. migrating them to postgresql was not
					just a data dump. oracle uses <code>:name</code> bind parameter syntax; psycopg3 uses
					<code>%(name)s</code>. every query touching legacy tables had to be refactored. oracle's
					<code>nvl()</code> becomes <code>coalesce()</code>. oracle's
					<code>rownum</code> becomes <code>limit</code>. date arithmetic differs. i went through
					twelve tables and refactored every query systematically, testing each against the
					postgresql schema before moving on.
				</p>

				<p>
					one constraint i inherited was the credential handling of the legacy oracle system. the
					business required behavioral parity during the transition period, so i kept the existing
					validation logic rather than changing it mid-migration, and documented hardening it as
					explicit technical debt for the next phase.
				</p>

				<h2>containerization and integration testing</h2>
				<p>
					the application is containerized with docker and docker-compose, orchestrating the
					flask/gunicorn service and a redis service. redis uses two separate database indices: one
					for session storage and one for rate limiting, so a rate limit flush does not affect
					active sessions.
				</p>

				<p>
					i wrote five integration test scripts using the requests library, totaling around 1,900
					lines. they cover the full workflows: login with locale switching, list-of-value
					endpoints, draft management, and both finalization flows including the credential
					confirmation step. these are manual scripts that hit live endpoints with session cookies,
					not automated unit tests with a ci runner. they were sufficient for validating the api
					contracts during development, but proper pytest fixtures with a test database are the
					obvious next step.
				</p>

				<h2>current status and what comes next</h2>
				<p>
					the backend implementation is complete and the project is currently in pre-qa stage. the
					frontend, built by a teammate, is integrated and functional. the system is not yet in
					production.
				</p>

				<p>
					the things i would address before calling this production-ready: harden credential
					storage, add pytest-based unit tests for the business logic layer, set up a ci pipeline to
					run those tests on every push, and write a proper readme since the current one is empty.
					the security middleware for rate limiting and csrf is active, which is better than the
					picking system i also worked on during the same internship.
				</p>

				<h2>what this internship taught me about building for operations</h2>
				<p>
					warehouse software is not forgiving. when an operator scans a barcode and the system
					returns an error, they do not file a bug report. they call someone, work around it, or
					stop using the system. the credential confirmation exists because a finalized return batch
					triggers downstream financial processes and cannot be reversed from the app. the
					idempotent sync exists because connectivity is unreliable and replaying a scan twice would
					corrupt inventory counts. these are not edge cases. they are the normal operating
					conditions.
				</p>

				<p>
					building for that environment forced me to think about correctness before features. the
					atomic sequence generation, the deduplication log, the audit trail, the rate limiting on
					the finalization endpoint: none of these are visible to the user. they are the parts that
					make the system trustworthy enough to use in a real warehouse. that is the lesson i am
					taking forward.
				</p>
			</div>
		{:else if post.slug === 'building-warehouse-picking-api-alfamart'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					one of the projects i worked on at alfamart supply & distribution was a flask rest api for
					warehouse picking management, part of the same program that replaced legacy visual basic
					and oracle systems with flask and postgresql. i built it with a team. this is a case study
					on what i built, what the team built, and why i am careful about the number people usually
					reach for when they describe how much of a codebase is theirs.
				</p>

				<h2>what the system does</h2>
				<p>
					the picking management system serves two clients: a mobile app for warehouse pickers who
					scan items and confirm quantities, and a desktop app for supervisors who monitor real-time
					picking progress across zones. the backend handles picking sessions, barcode validation,
					plu lookups, gateway synchronization with multiple distribution centers, and supervisor
					dashboard data.
				</p>

				<p>
					the codebase is approximately 16,000 lines of python, organized with flask blueprints
					separating the mobile api under <code>/api/mobile</code> and the desktop supervisor
					dashboard under <code>/api/web</code>. it was built by a team, and by commit count i am
					the largest contributor. that number carries a caveat that i give in full at the end of
					this post, because commit count is a weak proxy for how work is actually divided.
				</p>

				<h2>what i actually built</h2>
				<p>
					being precise about contribution matters here. this was a team effort on a migration, not
					a solo build, so rather than quoting a percentage i would rather name the parts i can
					point at directly. the three areas where i did substantive work were barcode and plu
					endpoint development, gateway integration refactoring, and the password hashing
					improvement.
				</p>

				<h3>barcode and plu endpoints</h3>
				<p>
					i developed several api endpoints for item management in the mobile picking flow. the most
					used were barcode validation, which checks whether a scanned barcode corresponds to a
					valid item in the current picking session, and plu lookup, which retrieves item details by
					plu code. these endpoints are called on every scan, so they needed to be fast and return
					consistent error responses that the mobile app could handle gracefully.
				</p>

				<pre><code class="language-python"
						>{`# simplified plu lookup endpoint
@mobile_bp.route('/api/mobile/plu/<barcode>', methods=['GET'])
@login_required
def get_plu_by_barcode(barcode):
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT plu, nama_barang, satuan FROM master_barang WHERE barcode = %s",
                (barcode,)
            )
            row = cur.fetchone()
            if not row:
                return jsonify({'error': 'barcode not found'}), 404
            return jsonify({'plu': row[0], 'nama': row[1], 'satuan': row[2]})
    finally:
        conn.close()`}</code
					></pre>

				<h3>gateway integration</h3>
				<p>
					the system needed to synchronize master data and transactions between multiple
					distribution centers through a centralized gateway api. i refactored several modules to
					use this gateway pattern instead of direct database connections. the gateway uses bearer
					token authentication and returns data that the backend then writes to the local postgresql
					database using psycopg2's <code>execute_batch</code> for batch inserts.
				</p>

				<div
					class="my-12 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
				>
					<pre class="overflow-x-auto text-sm"><code
							>graph LR
    A[Flask Backend] -->|Bearer Token| B[Central Gateway API]
    B -->|Master Data| A
    B -->|Transaction Sync| A
    A -->|execute_batch| C[(PostgreSQL)]
    A -->|Mobile API| D[Picker Mobile App]
    A -->|Web API| E[Supervisor Desktop]

    subgraph Distribution Centers
        DC1[DC Type 1]
        DC2[DC Type 2]
        DC3[DC Type 3-7]
    end

    B --- DC1
    B --- DC2
    B --- DC3</code
						></pre>
				</div>

				<p>
					the gateway integration handles 15+ endpoints covering item master data, supplier data,
					and transaction records. error handling for network failures was important here because
					the gateway is an external dependency: if it is unavailable, the local system should
					degrade gracefully rather than crash.
				</p>

				<h3>password hashing</h3>
				<p>
					when i joined, user passwords were stored as plaintext. i implemented bcrypt hashing to
					replace the plaintext storage. this was a targeted improvement to the authentication flow,
					not a full security audit. the session management and concurrent login prevention logic
					was already in place; i only changed how passwords were stored and verified.
				</p>

				<div class="my-12">
					<button
						onclick={() =>
							openImageModal(pickingPdt.img.src, 'Picking confirmation dialog on the PDT')}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
						aria-label="Enlarge: picking confirmation dialog on the PDT"
					>
						<enhanced:img
							src={pickingPdt}
							alt="Picking confirmation dialog on the PDT"
							class="mx-auto h-auto w-full rounded-lg shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
							sizes="(min-width: 1024px) 896px, 100vw"
						/>
					</button>
				</div>

				<h2>the postgresql connection pool</h2>
				<p>
					the system uses a threaded connection pool with a minimum of 5 and maximum of 100
					connections. this is necessary because multiple pickers work simultaneously across
					different zones, and each request needs a database connection. the pool is initialized at
					application startup and connections are returned to the pool after each request. without
					pooling, each request would open and close a new connection, which is expensive and would
					not scale to concurrent warehouse operations.
				</p>

				<h2>what i learned from working in a shared codebase</h2>
				<p>
					building something with other people is a different skill from building it alone. you have
					to read code you did not write, understand decisions you were not in the room for, and
					make changes that fit the patterns the team already agreed on rather than the patterns you
					would have picked by yourself. on a migration that pressure is sharper, because the shape
					of the old visual basic system keeps constraining what the new one is allowed to do. that
					is closer to how most professional software work actually happens than any project i had
					built before this.
				</p>

				<p>
					the things i would improve if i had more time: the codebase is covered by unit tests
					written by a teammate, which mattered more than i expected when i was refactoring the
					gateway modules, because it meant i could change shared code without guessing what i had
					broken. what i would add on top of that is integration testing for the gateway
					synchronization path, since that is where failures cross a system boundary and unit tests
					cannot see them. the security middleware for rate limiting and input sanitization exists
					in the codebase but is not activated. enabling it would be a straightforward improvement.
					the session timeout of five minutes is also too short for warehouse workers who move
					between zones; activity-based renewal or a longer timeout would reduce friction.
				</p>

				<h2>honest positioning</h2>
				<p>
					this was a team project, and i want to be careful about how i describe my share of it. by
					commit count i am the largest contributor to this repository. i am stating the limitation
					of that number before anyone else has to: my habit is to commit one file at a time, which
					i picked up after losing work to a revert once, so my commit count is inflated relative to
					teammates who batch several files into a single commit. anyone comparing raw commit counts
					here would overestimate me. what i can say without a caveat is which parts i built, and
					those are the barcode and plu endpoints, the gateway integration refactor, and the bcrypt
					migration that replaced plaintext password storage. the rest was built with teammates. the
					value of this project for me is not a percentage. it is that i worked in a real migration
					with a complex codebase, professional tooling including docker and gcp ci/cd, and business
					requirements that came from actual warehouse operations.
				</p>
			</div>
		{:else if post.slug === 'building-stock-opname-pda-alfamart'}
			<div class="prose prose-lg max-w-none">
				<p class="lead">
					another project i built during my internship at alfamart supply & distribution was a web
					application for stock opname data collection. warehouse staff use pda devices to count
					inventory across zones. like the other two systems i worked on, this was part of the same
					migration program moving warehouse tooling off legacy visual basic and oracle onto flask
					and postgresql. this is a case study on building a full-stack flask app for that workflow,
					and what the gap looks like between a working app and a production-ready one.
				</p>

				<h2>the workflow</h2>
				<p>
					stock opname is the process of physically counting all items in a warehouse to verify
					inventory records. at alfamart distribution centers, this happens periodically across
					zones. operators log in, select the stock opname date, choose their assigned zone, and
					then walk through the racks entering quantities for each item. when a zone is complete,
					they finalize it. a supervisor can then review and finalize the entire stock opname
					session.
				</p>

				<p>
					the application needed to support this multi-stage workflow: items start as unprocessed
					(flag_ptl null), move to processed (flag_ptl = 1) when an operator enters a quantity, and
					become finalized (flag_ptl = 2) when the zone is closed. the backend enforces that all
					items in a zone must be at flag_ptl = 1 before the zone can be finalized to flag_ptl = 2.
					this prevents partial finalization.
				</p>

				<div class="my-12">
					<button
						onclick={() => openImageModal(soInput.img.src, 'Item count entry screen on the PDA')}
						class="group mx-auto block cursor-zoom-in transition-all hover:scale-[1.01]"
						aria-label="Enlarge: item count entry screen on the PDA"
					>
						<enhanced:img
							src={soInput}
							alt="Item count entry screen on the PDA"
							class="mx-auto h-auto w-full rounded-lg shadow-lg transition-shadow group-hover:shadow-xl dark:border dark:border-gray-800"
							sizes="(min-width: 1024px) 896px, 100vw"
						/>
					</button>
				</div>

				<h2>system architecture</h2>
				<div
					class="my-12 overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
				>
					<pre class="overflow-x-auto text-sm"><code
							>graph TD
    A[PDA Browser] -->|HTTP| B[Flask 2.3.3]
    B --> C[Auth Blueprint]
    B --> D[Stock Opname Routes]
    B --> E[LOV Endpoints]
    C --> F[(PostgreSQL)]
    D --> F
    E --> F
    B --> G[Jinja2 Templates]
    G --> H[TailwindCSS v4 + jQuery]
    F --> I[5 Normalized Tables]
    I --> I1[so_header]
    I --> I2[so_detail]
    I --> I3[so_zona]
    I --> I4[master_barang]
    I --> I5[users]</code
						></pre>
				</div>

				<p>
					the stack is flask 2.3.3 with jinja2 templates, tailwindcss v4 for the frontend, jquery
					for dom manipulation, and postgresql with psycopg2 connection pooling. the application is
					approximately 2,900 lines of python across routes, models, and configuration. the
					application code was a solo build: every commit in the repository is mine. the docker
					setup that exists today came later and from someone else, which i cover at the end.
				</p>

				<h2>the multilingual requirement</h2>
				<p>
					alfamart distribution centers employ workers from multiple countries. the application
					needed to support five languages: english, indonesian, bengali, tagalog, and vietnamese. i
					built a custom internationalization system using flask middleware and json translation
					files. the language selection is stored in the session and persists across requests. the
					translation engine covers 150+ strings across all templates.
				</p>

				<pre><code class="language-python"
						>{`# simplified i18n middleware
def get_translation(key, lang=None):
    if lang is None:
        lang = session.get('lang', 'id')
    translations = load_translations(lang)
    return translations.get(key, key)  # fallback to key if missing

@app.before_request
def set_language():
    if 'lang' in request.args:
        session['lang'] = request.args['lang']`}</code
					></pre>

				<p>
					the fallback to the key string is intentional: if a translation is missing, the operator
					sees the key name rather than an empty string or an error. this made it easier to identify
					missing translations during testing.
				</p>

				<h2>the finalization validation problem</h2>
				<p>
					the most technically interesting part was the zone finalization check. before a zone can
					be finalized, every item in that zone must have been counted (flag_ptl = 1). the naive
					approach of checking this in application code is unreliable under concurrent access: two
					requests could both pass the check and both attempt to finalize. i pushed the validation
					into the database:
				</p>

				<pre><code class="language-sql"
						>{`-- check all items in zone are processed before finalizing
SELECT COUNT(*) as unprocessed
FROM so_detail
WHERE so_id = %(so_id)s
  AND zona = %(zona)s
  AND (flag_ptl IS NULL OR flag_ptl = 0);

-- only proceed if unprocessed = 0`}</code
					></pre>

				<p>
					parameterized queries are used throughout the application to prevent sql injection. this
					is not optional for a system where operators are entering arbitrary text into quantity
					fields.
				</p>

				<h2>what is missing and why it matters</h2>
				<p>
					this application works. operators can log in, count items, and finalize zones. but there
					are gaps that matter for production use.
				</p>

				<p>
					the first is credential storage, which is not hardened to a standard i would choose. i
					want to be accurate about why, because this one is not a shortcut i took. the
					specification i was given called for it, and i raised the question early, asking whether
					credentials should be hashed rather than stored and compared directly. the answer was to
					keep the existing behaviour. i implemented what was specified. i would still argue the
					other way if the question came up again, and i would want that argument settled before the
					system handles real credentials in production, but the decision was not mine to make.
				</p>

				<p>
					there are also no automated tests. the application was tested manually during development,
					but there are no pytest tests for the business logic. the finalization validation, the
					language switching, the connection pool behavior under concurrent requests: none of these
					have automated coverage. adding pytest with a test database fixture would be the first
					thing i would do before moving this toward production.
				</p>

				<p>
					on infrastructure i should be clear about what is mine and what is not. during development
					i ran the application with <code>flask run</code> or gunicorn directly and did not containerize
					it. docker was added later by my mentor, because our team did not have deployment access and
					that part sat outside what we could do ourselves. so the system is containerized today, but
					that is not my work and i will not claim it. there is still no ci/cd pipeline, and adding one
					to run tests on every push would be the next infrastructure step.
				</p>

				<h2>what i learned</h2>
				<p>
					building this application taught me that the gap between "it works on my machine" and "it
					is ready for production" is not primarily about features. it is about the things that are
					invisible when everything goes right: password security, test coverage, deployment
					reproducibility, and error handling for edge cases that only appear under real usage.
				</p>

				<p>
					the multilingual requirement was also a useful constraint. supporting five languages
					forces you to separate content from presentation in a way that single-language
					applications do not require. every string has to be externalized. every template has to be
					written without hardcoded text. that discipline makes the codebase cleaner even for the
					parts that are not related to translation.
				</p>

				<p>
					the stock opname workflow is also a good example of how business logic shapes technical
					decisions. the three-state flag system (null, 1, 2) exists because the business has three
					distinct operational states that need to be tracked and enforced. the database validation
					before finalization exists because partial finalization would corrupt inventory records.
					understanding why those constraints exist made it easier to implement them correctly.
				</p>
			</div>
		{/if}

		<!-- Back to Blog -->
		<div class="mt-24 border-t border-gray-200 pt-12 dark:border-gray-800">
			<a
				href="/blog"
				class="inline-flex items-center gap-2 text-lg text-gray-600 transition-colors hover:text-[#0736fe] dark:text-gray-400"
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
				back to blog
			</a>
		</div>
	</div>
</article>

<ImageModal bind:open={modalOpen} src={modalSrc} alt={modalAlt} />

<style>
	/* Scaled from the left rather than animating width, so it stays on the
	   compositor and never triggers layout while scrolling. */
	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 60;
		height: 3px;
		width: 100%;
		transform-origin: left;
		background-color: #0736fe;
		will-change: transform;
	}

	.prose {
		color: rgb(107 114 128);
	}

	:global(.dark) .prose {
		color: rgb(209 213 219);
	}

	.prose h2 {
		font-size: 2rem;
		font-weight: 700;
		margin-top: 2.5rem;
		margin-bottom: 1rem;
		text-transform: lowercase;
		color: rgb(17 24 39);
		word-break: break-word;
	}

	.prose h3 {
		font-size: 1.5rem;
		font-weight: 600;
		margin-top: 2rem;
		margin-bottom: 0.75rem;
		text-transform: lowercase;
		color: rgb(17 24 39);
		word-break: break-word;
	}

	:global(.dark) .prose h2,
	:global(.dark) .prose h3 {
		color: rgb(255 255 255) !important;
	}

	.prose p {
		margin-bottom: 1.5rem;
		line-height: 1.75;
		word-break: break-word;
	}

	.prose strong {
		font-weight: 600;
		color: rgb(17 24 39);
	}

	:global(.dark) .prose strong {
		color: rgb(255 255 255);
	}

	.prose .lead {
		font-size: 1.25rem;
		font-weight: 300;
		margin-bottom: 2rem;
		color: rgb(55 65 81);
		word-break: break-word;
	}

	:global(.dark) .prose .lead {
		color: rgb(229 231 235);
	}

	.prose pre {
		background: rgb(249 250 251);
		border: 1px solid rgb(229 231 235);
		border-radius: 0.5rem;
		padding: 1.5rem;
		overflow-x: auto;
		margin: 2rem 0;
	}

	:global(.dark) .prose pre {
		background: rgb(17 24 39);
		border-color: rgb(55 65 81);
	}

	.prose code {
		font-family: 'Courier New', monospace;
		font-size: 0.875rem;
		line-height: 1.7;
		color: rgb(17 24 39);
	}

	:global(.dark) .prose code {
		color: rgb(229 231 235);
	}

	.prose a {
		color: rgb(7 54 254);
		text-decoration: underline;
		transition: color 0.2s;
	}

	.prose a:hover {
		color: rgb(29 78 216);
	}

	:global(.dark) .prose a {
		color: rgb(96 165 250);
	}

	:global(.dark) .prose a:hover {
		color: rgb(147 197 253);
	}

	.prose ul {
		list-style: disc;
		padding-left: 1.5rem;
		margin: 1.5rem 0;
	}

	.prose li {
		margin-bottom: 0.5rem;
	}
</style>
