import { authorFromDom } from '../../shared/scrape.util';
import { parseYtInitialDataScript, watchAuthorsFromYtInitialData } from '../../shared/ytInitialData.util';

import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { urlUtils } from '@/infrastructure/utils/urlUtils';

/** Collab chrome: classic `ytd-channel-name` missing or hidden. */
function isCollabOwnerChrome(el_owner: Element): boolean {
	const el_channelName = el_owner.querySelector('ytd-channel-name');
	return !el_channelName || el_channelName.hasAttribute('hidden');
}

/** Authors from watch-shaped script `ytInitialData` collab dialog listItems. */
function scrapeAuthorsFromYtInitialData(videoId: string): ScrapedAuthorData[] {
	for (const el_script of document.querySelectorAll('script')) {
		const text = el_script.textContent ?? '';
		if (!text.includes('ytInitialData')) continue;
		const data = parseYtInitialDataScript(text);
		if (!data) continue;
		const authors = watchAuthorsFromYtInitialData(videoId, data);
		if (authors.length) return authors;
	}
	return [];
}

/**
 * Authors from owner chrome classification:
 * collab → watch-shaped ytInitialData listItems only;
 * single → owner DOM `/@…` only. No UC… as identity.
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

	const authorInfo = authorFromDom(el_channelName.querySelector('a') ?? el_channelName);
	return authorInfo ? [authorInfo] : [];
}

/** Watch-page scrape. Caller must already know the URL is `/watch`. */
export function scrapeWatchMain(): ScrapeResult {
	const videoId = urlUtils.queryParam('v')?.trim();
	if (!videoId) return { reason: 'missing-video-id' };

	const el_primaryInner = document.querySelector('#primary-inner');
	if (!el_primaryInner) return { reason: 'missing-video-title' };

	const videoTitle = el_primaryInner.querySelector('#title h1')?.textContent?.trim();
	if (!videoTitle) return { reason: 'missing-video-title' };

	const authors = scrapeAuthors(el_primaryInner, videoId);
	if (!authors.length) return { reason: 'missing-author' };

	return { videoId, videoTitle, authors };
}
