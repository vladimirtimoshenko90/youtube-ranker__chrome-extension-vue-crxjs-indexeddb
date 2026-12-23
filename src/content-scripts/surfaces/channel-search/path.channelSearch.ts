/**
 * True when `pathname` is a channel in-page search URL.
 * `/@handle/search` (exactly two segments) or `/channel/UC…/search` (exactly three).
 * Query string is not part of pathname and is ignored.
 */
export function isChannelSearchPath(pathname: string): boolean {
	const segments = pathname.split('/').filter(Boolean);

	if (segments.length === 2 && segments[0].startsWith('@') && segments[1] === 'search') {
		return true;
	}

	return (
		segments.length === 3 && segments[0] === 'channel' && /^UC[\w-]+$/.test(segments[1]) && segments[2] === 'search'
	);
}
