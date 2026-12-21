import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';
import { lockupCollabAuthorsFromYtInitialData, parseYtInitialDataScript } from '../../shared/ytInitialData.util';

/** Collab chrome: avatar stack under the lockup card. */
function isCollabChannelChrome(el: Element): boolean {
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

/**
 * Authors from card chrome classification:
 * collab → lockup ytInitialData dialog listItems only;
 * single → card DOM `/@…` only. No UC… as identity.
 */
function scrapeAuthors(el: Element, videoId: string): ScrapedAuthorData[] {
	if (isCollabChannelChrome(el)) {
		return scrapeAuthorsFromYtInitialData(videoId);
	}

	const el_author = el.querySelector('.ytContentMetadataViewModelMetadataRow');
	const authorInfo = authorFromDom(el_author);
	return authorInfo ? [authorInfo] : [];
}

/**
 * Channel cards: classify single vs multi, then one author source.
 * Empty authors is success when id/title exist (no `missing-author`).
 */
export function scrapeChannelCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	const authors = scrapeAuthors(el, videoInfo.id);
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors };
}
