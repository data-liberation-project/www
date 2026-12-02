import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// The production site is served from the root of a custom domain, so this is
// normally empty. When GitHub Pages serves the site from a subpath instead
// (e.g. https://<owner>.github.io/<repo>/), the deploy workflow sets BASE_PATH
// to that subpath.
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			paths: {
				base,
				// Use root-relative URLs for assets. 404.html is served at whatever URL
				// was requested, so relative asset paths would break there.
				relative: false
			},
			prerender: {
				// '*' covers every route without parameters, including 404.html, rss.xml
				// and sitemap.xml. Parameterized routes list their pages via `entries`.
				entries: ['*'],
				// While prerendering, SvelteKit follows every internal link. Broken links
				// in content are reported in the build log but don't block a deploy.
				// Change these to 'fail' to make broken links fail the build.
				handleHttpError: 'warn',
				handleMissingId: 'warn'
			}
		})
	]
});
