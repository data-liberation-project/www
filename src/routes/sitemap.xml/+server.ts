import { sections, type Section } from '#lib/sections.ts';
import { getAllPages, getSectionPages, getSingletons } from '#lib/server/content.ts';
import { sitemap } from '#lib/server/feeds.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () => {
	const pages = getAllPages();
	return sitemap([
		{ path: '/', lastmod: pages[0]?.date },
		...(Object.keys(sections) as Section[]).map((section) => ({
			path: `/${section}/`,
			lastmod: getSectionPages(section)[0]?.date
		})),
		...pages.map((page) => ({ path: page.path, lastmod: page.date })),
		...getSingletons()
			.filter((page) => !page.params.noindex)
			.map((page) => ({ path: page.path, lastmod: page.date }))
	]);
};
