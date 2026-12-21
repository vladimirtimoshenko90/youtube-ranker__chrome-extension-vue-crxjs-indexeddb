import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { videoInfoFromLink } from '../../shared/scrape.util';

/**
 * Channel featured video: id + title from the title's `/watch?v=` link in the
 * featured metadata area (DOM only). Scoped to `#metadata-container` so player
 * overlay title links are not mistaken for the metadata title. Authors are
 * always empty: the scrape does not read the byline, lockups, or page chrome.
 */
export function scrapeChannelFeatured(el_featured: Element): ScrapeResult {
	const el_titleLink = el_featured.querySelector('#metadata-container a[href*="/watch?v="]');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [] };
}
