// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightBlog from 'starlight-blog';
import starlightSidebarTopics from 'starlight-sidebar-topics';

// The reference pages are generated from the Silverkeep repo (`npm run docs:gen` locally, the deploy
// workflow in CI), each by its own generator into its own folder. Builds still work without them: a
// topic's generated group is left out, and the console commands topic, which is all generated, goes.
const generated = (page) => existsSync(new URL(`./src/content/docs/docs/reference/${page}`, import.meta.url));
const hasSilverscript = generated('silverscript/index.md');
const hasScriptEvents = generated('silverscript/events.md');
const hasStandardLibrary = generated('stdlib/index.md');
const hasDataFormats = generated('data/index.md');
const hasConsoleCommands = generated('console/index.md');

// One topic per kind of docs, picked from the switcher at the top of the sidebar (starlight-sidebar-topics).
const topics = [
	{
		label: 'Silverscript',
		link: '/docs/silverscript/getting-started/',
		icon: 'seti:c',
		items: [
			'docs/silverscript/getting-started',
			...(hasSilverscript
				? [
						{
							label: 'API reference',
							items: [
								'docs/reference/silverscript',
								{
									label: 'API objects',
									items: [{ autogenerate: { directory: 'docs/reference/silverscript/api' } }],
								},
								{
									label: 'Data Types',
									collapsed: true,
									items: [{ autogenerate: { directory: 'docs/reference/silverscript/types' } }],
								},
								'docs/reference/silverscript/enums',
								'docs/reference/silverscript/globals',
								...(hasScriptEvents ? ['docs/reference/silverscript/events'] : []),
							],
						},
					]
				: []),
		],
	},
	// The standard library is all generated, so the topic goes when its pages don't exist.
	...(hasStandardLibrary
		? [
				{
					label: 'Standard Library',
					link: '/docs/reference/stdlib/',
					icon: 'open-book',
					items: [
						'docs/reference/stdlib',
						{ label: 'Types', items: [{ autogenerate: { directory: 'docs/reference/stdlib/types' } }] },
						// The library's namespaces (Math); the folder exists only while the library has one.
						...(generated('stdlib/namespaces')
							? [{ label: 'Namespaces', items: [{ autogenerate: { directory: 'docs/reference/stdlib/namespaces' } }] }]
							: []),
						'docs/reference/stdlib/containers',
						'docs/reference/stdlib/globals',
						// The library's enums (ESearchCase); the page exists only while the library has one.
						...(generated('stdlib/enums.md') ? ['docs/reference/stdlib/enums'] : []),
					],
				},
			]
		: []),
	{
		label: 'Data formats',
		link: '/docs/data/overview/',
		icon: 'document',
		items: [
			'docs/data/overview',
			...(hasDataFormats
				? [{ label: 'Formats', items: [{ autogenerate: { directory: 'docs/reference/data' } }] }]
				: []),
		],
	},
	...(hasConsoleCommands
		? [
				{
					label: 'Console commands',
					link: '/docs/reference/console/',
					icon: 'seti:shell',
					items: [
						'docs/reference/console',
						{ label: 'Commands', items: [{ autogenerate: { directory: 'docs/reference/console/commands' } }] },
					],
				},
			]
		: []),
];

export default defineConfig({
	site: 'https://breedurbin.github.io',
	// Served from the repo's GitHub Pages path. If this changes (e.g. a custom domain), also update
	// `docs:gen` in package.json and the render step in .github/workflows/deploy.yml.
	base: '/SilverkeepStudiosSite',
	trailingSlash: 'ignore',
	// There's no docs home page: old links to /docs/ land on the first docs page.
	redirects: { '/docs': '/SilverkeepStudiosSite/docs/silverscript/getting-started/' },
	output: 'static',
	integrations: [
		starlight({
			title: 'Project Silverkeep',
			description: 'Documentation for Project Silverkeep: Silverscript, data formats, console commands and modding.',
			favicon: '/favicon.svg',
			customCss: ['./src/styles/fonts.css', './src/styles/palette.css' , './src/styles/starlight.css'],
			components: {
				// The header: the site title and the devlog's RSS icon on the left, Home, Blog, Roadmap and Docs left of the
				// theme picker (beside the title on narrow screens), on docs and blog pages alike.
				SiteTitle: './src/components/StarlightSiteTitle.astro',
				SocialIcons: './src/components/StarlightSocialIcons.astro',
			},
			// Drops starlight-blog's RSS link from the blog sidebar; the header's icon is the only one.
			routeMiddleware: './src/routeData.ts',
			plugins: [
				// The devlog: posts are src/content/docs/blog/*.md(x), served under /blog/ with tags, an RSS feed
				// (/blog/rss.xml). Its own header link is off: the header components link Home, Blog, Roadmap and Docs.
				starlightBlog({ navigation: 'none', metrics: { readingTime: true } }),
				// Docs links go straight to the Silverscript topic's first page. Blog pages keep the blog's own sidebar.
				starlightSidebarTopics(topics, { exclude: ['/blog', '/blog/**/*'] }),
			],
		}),
	],
});
