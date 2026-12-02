// Every page is prerendered to static HTML at build time (for GitHub Pages).
export const prerender = true;

// Ship no client-side JavaScript: pages are plain HTML and links are ordinary
// page loads, like the old Hugo site. This also lets <script> tags in Markdown
// content (e.g. the newsletter signup form) run normally.
export const csr = false;

// Serve /about/ rather than /about, matching the site's existing URLs.
export const trailingSlash = 'always';
