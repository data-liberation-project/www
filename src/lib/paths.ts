import { resolve } from '$app/paths';
import type { Path } from '$app/types';

/**
 * Prefix a root-relative URL such as "/about/" with the site's base path (see
 * BASE_PATH in vite.config.ts). Absolute and relative URLs are returned unchanged.
 */
export function localHref(url: string): string {
	if (url.startsWith('/') && !url.startsWith('//')) {
		// URLs come from content, so they can't be checked against the route types.
		return resolve(url.slice(1) as Path);
	}
	return url;
}
