// One-off pages from content/singleton/, such as /about/ and /contact/.
import { getAliases, getSingleton, getSingletons } from '#lib/server/content.ts';
import { renderMarkdown } from '#lib/server/markdown.ts';
import { notFound, pageHeader, pageMeta } from '#lib/server/view.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => {
	const pages = getSingletons().map(({ slug }) => ({ slug }));
	// Old one-segment URLs in `aliases` front matter, which redirect to the current page.
	const aliases = [...getAliases().keys()]
		.map((path) => path.split('/').filter(Boolean))
		.filter((segments) => segments.length === 1)
		.map(([slug]) => ({ slug }));
	return [...pages, ...aliases];
};

export const load: PageServerLoad = ({ params }) => {
	const page = getSingleton(params.slug);
	if (!page) notFound(`/${params.slug}/`);

	return {
		header: pageHeader(page),
		contentHtml: renderMarkdown(page.body),
		meta: pageMeta(page)
	};
};
