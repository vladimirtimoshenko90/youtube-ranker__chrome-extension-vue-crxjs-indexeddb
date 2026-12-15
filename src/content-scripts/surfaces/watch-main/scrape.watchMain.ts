import { authorFromDom, isChannelId } from '../../shared/scrape.util';
import {
	parseYtInitialDataScript,
	watchAuthorsFromYtInitialData
} from '../../shared/ytInitialData.util';

import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { urlUtils } from '@/infrastructure/utils/urlUtils';

/** First UC… under watch primary chrome — not whole-document (sidebar leftovers). */
function channelIdFromPrimaryInner(el_primaryInner: Element): string | null {
	for (const el_link of el_primaryInner.querySelectorAll('a[href*="/channel/"]')) {
		const id = el_link.getAttribute('href')?.match(/\/channel\/(UC[\w-]+)/)?.[1];
		if (isChannelId(id)) return id;
	}
	return null;
}

/** Read and parse script-tag `ytInitialData` from the page (DOM → object). */
function ytInitialDataFromPage(): unknown | null {
	const text = Array.from(document.querySelectorAll('script'))
		.map((el) => el.textContent ?? '')
		.find((t) => t.includes('ytInitialData'));
	if (!text) return null;
	return parseYtInitialDataScript(text);
}

/**
 * Authors: visible owner `/channel/UC…` (or primary-column UC + owner name),
 * else watch-shaped ytInitialData. No polymer.
 */
function watchMainAuthors(el_primaryInner: Element, videoId: string): AuthorInput[] {
	const el_channelName = el_primaryInner.querySelector('ytd-video-owner-renderer ytd-channel-name');
	if (el_channelName && !el_channelName.hasAttribute('hidden')) {
		const authorInfo = authorFromDom(
			el_channelName.querySelector('a'),
			channelIdFromPrimaryInner(el_primaryInner)
		);
		if (authorInfo) return [authorInfo];
	}

	return watchAuthorsFromYtInitialData(videoId, ytInitialDataFromPage());
}

/** Watch-page scrape. Caller must already know the URL is `/watch`. */
export function scrapeWatchMain(): ScrapedVideoData | null {
	const el_primaryInner = document.querySelector('#primary-inner');
	if (!el_primaryInner) return null;

	const videoId = urlUtils.queryParam('v')?.trim();
	if (!videoId) return null;

	const videoTitle = el_primaryInner.querySelector('#title h1')?.textContent?.trim();
	if (!videoTitle) return null;

	const authors = watchMainAuthors(el_primaryInner, videoId);
	if (!authors.length) return null;

	return { videoId, videoTitle, authors };
}
