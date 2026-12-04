import type { AuthorInput } from '@/infrastructure/storage';
import { urlUtils } from '@/infrastructure/utils/urlUtils';
import type { ScrapedVideoData } from './ScrapedVideoData';

const CHANNEL_ID_RE = /^UC[\w-]+$/;

// ---------------------------------------------------------------------------
// Shared (reuse from other surfaces later)
// ---------------------------------------------------------------------------

function aliasFromPath(path: string | null | undefined): string | null {
	if (!path) return null;
	const match = path.match(/^\/@([^/?#]+)/);
	return match ? decodeURIComponent(match[1]) : null;
}

function aliasFromText(text: string | null | undefined): string | null {
	if (!text) return null;
	const match = text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').match(/@([\w.-]+)/);
	return match ? match[1] : null;
}

/** Walk YouTube command trees for browseEndpoint { browseId, canonicalBaseUrl }. */
function browseEndpoint(node: unknown): { browseId?: string; canonicalBaseUrl?: string } | null {
	if (!node || typeof node !== 'object') return null;
	const record = node as Record<string, unknown>;
	const direct = record.browseEndpoint as
		| { browseId?: string; canonicalBaseUrl?: string }
		| undefined;
	if (direct?.browseId) return direct;

	const nested = (record.onTap as { innertubeCommand?: unknown } | undefined)?.innertubeCommand;
	if (nested) return browseEndpoint(nested);

	for (const run of (record.commandRuns as unknown[] | undefined) ?? []) {
		const found = browseEndpoint(run);
		if (found?.browseId) return found;
	}
	return null;
}

/**
 * Authors from a videoOwnerRenderer-shaped object (collab dialog list or single owner).
 * Shared: any surface that can reach this JSON can reuse it.
 */
function authorsFromOwnerRenderer(owner: unknown): AuthorInput[] {
	if (!owner || typeof owner !== 'object') return [];
	const data = owner as any;

	const listItems =
		data.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy?.inlineContent
			?.dialogViewModel?.customContent?.listViewModel?.listItems;

	if (Array.isArray(listItems)) {
		const authors: AuthorInput[] = [];
		const seen = new Set<string>();
		for (const item of listItems) {
			const title = item?.listItemViewModel?.title;
			const subtitle = item?.listItemViewModel?.subtitle;
			const browse = browseEndpoint(title);
			const id = browse?.browseId as string | undefined;
			const name = (title?.content as string | undefined)?.trim();
			if (!id || !CHANNEL_ID_RE.test(id) || !name || seen.has(id)) continue;
			seen.add(id);
			authors.push({
				id,
				name,
				alias: aliasFromPath(browse?.canonicalBaseUrl) ?? aliasFromText(subtitle?.content)
			});
		}
		if (authors.length) return authors;
	}

	const browse =
		browseEndpoint(data.navigationEndpoint) ?? browseEndpoint(data.title?.runs?.[0]);
	const name = (data.title?.runs?.[0]?.text as string | undefined)?.trim() ?? '';
	if (!browse?.browseId || !CHANNEL_ID_RE.test(browse.browseId) || !name) return [];
	return [{ id: browse.browseId, name, alias: aliasFromPath(browse.canonicalBaseUrl) }];
}

function authorFromChannelAnchor(link: Element): AuthorInput | null {
	const href = link.getAttribute('href')?.trim() ?? '';
	const name = link.textContent?.trim() ?? '';
	if (!name) return null;

	const id =
		href.match(/\/channel\/(UC[\w-]+)/)?.[1] ??
		document
			.querySelector('#microformat span[itemprop="author"] link[itemprop="url"]')
			?.getAttribute('href')
			?.match(/\/channel\/(UC[\w-]+)/)?.[1] ??
		document.querySelector('meta[itemprop="channelId"]')?.getAttribute('content') ??
		null;
	if (!id || !CHANNEL_ID_RE.test(id)) return null;

	let alias: string | null = null;
	try {
		const path = href.startsWith('/') ? href : new URL(href, 'https://www.youtube.com').pathname;
		alias = aliasFromPath(path);
	} catch {
		alias = null;
	}
	return { id, name, alias };
}

// ---------------------------------------------------------------------------
// Watch main
// ---------------------------------------------------------------------------

function watchMainAuthorsFromYtInitialData(videoId: string): AuthorInput[] {
	const text = Array.from(document.querySelectorAll('script'))
		.map((el) => el.textContent ?? '')
		.find((t) => t.includes('ytInitialData'));
	if (!text) return [];

	const marker = 'ytInitialData = ';
	const start = text.indexOf(marker);
	if (start === -1) return [];

	const braceAt = start + marker.length;
	if (text[braceAt] !== '{') return [];

	let depth = 0;
	let inString = false;
	let escaped = false;
	let end = -1;
	for (let i = braceAt; i < text.length; i++) {
		const ch = text[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === '\\') escaped = true;
			else if (ch === '"') inString = false;
			continue;
		}
		if (ch === '"') inString = true;
		else if (ch === '{') depth++;
		else if (ch === '}') {
			depth--;
			if (depth === 0) {
				end = i;
				break;
			}
		}
	}
	if (end === -1) return [];

	try {
		const data = JSON.parse(text.slice(braceAt, end + 1));
		const dataVideoId = data?.currentVideoEndpoint?.watchEndpoint?.videoId;
		if (dataVideoId && dataVideoId !== videoId) return [];

		const contents =
			data?.contents?.twoColumnWatchNextResults?.results?.results?.contents ?? [];
		for (const item of contents) {
			const authors = authorsFromOwnerRenderer(
				item?.videoSecondaryInfoRenderer?.owner?.videoOwnerRenderer
			);
			if (authors.length) return authors;
		}
	} catch {
		/* ignore unusable payload */
	}
	return [];
}

function watchMainAuthors(primaryInner: Element, videoId: string): AuthorInput[] {
	const owner = document.querySelector('ytd-video-owner-renderer') as
		| (Element & { data?: unknown })
		| null;
	const fromOwnerData = authorsFromOwnerRenderer(owner?.data);
	if (fromOwnerData.length) return fromOwnerData;

	const fromInitial = watchMainAuthorsFromYtInitialData(videoId);
	if (fromInitial.length) return fromInitial;

	const channelName = primaryInner.querySelector('ytd-video-owner-renderer ytd-channel-name');
	if (!channelName || channelName.hasAttribute('hidden')) return [];
	const link = channelName.querySelector('a.yt-simple-endpoint, a');
	const author = link ? authorFromChannelAnchor(link) : null;
	return author ? [author] : [];
}

/** Watch-page scrape. Caller must already know the URL is `/watch`. */
export function scrapeWatchMain(): ScrapedVideoData | null {
	const primaryInner = document.querySelector('#primary-inner');
	if (!primaryInner) return null;

	const videoId = urlUtils.queryParam('v')?.trim();
	if (!videoId) return null;

	const videoTitle = (
		primaryInner.querySelector('#title h1') ??
		primaryInner.querySelector('#title-row h1') ??
		primaryInner.querySelector('h1.ytd-watch-metadata')
	)?.textContent?.trim();
	if (!videoTitle) return null;

	const authors = watchMainAuthors(primaryInner, videoId);
	if (!authors.length) return null;

	return { videoId, videoTitle, authors };
}
