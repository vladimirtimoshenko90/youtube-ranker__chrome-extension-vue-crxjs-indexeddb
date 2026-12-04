import type { ScrapedVideoData } from './ScrapedVideoData';
import { authorFromChannelAnchor, videoFromAnchor } from './utils';

/** Watch sidebar recommendation (`yt-lockup-view-model`). Requires a scrapable author id. */
export function scrapeWatchSidebarCard(el_video: Element): ScrapedVideoData | null {
	const video = videoFromAnchor(el_video.querySelector('a.ytLockupViewModelContentImage'));
	if (!video) return null;

	const author = authorFromChannelAnchor(
		el_video.querySelector('a[href*="/channel/"], .ytContentMetadataViewModelMetadataRow a')
	);
	if (!author) return null;

	return { ...video, authors: [author] };
}
