import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';
import { lockupCollabAuthorsFromYtInitialData, parseYtInitialDataScript } from '../../shared/ytInitialData.util';

/** Collab chrome: avatar stack under the lockup card. */
function isCollabHomeChrome(el: Element): boolean {
	return !!el.querySelector('yt-avatar-stack-view-model');
}

/** Authors from lockup-shaped script `ytInitialData` collab dialog listItems. */
function scrapeAuthorsFromYtInitialData(videoId: string): ScrapedAuthorData[] {
	for (const el_script of document.querySelectorAll('script')) {
		const text = el_script.textContent ?? '';
		if (!text.includes('ytInitialData')) continue;
		const data = parseYtInitialDataScript(text);
		if (!data) continue;
		const authors = lockupCollabAuthorsFromYtInitialData(videoId, data);
		if (authors.length) return authors;
	}
	return [];
}

/** Card byline is a home metadata `/@…` author link. */
function authorFromCardByline(el: Element): ScrapedAuthorData | null {
	const el_author = el.querySelector('.ytLockupMetadataViewModelMetadata a');
	return authorFromDom(el_author);
}

/**
 * Home: classify single vs multi.
 * Single-author → DOM `/@…` only (`missing-author` on miss).
 * Collab → lockup ytInitialData dialog aliases only.
 * Empty authors is success on collab when id/title exist.
 */
export function scrapeHomeCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	if (isCollabHomeChrome(el)) {
		const authors = scrapeAuthorsFromYtInitialData(videoInfo.id);
		return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors };
	}

	const authorInfo = authorFromCardByline(el);
	if (!authorInfo) return { reason: 'missing-author' };
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
