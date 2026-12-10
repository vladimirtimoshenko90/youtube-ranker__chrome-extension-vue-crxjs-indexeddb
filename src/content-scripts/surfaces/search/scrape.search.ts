import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoIdFromHref } from '../../shared/scrapeUtils';

export function scrapeSearchCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a#video-title');
	const el_author = el.querySelector('ytd-channel-name a');
	if (!el_titleLink || !el_author) return null;

	const videoId = videoIdFromHref(el_titleLink.getAttribute('href'));
	if (!videoId) return null;

	const videoTitle =
		el_titleLink.querySelector('yt-formatted-string')?.textContent?.trim() ||
		el_titleLink.getAttribute('title')?.trim() ||
		videoId;

	const author = authorFromDom(el_author);
	return { videoId, videoTitle, authors: author ? [author] : [] };
}
