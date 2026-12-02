/** RSS feeds and the sitemap. All URLs in them are absolute production URLs. */
import { formatIso, formatRfc822, type ZonedDate } from '#lib/dates.ts';
import { sections } from '#lib/sections.ts';
import { permalink, site } from '#lib/site.ts';
import type { SectionPage } from './content.ts';
import { markdownify, urlize } from './markdown.ts';

function escapeXml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

interface FeedItem {
	title: string;
	link: string;
	date: ZonedDate;
	author?: string;
	descriptionHtml: string;
}

interface Channel {
	title: string;
	/** Root-relative path of the page the feed is about. */
	path: string;
	description: string;
	lastBuildDate?: ZonedDate;
	items: FeedItem[];
}

function rss({ title, path, description, lastBuildDate, items }: Channel): Response {
	const lines = [
		'<?xml version="1.0" encoding="utf-8" standalone="yes"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		'  <channel>',
		`    <title>${escapeXml(title)}</title>`,
		`    <link>${escapeXml(permalink(path))}</link>`,
		`    <description>${escapeXml(description)}</description>`,
		'    <generator>SvelteKit</generator>',
		`    <language>${site.language}</language>`,
		lastBuildDate && `    <lastBuildDate>${formatRfc822(lastBuildDate)}</lastBuildDate>`,
		`    <atom:link href="${escapeXml(permalink(`${path}rss.xml`))}" rel="self" type="application/rss+xml" />`,
		...items.flatMap((item) => [
			'    <item>',
			`      <title>${escapeXml(item.title)}</title>`,
			`      <link>${escapeXml(item.link)}</link>`,
			`      <pubDate>${formatRfc822(item.date)}</pubDate>`,
			item.author && `      <author>${escapeXml(item.author)}</author>`,
			`      <guid>${escapeXml(item.link)}</guid>`,
			`      <description>${escapeXml(item.descriptionHtml)}</description>`,
			'    </item>'
		]),
		'  </channel>',
		'</rss>',
		''
	];

	return new Response(lines.filter((line) => line !== undefined).join('\n'), {
		headers: { 'content-type': 'application/rss+xml; charset=utf-8' }
	});
}

/** The updates feed for one request, dataset, or document (/<section>/<slug>/rss.xml). */
export function pageFeed(page: SectionPage): Response {
	const { feedLabel, feedNoun } = sections[page.section];
	return rss({
		title: `Updates: ${page.title} [${feedLabel}]`,
		path: page.path,
		description: `Updates on the Data Liberation Project's ${page.title} ${feedNoun}`,
		lastBuildDate: page.updates[0]?.date ?? page.date,
		items: page.updates.map((update) => ({
			title: update.title,
			link: `${permalink(page.path)}#update-${urlize(update.title)}`,
			date: update.date,
			author: 'The Data Liberation Project',
			descriptionHtml: markdownify(update.body, { absoluteLinks: true })
		}))
	});
}

/** A "recent content" feed listing pages (/rss.xml and /<section>/rss.xml). */
export function listingFeed(options: {
	title: string;
	description: string;
	path: string;
	/** Newest first. */
	pages: SectionPage[];
}): Response {
	return rss({
		...options,
		lastBuildDate: options.pages[0]?.date,
		items: options.pages.map((page) => ({
			title: page.title,
			link: permalink(page.path),
			date: page.date,
			descriptionHtml: markdownify(page.summary ?? '', { absoluteLinks: true })
		}))
	});
}

export function sitemap(urls: { path: string; lastmod?: ZonedDate }[]): Response {
	const lines = [
		'<?xml version="1.0" encoding="utf-8" standalone="yes"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls.flatMap(({ path, lastmod }) => [
			'  <url>',
			`    <loc>${escapeXml(permalink(path))}</loc>`,
			lastmod && `    <lastmod>${formatIso(lastmod)}</lastmod>`,
			'  </url>'
		]),
		'</urlset>',
		''
	];

	return new Response(lines.filter((line) => line !== undefined).join('\n'), {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
