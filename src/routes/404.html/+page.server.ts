// Prerendered to build/404.html, which GitHub Pages serves for unknown URLs.
// Its content comes from content/singleton/404.md.
import { getNotFoundPage } from '#lib/server/content.ts';
import { renderMarkdown } from '#lib/server/markdown.ts';
import { pageHeader, pageMeta } from '#lib/server/view.ts';
import type { PageServerLoad } from './$types';

// Keep the URL as /404.html instead of redirecting to /404.html/.
export const trailingSlash = 'never';

export const load: PageServerLoad = () => {
	const page = getNotFoundPage();
	return {
		header: pageHeader(page),
		contentHtml: renderMarkdown(page.body),
		meta: { ...pageMeta(page), noindex: true }
	};
};
