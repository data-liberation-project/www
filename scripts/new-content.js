// Create a new content file from a template in archetypes/ (replaces `hugo new`).
//
//   npm run new -- requests some-agency-database
//
// The template is archetypes/<section>.md, or archetypes/default.md if there
// isn't one. These placeholders are filled in:
//   {{ now }}    current time, e.g. 2026-12-02T13:45:00-05:00
//   {{ today }}  current date, e.g. 2026-12-02
//   {{ title }}  the slug in title case, e.g. "Some Agency Database"
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SECTIONS = ['requests', 'datasets', 'documents', 'singleton'];
const [section, slug] = process.argv.slice(2);

if (!SECTIONS.includes(section) || !slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
	console.error(
		[
			'Usage: npm run new -- <section> <slug>',
			`  section: ${SECTIONS.join(', ')}`,
			'  slug:    lowercase words separated by hyphens; this becomes the URL'
		].join('\n')
	);
	process.exit(1);
}

const target = `content/${section}/${slug}.md`;
if (existsSync(target)) {
	console.error(`${target} already exists.`);
	process.exit(1);
}

const template = existsSync(`archetypes/${section}.md`)
	? `archetypes/${section}.md`
	: 'archetypes/default.md';

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const offset = -now.getTimezoneOffset();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const timestamp =
	`${today}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}` +
	`${offset < 0 ? '-' : '+'}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
const title = slug
	.split('-')
	.map((word) => word[0].toUpperCase() + word.slice(1))
	.join(' ');

const content = readFileSync(template, 'utf8')
	.replaceAll('{{ now }}', timestamp)
	.replaceAll('{{ today }}', today)
	.replaceAll('{{ title }}', title);

writeFileSync(target, content);
console.log(`Created ${target} from ${template}.`);
if (/^draft: true$/m.test(content)) {
	console.log('It has `draft: true`, so it won’t be published until you remove that line.');
}
