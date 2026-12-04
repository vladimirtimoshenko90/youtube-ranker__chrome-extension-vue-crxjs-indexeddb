import type { ScrapedVideoData } from './ScrapedVideoData';
import { authorFromChannelAnchor, videoFromAnchor } from './utils';

/** Home feed card (`yt-lockup-view-model`). Requires a scrapable author id. */
export function scrapeHomeCard(el_video: Element): ScrapedVideoData | null {
	const video = videoFromAnchor(el_video.querySelector('a.ytLockupViewModelContentImage'));
	if (!video) return null;

	const author = authorFromChannelAnchor(
		el_video.querySelector('.ytLockupMetadataViewModelMetadata a')
	);
	if (!author) return null;

	return { ...video, authors: [author] };
}
