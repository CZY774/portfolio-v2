export type WorkItem = {
	type: string;
	title: string;
	desc: string;
	/** File name inside `src/lib/assets/work`, resolved by `workImage()`. */
	image?: string;
	link?: string;
	url?: string;
	/** Shown on a screen of its own, before the list. Needs a landscape image. */
	featured?: boolean;
};

export type Works = {
	apps: WorkItem[];
	photo: WorkItem[];
	videos: WorkItem[];
};

export const techStack = [
	'devicon-javascript-plain',
	'devicon-typescript-plain',
	'devicon-svelte-plain',
	'devicon-tailwindcss-plain',
	'devicon-threejs-original',
	'devicon-nextjs-plain',
	'devicon-python-plain',
	'devicon-fastapi-plain',
	'devicon-postgresql-plain',
	'devicon-supabase-plain',
	'devicon-redis-plain',
	'devicon-kotlin-plain',
	'devicon-jetpackcompose-plain',
	'devicon-tensorflow-original',
	'devicon-php-plain',
	'devicon-laravel-plain',
	'devicon-mysql-plain',
	'devicon-docker-plain',
	'devicon-vercel-original',
	'devicon-vitejs-plain',
	'devicon-gradle-plain',
	'devicon-figma-plain',
	'devicon-git-plain'
];

export const works: Works = {
	apps: [
		{
			type: 'case-study',
			title: 'warehouse picking management api',
			desc: 'flask rest api for warehouse picking operations built with a team: postgresql connection pooling and gateway integration for multi-dc sync. internship at alfamart supply & distribution',
			link: '/blog/building-warehouse-picking-api-alfamart',
			image: 'alfamart-picking-dashboard.png'
		},
		{
			type: 'case-study',
			title: 'stock opname data collection',
			desc: 'full-stack flask web app for warehouse inventory counting on pda devices, with zone-based workflows and support for five languages. internship at alfamart supply & distribution',
			link: '/blog/building-stock-opname-pda-alfamart',
			image: 'alfamart-so-finalisasi.png'
		},
		{
			type: 'case-study',
			title: 'warehouse return processing system',
			desc: 'flask backend replacing a legacy visual basic pdt application: credential confirmation before finalization, idempotent offline sync, and an oracle to postgresql migration. internship at alfamart supply & distribution',
			link: '/blog/building-warehouse-return-system-alfamart',
			image: 'alfamart-retur-pembelian.png'
		},
		{
			type: 'app',
			title: 'czmoney',
			desc: 'live full-stack sveltekit personal finance app with supabase, rate limiting, forgot password, and ai-powered expense summaries',
			link: 'https://czmoney.vercel.app',
			image: 'czmoney.png',
			featured: true
		},
		{
			type: 'app',
			title: 'tanyabuah',
			desc: 'educational android app using mobilenetv2 and tensorflow lite for fruit recognition. hki registered in indonesia',
			link: 'https://github.com/CZY774/TTU',
			image: 'TanyaBuah.png',
			featured: true
		},
		{
			type: 'app',
			title: 'eduverse by belum ada ide',
			desc: '1st place ui/ux concept for a desktop educational platform with video summarization and geo-location attendance workflows',
			link: 'https://www.figma.com/proto/iADoy42ojxwFJrOPRwKbAi/EduVerse-by-Belum-Ada-Ide?page-id=0%3A1&node-id=15-404&p=f&viewport=22%2C1366%2C0.04&t=pA0UioQrdVVisDYT-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=26%3A472',
			image: 'website-7.png'
		},
		{
			type: 'app',
			title: 'maison étoile by k-mentality',
			desc: '1st place 8-hour live coding project: laravel e-restaurant with role-based access, mysql, and tailwind css',
			link: 'https://next-gen-k-mentality.fly.dev/',
			image: 'website-9.png'
		},
		{
			type: 'app',
			title: 'muncul river tubing',
			desc: 'laravel and mysql tourism information website for a local river-tubing destination, deployed for stakeholder use',
			link: 'https://munculrivertubing.com',
			image: 'website-1.png'
		},
		{
			type: 'app',
			title: 'cornelvhub',
			desc: 'vms platform built with flask, mongodb, redis, & deployed on gcp',
			link: 'https://yoga-672022204-service-975615093796.asia-southeast2.run.app/',
			image: 'website-2.png'
		}
	],
	photo: [],
	videos: [
		{
			type: 'video',
			title: 'fit competition 2023 aftermovie',
			desc: '12 hours live coding competition recap',
			url: 'https://www.youtube.com/embed/28RYBWVHs1I',
			image: 'video-6.png'
		},
		{
			type: 'video',
			title: 'company visit 2024 aftermovie',
			desc: 'informatics engineering goes to jakarta',
			url: 'https://www.youtube.com/embed/BAlP_WjAJGc',
			image: 'video-4.jpg'
		},
		{
			type: 'video',
			title: 'kita satu rumah',
			desc: 'youth leadership camp 2022 shortmovie',
			url: 'https://www.youtube.com/embed/qjXdFmMGn84',
			image: 'video-2.jpg',
			featured: true
		},
		{
			type: 'video',
			title: 'smasa mmxxii last ceremony',
			desc: 'senior high school 1 kudus batch 2022 last ceremony',
			url: 'https://www.youtube.com/embed/TXQzKo2j-ok',
			image: 'video-1.jpg'
		}
	]
};

export const career = [
	{
		institution: 'PT Hartono Istana Teknologi (Polytron)',
		date: 'Nov 2026 - Present',
		role: 'Application Developer',
		achievement:
			"Enterprise Application team: developing and maintaining internal applications that support Polytron's business operations"
	},
	{
		institution: 'Codingo Singapore',
		date: 'Jul 2026 - Present',
		role: 'Freelance Fullstack Developer',
		achievement:
			'Remote client delivery for a Singapore-based company: a full-stack expense tracking web app with Next.js and Supabase, plus Python data processing and Power BI reporting'
	},
	{
		institution: 'PT Sumber Alfaria Trijaya Tbk (Alfamart)',
		date: 'Sep 2025 - Aug 2026',
		role: 'Development Intern - Supply & Distribution',
		achievement:
			'Supported warehouse workflow digitalization across stock opname, picking, and supplier-return systems'
	},
	{
		institution: 'Satya Wacana Christian University',
		date: 'Aug 2023 - Jul 2025',
		role: 'Teaching Assistant - 8 Core CS Courses',
		achievement:
			'Mentored 100+ students per semester across Data Structures, Algorithms, Web Programming, Database Systems, and AI'
	},
	{
		institution: 'FIT Competition 2024 & 2025',
		date: 'Mar 2024 - Aug 2025',
		role: 'Chairman (2024) & Steering Committee (2025)',
		achievement:
			'Coordinated committee divisions, judges, sponsors, participants, and event execution for seminar and coding competition programs'
	},
	{
		institution: 'HMPTI UKSW',
		date: 'Jan 2024 - Dec 2024',
		role: 'Publication & Documentation Coordinator',
		achievement: 'Managed digital publication strategies and branding consistency across events'
	}
];
