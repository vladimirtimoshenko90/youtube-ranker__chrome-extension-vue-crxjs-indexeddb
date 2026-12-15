import { authorFromDom } from '../../shared/scrape.util';

import type { AuthorInput } from '@/infrastructure/storage';
import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { urlUtils } from '@/infrastructure/utils/urlUtils';

/**
 * Authors from watch owner chrome only: visible channel-name `/@…`, else every
 * distinct `/@…` under the owner renderer (collab). No ytInitialData / UC.
 */
function scrapeAuthors(el_primaryInner: Element): AuthorInput[] {
	const el_owner =
		el_primaryInner.querySelector('ytd-video-owner-renderer') ??
		el_primaryInner.querySelector('#owner');
	if (!el_owner) return [];

	const el_channelName = el_owner.querySelector('ytd-channel-name');
	if (el_channelName && !el_channelName.hasAttribute('hidden')) {
		const authorInfo = authorFromDom(el_channelName.querySelector('a') ?? el_channelName);
		if (authorInfo) return [authorInfo];
	}

	const seen = new Set<string>();
	const authors: AuthorInput[] = [];
	for (const el_link of el_owner.querySelectorAll('a[href*="/@"]')) {
		const authorInfo = authorFromDom(el_link);
		if (!authorInfo || seen.has(authorInfo.alias)) continue;
		seen.add(authorInfo.alias);
		authors.push(authorInfo);
	}
	return authors;
}

/** Watch-page scrape. Caller must already know the URL is `/watch`. */
export function scrapeWatchMain(): ScrapedVideoData | null {
	const el_primaryInner = document.querySelector('#primary-inner');
	if (!el_primaryInner) return null;

	const videoId = urlUtils.queryParam('v')?.trim();
	if (!videoId) return null;

	const videoTitle = el_primaryInner.querySelector('#title h1')?.textContent?.trim();
	if (!videoTitle) return null;

	const authors = scrapeAuthors(el_primaryInner);
	if (!authors.length) return null;

	return { videoId, videoTitle, authors };
}
