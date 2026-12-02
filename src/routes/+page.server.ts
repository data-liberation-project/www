import { getHome } from '#lib/server/content.ts';
import { pageHeader, pageMeta } from '#lib/server/view.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const home = getHome();
	return { header: pageHeader(home), meta: pageMeta(home) };
};
