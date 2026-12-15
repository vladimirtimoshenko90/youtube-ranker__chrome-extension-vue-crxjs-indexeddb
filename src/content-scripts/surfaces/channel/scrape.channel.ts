import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';

/** Channel cards: video + author `/@…` from card DOM (no page UC fallback). */
export function scrapeChannelCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (!videoInfo) return null;

	const el_author = el.querySelector('.ytContentMetadataViewModelMetadataRow');
	const authorInfo = authorFromDom(el_author);
	if (!authorInfo) return null;
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
