/**
 * Loads the Markdown files in /content.
 *
 *   content/_index.md                  → home page (/)
 *   content/<section>/_index.md        → section list page (/<section>/)
 *   content/<section>/<slug>.md        → detail page (/<section>/<slug>/)
 *   content/singleton/<slug>.md        → one-off page (/<slug>/)
 *   content/singleton/404.md           → not-found page (/404.html)
 *
 * Like Hugo, pages with `draft: true` or a `date` in the future are left out of
 * the build. Set BUILD_DRAFTS=true or BUILD_FUTURE=true to include them.
 */
import { parse as parseYaml } from 'yaml';
import { parseDate, type ZonedDate } from '#lib/dates.ts';
import { isSection, type Section } from '#lib/sections.ts';

/** Front matter fields used by the site. Dates are kept as strings; see #lib/dates. */
export interface FrontMatter {
	title?: string;
	date?: string;
	summary?: string;
	draft?: boolean;
	aliases?: string[];
	noindex?: boolean;
	noprepend_title?: boolean;
	last_updated?: string;
	updates?: { date: string; title: string; body: string }[];
	// requests
	agency?: string;
	status?: string;
	status_link?: string;
	date_resubmitted?: string;
	// datasets and documents
	data_through?: string | number;
	update_freq?: string;
	entrypoint?: { title: string; href: string };
}

export interface Update {
	date: ZonedDate;
	title: string;
	body: string;
}

interface BaseEntry {
	/** Source file, for error messages. */
	file: string;
	/** URL path without the base path, always with a trailing slash (except 404.html). */
	path: string;
	title: string;
	date?: ZonedDate;
	/** Front matter `summary`, as Markdown. */
	summary?: string;
	/** Page content, as Markdown. */
	body: string;
	params: FrontMatter;
}

export type Entry =
	| (BaseEntry & { kind: 'home' })
	| (BaseEntry & { kind: 'section'; section: Section })
	| (BaseEntry & {
			kind: 'page';
			section: Section;
			slug: string;
			date: ZonedDate;
			/** Newest first. */
			updates: Update[];
	  })
	| (BaseEntry & { kind: 'singleton'; slug: string });

export type SectionPage = Extract<Entry, { kind: 'page' }>;
export type Singleton = Extract<Entry, { kind: 'singleton' }>;

const BUILD_DRAFTS = process.env.BUILD_DRAFTS === 'true';
const BUILD_FUTURE = process.env.BUILD_FUTURE === 'true';
const NOT_FOUND_SLUG = '404';

const sources = import.meta.glob<string>('/content/**/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

class ContentError extends Error {
	constructor(file: string, message: string) {
		super(`${file}: ${message}`);
	}
}

function parseFile(file: string, raw: string): { params: FrontMatter; body: string } {
	const text = raw.replace(/\r\n?/g, '\n');
	const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
	let params: FrontMatter = {};
	if (match) {
		try {
			// YAML 1.2 core schema: dates stay strings, so they keep their time zone.
			params = parseYaml(match[1]) ?? {};
		} catch (e) {
			throw new ContentError(file, `invalid front matter: ${(e as Error).message}`);
		}
	}
	const body = match ? text.slice(match[0].length) : text;
	return { params, body };
}

function requireDate(file: string, value: unknown, field: string): ZonedDate {
	const date = parseDate(value);
	if (!date) {
		throw new ContentError(
			file,
			`"${field}" must be a date like 2024-05-14 or 2024-05-14T10:30:00-04:00 (got ${JSON.stringify(value)})`
		);
	}
	return date;
}

/** Returns null for drafts, which are skipped before any validation (like Hugo). */
function loadEntry(path: string, raw: string): Entry | null {
	const file = path.slice(1);
	const { params, body } = parseFile(file, raw);
	if (params.draft === true && !BUILD_DRAFTS) return null;

	if (/\{\{[<%]/.test(body)) {
		throw new ContentError(
			file,
			'Hugo shortcodes like {{< ref … >}} are not supported. Use a plain Markdown link (e.g. [text](/about/)) or raw HTML instead.'
		);
	}

	const parts = file.replace(/^content\//, '').replace(/\.md$/, '').split('/');
	const base = {
		file,
		title: params.title ?? '',
		date: parseDate(params.date),
		summary: params.summary,
		body,
		params
	};

	if (parts.length === 1 && parts[0] === '_index') {
		return { ...base, kind: 'home', path: '/' };
	}

	const [dir, slug] = parts;
	if (parts.length === 2 && dir === 'singleton') {
		const path = slug === NOT_FOUND_SLUG ? '/404.html' : `/${slug}/`;
		return { ...base, kind: 'singleton', slug, path };
	}

	if (parts.length === 2 && isSection(dir)) {
		if (slug === '_index') {
			return { ...base, kind: 'section', section: dir, path: `/${dir}/` };
		}
		if (!params.title) throw new ContentError(base.file, '"title" is required');
		const updates = (params.updates ?? []).map((update, i) => ({
			date: requireDate(base.file, update.date, `updates[${i}].date`),
			title: String(update.title ?? ''),
			body: String(update.body ?? '')
		}));
		updates.sort((a, b) => b.date.time - a.date.time);
		return {
			...base,
			kind: 'page',
			section: dir,
			slug,
			path: `/${dir}/${slug}/`,
			date: requireDate(base.file, params.date, 'date'),
			updates
		};
	}

	throw new ContentError(
		base.file,
		'unexpected location. Pages go in content/requests, content/datasets, content/documents or content/singleton.'
	);
}

function isPublished(entry: Entry | null): entry is Entry {
	if (!entry) return false;
	if (entry.date && entry.date.time > Date.now() && !BUILD_FUTURE) return false;
	return true;
}

/** Newest first, then by title, like Hugo's default page order. */
function byDateDesc(a: SectionPage, b: SectionPage): number {
	return (
		b.date.time - a.date.time ||
		a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }) ||
		a.file.localeCompare(b.file)
	);
}

const entries = Object.entries(sources)
	.map(([file, raw]) => loadEntry(file, raw))
	.filter(isPublished);

const pages = entries.filter((e): e is SectionPage => e.kind === 'page').sort(byDateDesc);
const singletons = entries.filter((e): e is Singleton => e.kind === 'singleton');

function findIndex<K extends 'home' | 'section'>(kind: K, section?: Section) {
	const entry = entries.find((e) => e.kind === kind && (!section || ('section' in e && e.section === section)));
	if (!entry) {
		throw new Error(`Missing content/${section ? `${section}/` : ''}_index.md`);
	}
	return entry as Extract<Entry, { kind: K }>;
}

export function getHome() {
	return findIndex('home');
}

export function getSectionIndex(section: Section) {
	return findIndex('section', section);
}

/** Every published detail page across all sections, newest first. */
export function getAllPages(): SectionPage[] {
	return pages;
}

export function getSectionPages(section: Section): SectionPage[] {
	return pages.filter((p) => p.section === section);
}

export function getPage(section: Section, slug: string): SectionPage | undefined {
	return pages.find((p) => p.section === section && p.slug === slug);
}

/** One-off pages such as /about/, excluding the 404 page. */
export function getSingletons(): Singleton[] {
	return singletons.filter((s) => s.slug !== NOT_FOUND_SLUG);
}

export function getSingleton(slug: string): Singleton | undefined {
	return getSingletons().find((s) => s.slug === slug);
}

export function getNotFoundPage(): Singleton {
	const page = singletons.find((s) => s.slug === NOT_FOUND_SLUG);
	if (!page) throw new Error(`Missing content/singleton/${NOT_FOUND_SLUG}.md`);
	return page;
}

/**
 * Old URLs listed in a page's `aliases` front matter, mapped to the page's
 * current path. Keys are normalized to end with a slash.
 */
export function getAliases(): Map<string, string> {
	const aliases = new Map<string, string>();
	for (const entry of entries) {
		for (const alias of entry.params.aliases ?? []) {
			const path = alias.replace(/\/?$/, '/');
			// Only these shapes have a route that can serve the redirect.
			const segments = path.split('/').filter(Boolean);
			const ok = segments.length === 1 || (segments.length === 2 && isSection(segments[0]));
			if (!ok) {
				throw new ContentError(
					entry.file,
					`alias "${alias}" must look like /<slug> or /<section>/<slug>, where <section> is requests, datasets or documents`
				);
			}
			aliases.set(path, entry.path);
		}
	}
	return aliases;
}
