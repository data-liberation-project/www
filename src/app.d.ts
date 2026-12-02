// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { PageMeta } from '#lib/types';

declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			/** Used by the root layout to render <title>, description, canonical URL, etc. */
			meta: PageMeta;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
