export const site = {
	title: 'Data Liberation Project',
	/** Production origin, used for canonical URLs, RSS and the sitemap. No trailing slash. */
	url: 'https://www.data-liberation-project.org',
	language: 'en-us',
	author: 'Jeremy Singer-Vine',
	description:
		'The Data Liberation Project is an initiative to identify, obtain, reformat, clean, document, publish, and disseminate government datasets of public interest.',
	socialImage: '/img/social-square-512x512.png'
};

/** Absolute production URL for a root-relative path such as "/requests/foo/". */
export function permalink(path: string): string {
	return site.url + path;
}

/** Google Form where readers can sign up for updates about a specific page. */
export function updatesFormUrl(path: string): string {
	return (
		'https://docs.google.com/forms/d/e/1FAIpQLSed3bOZxgNwgMKGQIdPHsb8my4m1b-puK92pySui3EW6Xmkbw/viewform?usp=pp_url&entry.585356262=' +
		encodeURIComponent(permalink(path))
	);
}
