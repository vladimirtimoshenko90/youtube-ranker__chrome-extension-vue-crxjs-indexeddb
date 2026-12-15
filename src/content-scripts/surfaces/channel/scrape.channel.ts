import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, pageChannelId, videoInfoFromLink } from '../../shared/scrape.util';

/** Channel cards often have name-only metadata; UC comes from page identity. */
export function scrapeChannelCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (!videoInfo) return null;

	const el_author = el.querySelector('.ytContentMetadataViewModelMetadataRow');
	const authorInfo = authorFromDom(el_author, pageChannelId());
	if (!authorInfo) return null;
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
