import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from './ScrapedVideoData';

const CHANNEL_ID_RE = /^UC[\w-]+$/;

export function isChannelId(id: string | null | undefined): id is string {
	return !!id && CHANNEL_ID_RE.test(id);
}

export function aliasFromPath(path: string | null | undefined): string | null {
	if (!path) return null;
	const match = path.match(/\/@([^/?#]+)/);
	return match ? decodeURIComponent(match[1]) : null;
}

export function aliasFromText(text: string | null | undefined): string | null {
	if (!text) return null;
	const match = text.replace(/[\u200e\u200f\u2066-\u2069]/g, '').match(/@([\w.-]+)/);
	return match ? match[1] : null;
}

export function videoIdFromHref(href: string | null | undefined): string | null {
	return href?.match(/[?&]v=([\w-]+)/)?.[1] ?? null;
}

/** First capture from polymer `.data` on el or nearby parents. */
function matchInNearbyData(el: Element, re: RegExp): string | null {
	let el_node: Element | null = el;
	for (let i = 0; i < 6 && el_node; i++) {
		const data =
			(el_node as Element & { data?: unknown; __data?: unknown }).data ??
			(el_node as Element & { __data?: unknown }).__data;
		if (data) {
			try {
				const match = JSON.stringify(data).match(re);
				if (match?.[1]) return match[1];
			} catch {
				/* circular polymer graphs */
			}
		}
		el_node = el_node.parentElement;
	}
	return null;
}

export function browseIdFromElementData(el: Element): string | null {
	const id = matchInNearbyData(el, /"browseId"\s*:\s*"(UC[\w-]+)"/);
	return isChannelId(id) ? id : null;
}

export function pageChannelId(): string | null {
	const fromMeta = document
		.querySelector('meta[itemprop="channelId"]')
		?.getAttribute('content')
		?.trim();
	if (isChannelId(fromMeta)) return fromMeta;

	const fromPath = window.location.pathname.match(/^\/channel\/(UC[\w-]+)/)?.[1];
	if (isChannelId(fromPath)) return fromPath;

	const fromMicroformat = document
		.querySelector('#microformat span[itemprop="author"] link[itemprop="url"]')
		?.getAttribute('href')
		?.match(/\/channel\/(UC[\w-]+)/)?.[1];
	return isChannelId(fromMicroformat) ? fromMicroformat : null;
}

/** Name + optional href; UC from `/channel/` or nearby `.data`. */
export function authorFromDom(
	el: Element | null | undefined,
	fallbackId?: string | null
): AuthorInput | null {
	if (!el) return null;

	// Selectors often match a metadata row; prefer an inner author link for href/name.
	const el_link =
		el.tagName === 'A'
			? el
			: el.querySelector('a[href*="/channel/"], a[href^="/@"], a[href]');
	const name = (el_link?.textContent ?? el.textContent)?.trim() ?? '';
	if (!name) return null;

	const href = (el_link ?? el).getAttribute?.('href')?.trim() ?? '';
	const id =
		href.match(/\/channel\/(UC[\w-]+)/)?.[1] ?? fallbackId ?? browseIdFromElementData(el);
	if (!isChannelId(id)) return null;

	return { id, name, alias: aliasFromPath(href) };
}

/** Shared scrape for `yt-lockup-view-model` cards. */
export function scrapeLockupCard(
	el: Element,
	authorSelector: string,
	fallbackAuthorId?: string | null
): ScrapedVideoData | null {
	const el_image = el.querySelector('a.ytLockupViewModelContentImage');
	const el_title = el.querySelector('a.ytLockupMetadataViewModelTitle');
	if (!el_image && !el_title) return null;

	const videoId =
		videoIdFromHref(el_title?.getAttribute('href')) ??
		videoIdFromHref(el_image?.getAttribute('href'));
	if (!videoId) return null;

	const rawTitle = matchInNearbyData(
		el,
		/"title"\s*:\s*\{\s*"content"\s*:\s*"((?:\\.|[^"\\])*)"/
	);
	const videoTitle =
		el_title?.textContent?.trim() ||
		el_title?.getAttribute('title')?.trim() ||
		(rawTitle ? rawTitle.replace(/\\"/g, '"') : '') ||
		videoId;

	const author = authorFromDom(el.querySelector(authorSelector), fallbackAuthorId);
	return { videoId, videoTitle, authors: author ? [author] : [] };
}

/** Walk YouTube command trees for browseEndpoint — watch-main collab scrape. */
export function browseEndpoint(
	node: unknown
): { browseId?: string; canonicalBaseUrl?: string } | null {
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
	if (record.navigationEndpoint) return browseEndpoint(record.navigationEndpoint);
	if (record.innertubeCommand) return browseEndpoint(record.innertubeCommand);
	return null;
}
