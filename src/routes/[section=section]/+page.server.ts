import { formatMonthYear } from '#lib/dates.ts';
import { sections, type Section } from '#lib/sections.ts';
import { getSectionIndex, getSectionPages } from '#lib/server/content.ts';
import { markdownify } from '#lib/server/markdown.ts';
import { pageHeader, pageMeta } from '#lib/server/view.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	(Object.keys(sections) as Section[]).map((section) => ({ section }));

export const load: PageServerLoad = ({ params }) => {
	const index = getSectionIndex(params.section);
	return {
		section: params.section,
		header: pageHeader(index),
		items: getSectionPages(params.section).map((page) => ({
			href: page.path,
			label: formatMonthYear(page.date),
			titleHtml: markdownify(page.title)
		})),
		meta: pageMeta(index)
	};
};
