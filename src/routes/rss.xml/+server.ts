import { site } from '#lib/site.ts';
import { getAllPages } from '#lib/server/content.ts';
import { listingFeed } from '#lib/server/feeds.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	listingFeed({
		title: site.title,
		description: `Recent content on ${site.title}`,
		path: '/',
		pages: getAllPages()
	});
