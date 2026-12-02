/** Everything the root layout needs to render a page's <head>. */
export interface PageMeta {
	/** Page title. Omit on the home page, which uses the site title. */
	title?: string;
	description: string;
	/** Root-relative path without the base path, e.g. "/requests/foo/". */
	path: string;
	type: 'website' | 'article';
	noindex?: boolean;
	/** Use the page title as-is instead of prefixing it with the site name. */
	noPrependTitle?: boolean;
	/** RSS feed to advertise with <link rel="alternate">. */
	feed?: { path: string; title: string };
}

/** Props for the large chip at the top of every page. */
export interface HeaderProps {
	subtitleHtml?: string;
	category?: string;
	summaryHtml: string;
	isHome?: boolean;
}

export interface UpdateView {
	/** Anchor ID, e.g. "update-records-published". */
	id: string;
	titleHtml: string;
	bodyHtml: string;
}

/** Display-ready fields for a request, dataset, or document page. */
export interface DetailView {
	/** Root-relative path without the base path. */
	path: string;
	contentHtml: string;
	updates: UpdateView[];
	/** Formatted `date`: "Submitted" for requests, "First published" otherwise. */
	date: string;
	lastUpdated?: string;
	// requests
	dateResubmitted?: string;
	agency?: string;
	status?: string;
	statusHref?: string;
	// datasets and documents
	dataThrough?: string;
	updateFreq?: string;
	entrypoint?: { title: string; href: string };
}
