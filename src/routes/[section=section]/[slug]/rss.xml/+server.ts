import { error } from '@sveltejs/kit';
import { getAllPages, getPage } from '#lib/server/content.ts';
import { pageFeed } from '#lib/server/feeds.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	getAllPages().map(({ section, slug }) => ({ section, slug }));

export const GET: RequestHandler = ({ params }) => {
	const page = getPage(params.section, params.slug);
	if (!page) error(404, 'Not found');
	return pageFeed(page);
};
