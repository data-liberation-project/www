/** Turns content entries into the props that pages and components render. */
import { error, redirect } from '@sveltejs/kit';
import { formatLong, parseDate } from '#lib/dates.ts';
import { localHref } from '#lib/paths.ts';
import { sections } from '#lib/sections.ts';
import { site } from '#lib/site.ts';
import type { DetailView, HeaderProps, PageMeta } from '#lib/types.ts';
import { getAliases, type Entry, type SectionPage } from './content.ts';
import { markdownify, plainText, renderMarkdown, urlize } from './markdown.ts';

function firstParagraph(markdown: string): string {
	return /<p>([\s\S]*?)<\/p>/.exec(renderMarkdown(markdown))?.[1].trim() ?? '';
}

/** What goes in the big chip at the top of each page. */
export function pageHeader(entry: Entry): HeaderProps {
	let summaryHtml: string;
	if (entry.summary !== undefined) summaryHtml = markdownify(entry.summary);
	else if (entry.kind === 'singleton') summaryHtml = firstParagraph(entry.body);
	else if (entry.date) summaryHtml = `Published ${formatLong(entry.date)}`;
	else summaryHtml = markdownify(entry.body);

	return {
		subtitleHtml: entry.title ? markdownify(entry.title) : undefined,
		category: entry.kind === 'page' ? sections[entry.section].category : undefined,
		summaryHtml,
		isHome: entry.kind === 'home'
	};
}

export function pageMeta(entry: Entry): PageMeta {
	if (entry.kind === 'home') {
		return { description: site.description, path: entry.path, type: 'website' };
	}

	const isRequests = 'section' in entry && entry.section === 'requests';
	return {
		title: entry.title,
		description: plainText(
			entry.summary !== undefined ? markdownify(entry.summary) : firstParagraph(entry.body)
		),
		path: entry.path,
		type: 'article',
		noindex: entry.params.noindex,
		noPrependTitle: entry.params.noprepend_title,
		feed: isRequests
			? { path: `${entry.path}rss.xml`, title: `Updates: ${entry.title} [Records Request]` }
			: undefined
	};
}

export function detailView(page: SectionPage): DetailView {
	const p = page.params;
	const longDate = (value: unknown) => {
		const date = parseDate(value);
		return date && formatLong(date);
	};

	return {
		path: page.path,
		contentHtml: renderMarkdown(page.body),
		updates: page.updates.map((update) => ({
			id: `update-${urlize(update.title)}`,
			titleHtml: markdownify(update.title),
			bodyHtml: markdownify(update.body)
		})),
		date: formatLong(page.date),
		lastUpdated: longDate(p.last_updated),
		dateResubmitted: longDate(p.date_resubmitted),
		agency: p.agency,
		status: p.status,
		statusHref: p.status_link && localHref(p.status_link),
		dataThrough: p.data_through === undefined ? undefined : String(p.data_through),
		updateFreq: p.update_freq,
		entrypoint: p.entrypoint
	};
}

/**
 * Call when a route can't find its page. Redirects if the path is one of a
 * page's `aliases`, and otherwise responds with a 404.
 */
export function notFound(path: string): never {
	const target = getAliases().get(path);
	if (target) redirect(301, localHref(target));
	error(404, 'Not found');
}
