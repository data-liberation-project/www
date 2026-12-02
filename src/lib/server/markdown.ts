/**
 * Markdown rendering, configured to match the output of Hugo's Goldmark renderer
 * (which this site used before moving to SvelteKit) as closely as is practical.
 */
import MarkdownIt, { type StateCore } from 'markdown-it';
import footnote from 'markdown-it-footnote';
import { localHref } from '#lib/paths.ts';
import { permalink } from '#lib/site.ts';

export interface RenderOptions {
	/** Rewrite root-relative links to absolute production URLs (for RSS). */
	absoluteLinks?: boolean;
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });

// markdown-it's "replacements" rule also turns (c), (r) and (tm) into symbols,
// which mangles FOIA citations like "Exemption 7(C)". Goldmark only converts
// dashes and ellipses, so we disable it and do just that ourselves.
md.disable('replacements');
md.core.ruler.after('replacements', 'dashes_and_ellipses', dashesAndEllipses);

// markdown-it only curls quotes that come in matched pairs. Goldmark also curls
// a lone opening quote, which shows up when content mixes straight and curly
// quotes (e.g. `program "providing … homes.”`).
md.core.ruler.after('smartquotes', 'unpaired_quotes', unpairedQuotes);

// Goldmark only auto-links URLs with a scheme, "www." hosts, and email
// addresses. markdown-it would also link bare domains like "data.gov".
const matchLinks = md.linkify.match.bind(md.linkify);
md.linkify.match = (text) =>
	matchLinks(text)?.filter((link) => link.schema !== '' || /^www\./i.test(link.raw)) ?? null;

md.use(footnote);
// Match Goldmark's footnote markup: "1" rather than "[1]", and #fn:1 / #fnref:1 anchors.
type FootnoteMeta = { id: number; subId: number };
md.renderer.rules.footnote_caption = (tokens, idx) => {
	const { id, subId } = tokens[idx].meta as FootnoteMeta;
	return String(id + 1) + (subId > 0 ? `:${subId}` : '');
};
md.renderer.rules.footnote_anchor_name = (tokens, idx) =>
	`:${(tokens[idx].meta as FootnoteMeta).id + 1}`;
// Keep the ↩ back-link on the same line as the end of the footnote.
const renderBackref = md.renderer.rules.footnote_anchor!;
md.renderer.rules.footnote_anchor = (...args) => renderBackref(...args).replace(/^ /, '&#160;');

md.core.ruler.after('inline', 'heading_ids', headingIds);
md.core.ruler.push('local_urls', localUrls);

/** Render a Markdown document to HTML. */
export function renderMarkdown(src: string, options: RenderOptions = {}): string {
	return md.render(src, { ...options });
}

/**
 * Render a short Markdown string, such as a title or summary. Like Hugo's
 * `markdownify`, the wrapping <p> is removed if the result is a single paragraph.
 */
export function markdownify(src: string, options: RenderOptions = {}): string {
	let html = renderMarkdown(src, options).trim();
	if (html.split('<p>').length === 2 && html.startsWith('<p>') && html.endsWith('</p>')) {
		html = html.slice('<p>'.length, -'</p>'.length).trim();
	}
	return html;
}

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' '
};

/** Strip tags from HTML and decode entities, for <meta> descriptions and the like. */
export function plainText(html: string): string {
	return html
		.replace(/<[^>]*>/g, '')
		.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
			if (name[0] === '#') {
				const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
				return String.fromCodePoint(code);
			}
			return NAMED_ENTITIES[name.toLowerCase()] ?? entity;
		})
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Port of Hugo's `urlize`, used for update anchors like "#update-records-published".
 * These anchors are also the GUIDs in the per-page RSS feeds, so changing how
 * they're generated would make feed readers re-announce every update.
 */
export function urlize(text: string): string {
	const chars = [...text];
	let out = '';
	let prependHyphen = false;
	let wasHyphen = false;

	chars.forEach((ch, i) => {
		const allowed =
			/[\p{L}\p{Nd}\p{M}._~#+/\\@-]/u.test(ch) ||
			(ch === '%' && /^[0-9a-f]{2}$/i.test(chars.slice(i + 1, i + 3).join('')));

		if (allowed) {
			wasHyphen = ch === '-';
			if (prependHyphen) {
				if (!wasHyphen) out += '-';
				prependHyphen = false;
			}
			out += ch;
		} else if (out.length > 0 && !wasHyphen && /\s/u.test(ch)) {
			prependHyphen = true;
		}
	});

	return out.toLowerCase().replace(/[^\x00-\x7f]/gu, (ch) => encodeURIComponent(ch));
}

/** Goldmark's "github" heading ID style. */
function headingSlug(text: string): string {
	let slug = '';
	for (const ch of text.trim()) {
		if (ch === '-' || ch === ' ') slug += '-';
		else if (/[\p{L}\p{Nd}_]/u.test(ch)) slug += ch.toLowerCase();
	}
	return slug || 'heading';
}

function headingIds(state: StateCore) {
	const used = new Set<string>();
	state.tokens.forEach((token, i) => {
		if (token.type !== 'heading_open') return;
		const text = (state.tokens[i + 1].children ?? [])
			.filter((child) => child.type === 'text' || child.type === 'code_inline')
			.map((child) => child.content)
			.join('');
		const base = headingSlug(text);
		let id = base;
		for (let n = 1; used.has(id); n++) id = `${base}-${n}`;
		used.add(id);
		token.attrSet('id', id);
	});
}

function dashesAndEllipses(state: StateCore) {
	for (const block of state.tokens) {
		let insideAutolink = 0;
		for (const token of block.children ?? []) {
			if (token.type === 'link_open' && token.info === 'auto') insideAutolink++;
			else if (token.type === 'link_close' && token.info === 'auto') insideAutolink--;
			else if (token.type === 'text' && insideAutolink === 0) {
				token.content = token.content
					.replace(/---/g, '—')
					.replace(/--/g, '–')
					.replace(/\.\.\./g, '…');
			}
		}
	}
}

function unpairedQuotes(state: StateCore) {
	for (const block of state.tokens) {
		const children = block.children ?? [];
		let insideAutolink = 0;
		children.forEach((token, i) => {
			if (token.type === 'link_open' && token.info === 'auto') insideAutolink++;
			else if (token.type === 'link_close' && token.info === 'auto') insideAutolink--;
			if (token.type !== 'text' || insideAutolink > 0 || !token.content.includes('"')) return;

			// The character before this token, for quotes at the very start of it.
			const previous = children
				.slice(0, i)
				.reverse()
				.find((t) => t.content || t.type.endsWith('break'));
			const before = previous?.type.endsWith('break') ? ' ' : (previous?.content.slice(-1) ?? ' ');

			token.content = token.content.replace(/"(?=\S)/g, (quote, offset: number, text: string) => {
				const prev = offset === 0 ? before : text[offset - 1];
				return /[\s([{–—]/u.test(prev) ? '“' : quote;
			});
		});
	}
}

/** Point root-relative links (e.g. "/datasets/foo/") at the right place. */
function localUrls(state: StateCore) {
	const { absoluteLinks } = state.env as RenderOptions;
	for (const block of state.tokens) {
		for (const token of block.children ?? []) {
			const attr = token.type === 'link_open' ? 'href' : token.type === 'image' ? 'src' : null;
			const url = attr && token.attrGet(attr);
			if (attr && typeof url === 'string' && url.startsWith('/') && !url.startsWith('//')) {
				token.attrSet(attr, absoluteLinks ? permalink(url) : localHref(url));
			}
		}
	}
}
