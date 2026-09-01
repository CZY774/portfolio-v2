export interface BlogPost {
	slug: string;
	title: string;
	description: string;
	date: string;
	readTime: string;
	published: boolean;
}

export const posts: BlogPost[] = [
	{
		slug: 'building-warehouse-picking-api-alfamart',
		title: 'building a warehouse picking management api at alfamart',
		description:
			'notes on building a flask rest api for warehouse picking operations with a team: postgresql connection pooling, gateway integration for multi-dc sync, and why commit count is a bad way to describe who built what.',
		date: '2026-07-30',
		readTime: '11 min',
		published: true
	},
	{
		slug: 'building-stock-opname-pda-alfamart',
		title: 'building a stock opname data collection app at alfamart',
		description:
			'how i built a full-stack flask web app for warehouse inventory counting on pda devices: zone-based workflows, multilingual support for 5 languages, and the gap between a working app and a production-ready one.',
		date: '2026-07-30',
		readTime: '10 min',
		published: true
	},
	{
		slug: 'building-warehouse-return-system-alfamart',
		title: 'building a warehouse return processing system at alfamart',
		description:
			'a case study on replacing a legacy visual basic pdt application with a flask backend: credential confirmation before finalization, idempotent offline sync, oracle-to-postgresql migration, and what i learned about building for real operations.',
		date: '2026-07-30',
		readTime: '14 min',
		published: true
	},
	{
		slug: 'graduating-into-ai-shaped-job-market',
		title: 'graduating into an ai-shaped job market',
		description:
			'a reflection after yudisium on finishing informatics engineering, entering a tougher job market, and positioning myself between software work and digital operations.',
		date: '2026-06-23',
		readTime: '7 min',
		published: true
	},
	{
		slug: 'building-czmoney-offline-first',
		title: 'building czmoney: from spreadsheet pain to personal finance pwa',
		description:
			'how a spreadsheet frustration became a SvelteKit finance app with offline-first decisions, Supabase-backed data, and AI-assisted summaries.',
		date: '2026-02-23',
		readTime: '12 min',
		published: true
	},
	{
		slug: 'why-sveltekit-my-go-to',
		title: 'why sveltekit became my go-to fullstack framework',
		description:
			'systematic framework evaluation led to one clear winner. how sveltekit delivers better dx, smaller bundles, and faster iteration without the ecosystem bloat.',
		date: '2026-02-21',
		readTime: '7 min',
		published: true
	},
	{
		slug: 'building-tanyabuah-mobile-ml',
		title: 'building mobile fruit recognition for an educational app',
		description:
			'notes on using MobileNetV2 for Android fruit recognition, with emphasis on mobile constraints, learning context, and user-centered design.',
		date: '2026-02-18',
		readTime: '10 min',
		published: true
	}
];

export function getAllPosts(): BlogPost[] {
	return posts
		.filter((post) => post.published)
		.sort((a, b) => {
			return new Date(b.date).getTime() - new Date(a.date).getTime();
		});
}

export function getPostBySlug(slug: string): BlogPost | undefined {
	return posts.find((post) => post.slug === slug && post.published);
}
