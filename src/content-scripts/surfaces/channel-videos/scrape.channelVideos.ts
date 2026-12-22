import type { ScrapedAuthorData, ScrapeResult } from '../../shared/ScrapedVideoData';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeAuthorFromChannelHeader } from '../../shared/scrape.channelHeader';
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
 * Card byline is a card `/@…` author link.
 * A views/age first metadata row is a miss; header fallback runs after that miss.
 */
function authorFromCardByline(el: Element): ScrapedAuthorData | null {
	const el_byline = el.querySelector('a[href*="/@"]');
	return authorFromDom(el_byline);
}

/**
 * Authors from card chrome classification:
 * collab → lockup ytInitialData dialog listItems only;
 * single → card DOM `/@…`, then channel header name + `@handle`. No UC… as identity.
 */
function scrapeAuthors(el: Element, videoId: string): ScrapedAuthorData[] {
	if (isCollabChannelChrome(el)) {
		return scrapeAuthorsFromYtInitialData(videoId);
	}

	const authorInfo = authorFromCardByline(el);
	if (authorInfo) return [authorInfo];

	const headerAuthor = scrapeAuthorFromChannelHeader();
	return headerAuthor ? [headerAuthor] : [];
}

/**
 * Channel cards: classify single vs multi, then card DOM / header fallback.
 * Empty authors is success when id/title exist (no `missing-author`).
 */
export function scrapeChannelCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	const authors = scrapeAuthors(el, videoInfo.id);
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors };
}
