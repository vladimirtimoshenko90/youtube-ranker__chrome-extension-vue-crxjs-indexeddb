import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';

export function scrapeSearchCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a#video-title');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	const el_author = el.querySelector('ytd-channel-name a');
	const authorInfo = authorFromDom(el_author);
	if (!authorInfo) return { reason: 'missing-author' };

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
