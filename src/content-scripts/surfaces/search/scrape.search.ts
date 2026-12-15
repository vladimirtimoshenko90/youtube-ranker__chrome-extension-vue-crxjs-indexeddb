import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { authorFromDom, videoInfoFromLink } from '../../shared/scrape.util';

export function scrapeSearchCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a#video-title');
	const videoInfo = videoInfoFromLink(el_titleLink);
	const el_author = el.querySelector('ytd-channel-name a');
	const authorInfo = authorFromDom(el_author);
	if (!videoInfo || !authorInfo) return null;
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [authorInfo] };
}
