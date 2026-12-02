/**
 * Front matter dates are kept as strings (e.g. "2024-05-14T10:30:00-04:00" or
 * "2024-05-14") and parsed here, so that they display in the time zone they
 * were written in. Converting to a JS Date first would shift them into the
 * build machine's time zone, which can change the displayed day.
 */
export interface ZonedDate {
	year: number;
	month: number; // 1–12
	day: number;
	hour: number;
	minute: number;
	second: number;
	/** Offset from UTC in minutes, e.g. -240 for -04:00. Date-only values are treated as UTC. */
	offset: number;
	/** Milliseconds since the epoch, for sorting and comparison. */
	time: number;
}

const DATE_RE =
	/^(\d{4})-(\d{2})-(\d{2})(?:[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|z|[+-]\d{2}:?\d{2})?$/;

const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function parseDate(value: unknown): ZonedDate | undefined {
	if (typeof value !== 'string') return undefined;
	const m = DATE_RE.exec(value.trim());
	if (!m) return undefined;

	const [year, month, day, hour, minute, second] = m.slice(1, 7).map((s) => Number(s ?? 0));
	let offset = 0;
	const tz = m[7];
	if (tz && tz.toUpperCase() !== 'Z') {
		const sign = tz[0] === '-' ? -1 : 1;
		const digits = tz.slice(1).replace(':', '');
		offset = sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2)));
	}

	const time = Date.UTC(year, month - 1, day, hour, minute, second) - offset * 60_000;
	return { year, month, day, hour, minute, second, offset, time };
}

/** "January 2, 2006" */
export function formatLong(d: ZonedDate): string {
	return `${MONTHS[d.month - 1]} ${d.day}, ${d.year}`;
}

/** "January 2006" */
export function formatMonthYear(d: ZonedDate): string {
	return `${MONTHS[d.month - 1]} ${d.year}`;
}

function formatOffset(offset: number, separator: string): string {
	const sign = offset < 0 ? '-' : '+';
	const abs = Math.abs(offset);
	return `${sign}${pad(Math.floor(abs / 60))}${separator}${pad(abs % 60)}`;
}

/** RFC 822 date for RSS: "Mon, 02 Jan 2006 15:04:05 -0700" */
export function formatRfc822(d: ZonedDate): string {
	const weekday = WEEKDAYS[new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()];
	const month = MONTHS[d.month - 1].slice(0, 3);
	return `${weekday}, ${pad(d.day)} ${month} ${d.year} ${pad(d.hour)}:${pad(d.minute)}:${pad(d.second)} ${formatOffset(d.offset, '')}`;
}

/** ISO 8601 for sitemaps: "2006-01-02T15:04:05-07:00" */
export function formatIso(d: ZonedDate): string {
	return `${d.year}-${pad(d.month)}-${pad(d.day)}T${pad(d.hour)}:${pad(d.minute)}:${pad(d.second)}${formatOffset(d.offset, ':')}`;
}
