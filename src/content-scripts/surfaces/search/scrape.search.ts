import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';
import { parseYtInitialDataScript, videoRendererCollabAuthorsFromYtInitialData } from '../../shared/ytInitialData.util';

/** Collab chrome: avatar stack under the search row. */
function isCollabSearchChrome(el: Element): boolean {
	return !!el.querySelector('yt-avatar-stack-view-model');
}

/** Authors from search-shaped script `ytInitialData` videoRenderer collab dialog listItems. */
function scrapeAuthorsFromYtInitialData(videoId: string): ScrapedAuthorData[] {
	for (const el_script of document.querySelectorAll('script')) {
		const text = el_script.textContent ?? '';
		if (!text.includes('ytInitialData')) continue;
		const data = parseYtInitialDataScript(text);
		if (!data) continue;
		const authors = videoRendererCollabAuthorsFromYtInitialData(videoId, data);
		if (authors.length) return authors;
	}
	return [];
}

/**
 * Search: classify single vs multi.
 * Single-author → DOM `/@…` only (`missing-author` on miss).
 * Collab → videoRenderer ytInitialData dialog aliases only.
 * Empty authors is success on collab when id/title exist.
 */
export function scrapeSearchCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a#video-title');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	if (isCollabSearchChrome(el)) {
		const authors = scrapeAuthorsFromYtInitialData(videoInfo.id);
		return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors };
	}

	const el_author = el.querySelector('ytd-channel-name a');
	const authorInfo = authorFromDom(el_author);
	if (!authorInfo) return { reason: 'missing-author' };

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
