import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';

/** Home: DOM for id/title/authors (`/@…` only). No ytInitialData. */
export function scrapeHomeCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	const el_author = el.querySelector('.ytLockupMetadataViewModelMetadata a');
	const authorInfo = authorFromDom(el_author);
	if (!authorInfo) return { reason: 'missing-author' };

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
