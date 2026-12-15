import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';

export function scrapeWatchSidebarCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	const el_author = el.querySelector('.ytContentMetadataViewModelMetadataRow a');
	const authorInfo = authorFromDom(el_author);
	if (!videoInfo || !authorInfo) return null;
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
