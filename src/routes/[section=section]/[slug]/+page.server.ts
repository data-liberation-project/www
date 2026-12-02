import { isSection } from '#lib/sections.ts';
import { getAliases, getAllPages, getPage } from '#lib/server/content.ts';
import { detailView, notFound, pageHeader, pageMeta } from '#lib/server/view.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => {
	const pages = getAllPages().map(({ section, slug }) => ({ section, slug }));
	// Old URLs in `aliases` front matter, which redirect to the current page.
	const aliases = [...getAliases().keys()].flatMap((path) => {
		const [section, slug, ...rest] = path.split('/').filter(Boolean);
		return slug && rest.length === 0 && isSection(section) ? [{ section, slug }] : [];
	});
	return [...pages, ...aliases];
};

export const load: PageServerLoad = ({ params }) => {
	const page = getPage(params.section, params.slug);
	if (!page) notFound(`/${params.section}/${params.slug}/`);

	return {
		section: page.section,
		header: pageHeader(page),
		page: detailView(page),
		meta: pageMeta(page)
	};
};
