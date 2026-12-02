/** The content sections that have list pages, detail pages, and RSS feeds. */
export const sections = {
	requests: {
		/** Label shown under the title in the page header. */
		category: 'Records Request',
		/** Used in the per-page RSS feed title: "Updates: <title> [<feedLabel>]". */
		feedLabel: 'Records Request',
		/** Used in the per-page RSS feed description. */
		feedNoun: 'request'
	},
	datasets: {
		category: undefined,
		feedLabel: 'Dataset',
		feedNoun: 'dataset'
	},
	documents: {
		category: undefined,
		feedLabel: 'Dataset',
		feedNoun: 'documents'
	}
} as const;

export type Section = keyof typeof sections;

export function isSection(value: string): value is Section {
	return Object.hasOwn(sections, value);
}
