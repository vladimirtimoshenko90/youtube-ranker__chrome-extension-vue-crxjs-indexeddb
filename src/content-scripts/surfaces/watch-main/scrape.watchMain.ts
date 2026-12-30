import { aliasFromPath, authorFromDom } from '../../shared/scrape.util';
import {
	lockupCollabAuthorsFromYtInitialData,
	parseYtInitialDataScript,
	videoRendererCollabAuthorsFromYtInitialData,
	watchAuthorsFromYtInitialData
} from '../../shared/ytInitialData.util';

import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { livePathVideoId } from './path.watchMain';
import { urlUtils } from '@/infrastructure/utils/urlUtils';

/** Collab chrome: classic `ytd-channel-name` missing or hidden. */
function isCollabOwnerChrome(el_owner: Element): boolean {
	const el_channelName = el_owner.querySelector('ytd-channel-name');
	return !el_channelName || el_channelName.hasAttribute('hidden');
}

/**
 * Authors from one parsed `ytInitialData`: watch-shaped owner dialog first,
 * then SPA-navigation card shapes (`videoRenderer` / lockup) for the current
 * video id — first non-empty result wins.
 */
function authorsFromYtInitialDataShapes(videoId: string, data: unknown): ScrapedAuthorData[] {
	const watchAuthors = watchAuthorsFromYtInitialData(videoId, data);
	if (watchAuthors.length) return watchAuthors;

	const videoRendererAuthors = videoRendererCollabAuthorsFromYtInitialData(videoId, data);
	if (videoRendererAuthors.length) return videoRendererAuthors;

	return lockupCollabAuthorsFromYtInitialData(videoId, data);
}

/** Authors from script `ytInitialData` collab dialog listItems (any shape). */
function scrapeAuthorsFromYtInitialData(videoId: string): ScrapedAuthorData[] {
	for (const el_script of document.querySelectorAll('script')) {
		const text = el_script.textContent ?? '';
		if (!text.includes('ytInitialData')) continue;
		const data = parseYtInitialDataScript(text);
		if (!data) continue;
		const authors = authorsFromYtInitialDataShapes(videoId, data);
		if (authors.length) return authors;
	}
	return [];
}

/**
 * Fallback for a channel-name link that carries no `/@…` handle (e.g. a
 * `/channel/UC…` URL): alias from the `a[href*="/@"]` elsewhere in the owner
 * chrome (the avatar link), name from the channel-name anchor text.
 */
function authorFromOwnerAvatarFallback(
	el_owner: Element,
	el_channelNameLink: Element | null
): ScrapedAuthorData | null {
	const el_handleLink = el_owner.querySelector('a[href*="/@"]');
	if (!el_handleLink) return null;

	const alias = aliasFromPath(el_handleLink.getAttribute('href'));
	if (!alias) return null;

	const name = el_channelNameLink?.textContent?.trim() ?? '';
	if (!name) return null;

	return { alias, name };
}

/**
 * Authors from owner chrome classification:
 * collab → ytInitialData collab dialog listItems (watch-shaped first, then
 * SPA-navigation card shapes); single → owner DOM `/@…` only. No UC… as identity.
 */
function scrapeAuthors(el_primaryInner: Element, videoId: string): ScrapedAuthorData[] {
	const el_owner =
		el_primaryInner.querySelector('ytd-video-owner-renderer') ?? el_primaryInner.querySelector('#owner');
	if (!el_owner) return [];

	if (isCollabOwnerChrome(el_owner)) {
		return scrapeAuthorsFromYtInitialData(videoId);
	}

	const el_channelName = el_owner.querySelector('ytd-channel-name');
	if (!el_channelName) return [];

	const el_channelNameLink = el_channelName.querySelector('a');
	const authorInfo = authorFromDom(el_channelNameLink ?? el_channelName);
	if (authorInfo) return [authorInfo];

	const fallbackInfo = authorFromOwnerAvatarFallback(el_owner, el_channelNameLink);
	return fallbackInfo ? [fallbackInfo] : [];
}

/** Watch-page scrape. Caller must already know the URL is a watch-main path. */
export function scrapeWatchMain(): ScrapeResult {
	const videoId = (livePathVideoId(window.location.pathname) ?? urlUtils.queryParam('v'))?.trim();
	if (!videoId) return { reason: 'missing-video-id' };

	const el_primaryInner = document.querySelector('#primary-inner');
	if (!el_primaryInner) return { reason: 'missing-video-title' };

	const videoTitle = el_primaryInner.querySelector('#title h1')?.textContent?.trim();
	if (!videoTitle) return { reason: 'missing-video-title' };

	const authors = scrapeAuthors(el_primaryInner, videoId);
	if (!authors.length) return { reason: 'missing-author' };

	return { videoId, videoTitle, authors };
}
