import type { ScrapedVideoData } from './ScrapedVideoData';
import { authorFromDom, videoIdFromHref } from './utils';

export function scrapeSearchCard(el: Element): ScrapedVideoData | null {
	const link = el.querySelector('a#video-title');
	const authorEl = el.querySelector('ytd-channel-name a');
	if (!link || !authorEl) return null;

	const videoId = videoIdFromHref(link.getAttribute('href'));
	if (!videoId) return null;

	const videoTitle =
		link.querySelector('yt-formatted-string')?.textContent?.trim() ||
		link.getAttribute('title')?.trim() ||
		videoId;

	const author = authorFromDom(authorEl);
	return { videoId, videoTitle, authors: author ? [author] : [] };
}