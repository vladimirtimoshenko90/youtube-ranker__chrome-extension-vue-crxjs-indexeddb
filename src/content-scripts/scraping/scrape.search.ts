import type { ScrapedVideoData } from './ScrapedVideoData';
import { authorFromChannelAnchor, videoFromAnchor } from './utils';

/** Search result (`ytd-video-renderer`). Requires a scrapable author id. */
export function scrapeSearchCard(el_video: Element): ScrapedVideoData | null {
	const el_videoLink = el_video.querySelector('a#video-title');
	const video = videoFromAnchor(
		el_videoLink,
		el_videoLink?.querySelector('yt-formatted-string')
	);
	if (!video) return null;

	const author = authorFromChannelAnchor(
		el_video.querySelector('ytd-channel-name a.yt-simple-endpoint, ytd-channel-name a')
	);
	if (!author) return null;

	return { ...video, authors: [author] };
}
