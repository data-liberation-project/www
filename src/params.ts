import { defineParams } from '@sveltejs/kit/params';
import { isSection } from '#lib/sections.ts';

export const params = defineParams({
	/** Matches "requests", "datasets" or "documents". */
	section: (param) => (isSection(param) ? param : undefined)
});
