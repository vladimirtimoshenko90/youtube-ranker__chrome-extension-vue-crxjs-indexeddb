import {
	aliasFromPath,
	aliasFromText,
	authorFromDom,
	browseEndpoint,
	browseIdFromElementData,
	isChannelId,
	pageChannelId
} from '../../shared/scrapeUtils';

import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { urlUtils } from '@/infrastructure/utils/urlUtils';

/** Authors from a videoOwnerRenderer-shaped object (collab dialog list or single owner). */
function authorsFromOwnerRenderer(owner: unknown): AuthorInput[] {
	if (!owner || typeof owner !== 'object') return [];
	const data = owner as any;

	const listItems =
		data.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel?.customContent
			?.listViewModel?.listItems;

	if (Array.isArray(listItems)) {
		const authors: AuthorInput[] = [];
		const seen = new Set<string>();
		for (const item of listItems) {
			const title = item?.listItemViewModel?.title;
			const subtitle = item?.listItemViewModel?.subtitle;
			const browse = browseEndpoint(title);
			const id = browse?.browseId as string | undefined;
			const name = (title?.content as string | undefined)?.trim();
			if (!isChannelId(id) || !name || seen.has(id)) continue;
			seen.add(id);
			authors.push({
				id,
				name,
				alias: aliasFromPath(browse?.canonicalBaseUrl) ?? aliasFromText(subtitle?.content)
			});
		}
		if (authors.length) return authors;
	}

	const browse = browseEndpoint(data.navigationEndpoint) ?? browseEndpoint(data.title?.runs?.[0]);
	const name = (data.title?.runs?.[0]?.text as string | undefined)?.trim() ?? '';
	if (!isChannelId(browse?.browseId) || !name) return [];
	return [{ id: browse.browseId, name, alias: aliasFromPath(browse.canonicalBaseUrl) }];
}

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

		const contents = data?.contents?.twoColumnWatchNextResults?.results?.results?.contents ?? [];
		for (const item of contents) {
			const authors = authorsFromOwnerRenderer(item?.videoSecondaryInfoRenderer?.owner?.videoOwnerRenderer);
			if (authors.length) return authors;
		}
	} catch {
		/* ignore unusable payload */
	}
	return [];
}

/** First UC… under watch primary chrome — not whole-document (sidebar/home leftovers). */
function channelIdFromPrimaryInner(el_primaryInner: Element): string | null {
	for (const el_link of el_primaryInner.querySelectorAll('a[href*="/channel/"]')) {
		const id = el_link.getAttribute('href')?.match(/\/channel\/(UC[\w-]+)/)?.[1];
		if (isChannelId(id)) return id;
	}
	return null;
}

function watchMainAuthors(el_primaryInner: Element, videoId: string): AuthorInput[] {
	const el_owner = document.querySelector('ytd-video-owner-renderer') as
		| (Element & { data?: unknown })
		| null;
	const fromOwnerData = authorsFromOwnerRenderer(el_owner?.data);
	if (fromOwnerData.length) return fromOwnerData;

	const fromInitial = watchMainAuthorsFromYtInitialData(videoId);
	if (fromInitial.length) return fromInitial;

	const el_channelName = el_primaryInner.querySelector('ytd-video-owner-renderer ytd-channel-name');
	if (!el_channelName || el_channelName.hasAttribute('hidden')) return [];
	const el_link = el_channelName.querySelector('a.yt-simple-endpoint, a');

	const fallbackId =
		pageChannelId() ??
		(el_owner ? browseIdFromElementData(el_owner) : null) ??
		(el_link ? browseIdFromElementData(el_link) : null) ??
		channelIdFromPrimaryInner(el_primaryInner);
	const author = authorFromDom(el_link, fallbackId);
	return author ? [author] : [];
}

/** Watch-page scrape. Caller must already know the URL is `/watch`. */
export function scrapeWatchMain(): ScrapedVideoData | null {
	const el_primaryInner = document.querySelector('#primary-inner');
	if (!el_primaryInner) return null;

	const videoId = urlUtils.queryParam('v')?.trim();
	if (!videoId) return null;

	const videoTitle = (
		el_primaryInner.querySelector('#title h1') ??
		el_primaryInner.querySelector('#title-row h1') ??
		el_primaryInner.querySelector('h1.ytd-watch-metadata')
	)?.textContent?.trim();
	if (!videoTitle) return null;

	const authors = watchMainAuthors(el_primaryInner, videoId);
	if (!authors.length) return null;

	return { videoId, videoTitle, authors };
}
