import { sections, type Section } from '#lib/sections.ts';
import { site } from '#lib/site.ts';
import { getSectionIndex, getSectionPages } from '#lib/server/content.ts';
import { listingFeed } from '#lib/server/feeds.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	(Object.keys(sections) as Section[]).map((section) => ({ section }));

export const GET: RequestHandler = ({ params }) => {
	const index = getSectionIndex(params.section);
	return listingFeed({
		title: `${index.title} on ${site.title}`,
		description: `Recent content in ${index.title} on ${site.title}`,
		path: index.path,
		pages: getSectionPages(params.section)
	});
};
