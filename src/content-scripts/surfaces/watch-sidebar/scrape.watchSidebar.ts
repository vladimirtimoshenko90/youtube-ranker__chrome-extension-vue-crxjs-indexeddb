import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { videoInfoFromLink } from '../../shared/scrape.util';

export function scrapeWatchSidebarCard(el: Element): ScrapeResult {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;
	// Related lockups have no /@ author links — don't scrape authors (always []).
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [] };
}
