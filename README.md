# data-liberation-project.org

This repository contains the content and publishing commands powering [data-liberation-project.org](https://www.data-liberation-project.org/).

## Content

The site is built with [SvelteKit](https://svelte.dev/docs/kit) and exported as static HTML, which is deployed to GitHub Pages.

- [`content/`](content/): Markdown files each representing a page on the website. Each subdirectory also contains an `_index.md` file, which specifies the Markdown content for the subdirectory root page.
    - [`content/singleton/`](content/singleton/): One-off pages, such as `/about`, `/contact`, and `/newsletter`. [`404.md`](content/singleton/404.md) is the "page not found" page.
    - [`content/requests/`](content/requests/): One file per request we've filed.
    - [`content/datasets/`](content/datasets/): One file per dataset we've released.
    - [`content/documents/`](content/documents/): One file per non-data document set we've released.
- [`archetypes/`](archetypes/): Templates for new content files (see [Adding a page](#adding-a-page)).
- [`static/`](static/): Files copied to the site as-is, such as images, fonts, and the favicon.
- [`src/routes/`](src/routes/): One folder per kind of page. For example, [`src/routes/[section=section]/[slug]/`](src/routes/%5Bsection%3Dsection%5D/%5Bslug%5D/) renders each request, dataset, and document page, and its `rss.xml/` subfolder renders that page's RSS feed.
- [`src/lib/components/`](src/lib/components/): Reusable pieces of the layout, such as the footer, the "chip" motif that appears in several parts of the site, and the body of each request, dataset, and document page.
- [`src/lib/server/`](src/lib/server/): Code that reads the files in `content/` and renders their Markdown.
- [`src/lib/site.ts`](src/lib/site.ts): Site-wide settings, such as the title, description, and production URL.
- [`src/app.css`](src/app.css): The main CSS for the website.

### Writing content

Pages are written in Markdown, with YAML front matter at the top. A few things to know:

- Link to other pages on the site with root-relative links, e.g. `[get in touch](/contact/)`.
- Raw HTML is allowed in Markdown, which is how the newsletter signup form is embedded.
- Hugo shortcodes such as `{{< ref ... >}}` are no longer supported; the build will stop with an error that names the file if it finds one.
- Like before, pages with `draft: true` or a `date` in the future are not published.

### Adding a page

To start a new request, dataset, or document page from its template in `archetypes/`, run:

```
npm run new -- requests some-agency-database
```

This creates `content/requests/some-agency-database.md`, which will be published at `/requests/some-agency-database/`. New pages start out with `draft: true`; remove that line when the page is ready to publish.

### Updating Requests

When a request's status changes or there's another major development relating to it, you can reflect these changes in the file, by doing the following:

#### 1. Add an entry to the `updates:` frontmatter list 

The page layout for requests accepts an `updates:` field in the Markdown file's frontmatter. E.g., here's an excerpt from [`content/requests/acl-adult-maltreatment-reporting-system.md`](content/requests/acl-adult-maltreatment-reporting-system.md):

```
updates:
- date: 2024-05-14T10:30:00-04:00
  title: Records Published
  body: >-
    On May 14, 2024, the Data Liberation Project [published the responsive records](/datasets/national-adult-maltreatment-reporting-system), along with [documentation](https://docs.google.com/document/d/1gQVAWoC-vg__aN7YnZ_thkiCh2WbdCX9U0jIvrMiL5g/edit) describing what it has learned about them.
```

If the request's frontmatter does not already have an `updates:` field, you can add one. The field's type is a list of dictionaries, where each dictionary is an update and requires a `date`, `title`, and `body` field. To add the update, add a new dictionary entry. (The order does not matter; when rendering, the updates will be sorted by `date`.)

#### 2. Update the `last_updated:` field

This should match the date (without the time) of the new entry you added above.

#### 3. Update the `status:` field (optional)

If the status has changed in a substantial way (e.g., from Submitted to Acknowledged), update the `status:` field to reflect that.

### Updating Datasets / Documents

The process for updating dataset / document release pages is similar to that for updating requests, except that the `last_updated:` field should not necessarily match the most recent update, but *rather* the most recent date that *the DLP-published materials* were updated.

## Building The Site

### Install Node.js

This project requires [Node.js](https://nodejs.org/) 22.17 or newer (see [`.nvmrc`](.nvmrc)). Then install the dependencies:

```
npm install
```

### Commands

| Command | Make equivalent | What it does |
| --- | --- | --- |
| `npm run dev` | `make serve` | Serve the site locally at http://localhost:5173, updating as you edit |
| `npm run dev:future` | `make serve-future` | Same, but also shows future-dated pages |
| `npm run build` | `make build` | Build the static site into `build/` |
| `npm run preview` | | Serve the contents of `build/` locally |
| `npm run check` | | Check the code for type errors |

To include drafts, set `BUILD_DRAFTS=true`, e.g. `BUILD_DRAFTS=true npm run dev`.

While building, SvelteKit follows every internal link on the site. Links to pages that don't exist are listed as warnings in the build output (look for `prerender_http_error`), but they don't stop the build.

### Deployment

Every push to `main` builds the site and deploys it to GitHub Pages, using the workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

The site is served from the root of www.data-liberation-project.org. If GitHub Pages serves a copy of this repository from a subpath instead (e.g. a fork at `https://<owner>.github.io/<repo>/`), the workflow sets `BASE_PATH` so that links and assets still work.
