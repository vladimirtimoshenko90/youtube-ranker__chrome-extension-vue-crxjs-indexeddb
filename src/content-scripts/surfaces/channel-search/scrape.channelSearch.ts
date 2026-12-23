import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { videoInfoFromLink } from '../../shared/scrape.util';

/**
 * Channel-search rows: id + title from `a#video-title`. Authors stay empty —
 * scrape does not read the byline, page chrome, header, or `ytInitialData`.
 */
export function scrapeChannelSearchCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a#video-title');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [] };
}
