<script lang="ts">
	const SITE = 'https://corneliusyoga.vercel.app';
	const IMAGE = `${SITE}/images/website-12.png`;

	let {
		title = 'Cornelius Yoga - Fullstack Developer Portfolio',
		description = 'Portfolio of Cornelius Ardhani Yoga Pratama, an application developer at Polytron Indonesia and a freelance fullstack developer with Codingo Singapore, previously an IT Development Intern at Alfamart. Focused on software delivery, operational workflows, teaching, and leadership evidence.',
		// Site-root-relative path of this page. Every route passes its own, because
		// a canonical hardcoded to "/" tells search engines that each article is a
		// duplicate of the homepage, which keeps them out of the index entirely.
		path = '/',
		type = 'website',
		publishedDate = ''
	}: {
		title?: string;
		description?: string;
		path?: string;
		type?: 'website' | 'article';
		publishedDate?: string;
	} = $props();

	const canonical = $derived(SITE + path);
	const isHome = $derived(path === '/');

	// Built as a string and injected with {@html} rather than interpolated inside
	// a script tag, so the quotes in the JSON survive intact. Values come from
	// src/lib/data/blog.ts, which is authored in this repo; escaping "<" stops a
	// future title containing a closing script tag from breaking out of the block.
	const articleLd = $derived(
		type === 'article'
			? JSON.stringify({
					'@context': 'https://schema.org',
					'@type': 'BlogPosting',
					headline: title,
					description,
					url: canonical,
					mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
					image: IMAGE,
					datePublished: publishedDate,
					dateModified: publishedDate,
					inLanguage: 'en-US',
					author: {
						'@type': 'Person',
						name: 'Cornelius Ardhani Yoga Pratama',
						url: SITE
					},
					publisher: {
						'@type': 'Person',
						name: 'Cornelius Ardhani Yoga Pratama',
						url: SITE
					}
				}).replace(/</g, '\\u003c')
			: ''
	);

	// The closing tag is assembled from two pieces on purpose. Written whole, in
	// this block or in the markup below, both the Svelte parser and eslint read it
	// as the end of this component's own script element.
	const CLOSE_TAG = '</' + 'script>';
	const articleScript = $derived(
		articleLd ? `<script type="application/ld+json">${articleLd}${CLOSE_TAG}` : ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta
		name="keywords"
		content="cornelius yoga, cornelius ardhani yoga pratama, application developer polytron, polytron indonesia, fullstack developer indonesia, freelance fullstack developer, codingo singapore, it development intern alfamart, sveltekit developer, laravel developer, kotlin android developer, informatics engineering uksw, supply distribution intern, digital operations portfolio"
	/>
	<link rel="canonical" href={canonical} />

	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content={type} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={IMAGE} />
	{#if type === 'article' && publishedDate}
		<meta property="article:published_time" content={publishedDate} />
		<meta property="article:author" content="Cornelius Ardhani Yoga Pratama" />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={IMAGE} />

	<meta name="author" content="Cornelius Ardhani Yoga Pratama" />
	<meta name="geo.region" content="ID-JT" />
	<meta name="geo.placename" content="Kudus" />

	<!-- Person and WebSite stay on every page: they are the entity signal that ties
	     every URL here back to the same name. -->
	<script type="application/ld+json">
		{
			"@context": "https://schema.org",
			"@type": "Person",
			"name": "Cornelius Ardhani Yoga Pratama",
			"alternateName": ["Cornelius Yoga", "CZY"],
			"url": "https://corneliusyoga.vercel.app",
			"image": "https://corneliusyoga.vercel.app/images/website-12.png",
			"jobTitle": "Application Developer",
			"worksFor": [
				{
					"@type": "Organization",
					"name": "Polytron Indonesia",
					"url": "https://polytron.co.id/"
				},
				{
					"@type": "Organization",
					"name": "Codingo Singapore",
					"url": "https://www.codingo.sg/"
				}
			],
			"description": "Informatics Engineering graduate working as an application developer and a freelance fullstack developer, with portfolio evidence in software delivery, Android machine learning, internal system modernization, teaching assistance, and event leadership.",
			"alumniOf": {
				"@type": "EducationalOrganization",
				"name": "Satya Wacana Christian University",
				"alternateName": ["UKSW", "Universitas Kristen Satya Wacana"]
			},
			"address": {
				"@type": "PostalAddress",
				"addressLocality": "Kudus",
				"addressRegion": "Central Java",
				"addressCountry": "Indonesia"
			},
			"sameAs": [
				"https://github.com/CZY774",
				"https://www.linkedin.com/in/corneliusyoga/",
				"https://www.instagram.com/corneliusyoga",
				"https://www.youtube.com/@CZY774"
			],
			"knowsAbout": [
				"SvelteKit",
				"TypeScript",
				"Supabase",
				"PostgreSQL",
				"Redis",
				"Kotlin",
				"Jetpack Compose",
				"MobileNetV2",
				"Laravel",
				"MySQL",
				"Figma",
				"Supply chain workflows",
				"Teaching assistance",
				"Stakeholder coordination"
			],
			"knowsLanguage": ["Indonesian", "English"]
		}
	</script>

	<script type="application/ld+json">
		{
			"@context": "https://schema.org",
			"@type": "WebSite",
			"name": "Cornelius Yoga Portfolio",
			"url": "https://corneliusyoga.vercel.app",
			"description": "Portfolio website presenting software projects, operations exposure, teaching, and leadership evidence for Cornelius Ardhani Yoga Pratama.",
			"author": {
				"@type": "Person",
				"name": "Cornelius Ardhani Yoga Pratama"
			},
			"inLanguage": "en-US"
		}
	</script>

	{#if isHome}
		<!-- These describe the homepage. They used to render on every route, which
		     claimed that a blog post lists the portfolio and has Home, About, Work,
		     Career breadcrumbs. -->
		<script type="application/ld+json">
			{
				"@context": "https://schema.org",
				"@type": "ItemList",
				"name": "Selected Portfolio Evidence",
				"itemListElement": [
					{
						"@type": "SoftwareApplication",
						"position": 1,
						"name": "CZMoney",
						"description": "Personal finance PWA using SvelteKit, Supabase, Redis-backed rate limiting, and AI-assisted expense summaries.",
						"url": "https://czmoney.vercel.app",
						"applicationCategory": "WebApplication"
					},
					{
						"@type": "SoftwareApplication",
						"position": 2,
						"name": "TanyaBuah",
						"description": "Educational Android fruit recognition app using Kotlin, Jetpack Compose, and MobileNetV2 image classification.",
						"url": "https://github.com/CZY774/TTU",
						"applicationCategory": "MobileApplication"
					},
					{
						"@type": "CreativeWork",
						"position": 3,
						"name": "EduVerse",
						"description": "Educational platform UI/UX prototype for junior high school learning workflows.",
						"url": "https://www.figma.com/proto/iADoy42ojxwFJrOPRwKbAi/EduVerse-by-Belum-Ada-Ide"
					},
					{
						"@type": "SoftwareApplication",
						"position": 4,
						"name": "Muncul River Tubing",
						"description": "Laravel and MySQL tourism website for a local river-tubing destination.",
						"url": "https://munculrivertubing.com",
						"applicationCategory": "WebApplication"
					}
				]
			}
		</script>

		<script type="application/ld+json">
			{
				"@context": "https://schema.org",
				"@type": "BreadcrumbList",
				"itemListElement": [
					{
						"@type": "ListItem",
						"position": 1,
						"name": "Home",
						"item": "https://corneliusyoga.vercel.app/"
					},
					{
						"@type": "ListItem",
						"position": 2,
						"name": "About",
						"item": "https://corneliusyoga.vercel.app/#about"
					},
					{
						"@type": "ListItem",
						"position": 3,
						"name": "Work",
						"item": "https://corneliusyoga.vercel.app/#work"
					},
					{
						"@type": "ListItem",
						"position": 4,
						"name": "Career",
						"item": "https://corneliusyoga.vercel.app/#career"
					}
				]
			}
		</script>
	{/if}

	{#if articleScript}
		<!-- Safe here, and the reason is worth stating rather than assuming. The
		     payload is produced by JSON.stringify from values authored in this repo,
		     never from a URL, a query string, or anything a visitor controls, and
		     every "<" in it is escaped to < above. Injecting JSON-LD is the one
		     case this rule cannot express. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html articleScript}
	{/if}
</svelte:head>
