import { isScrapeFailure, type ScrapeResult } from '../../shared/ScrapedVideoData';
import { videoInfoFromLink } from '../../shared/scrape.util';

export function scrapePlaylistCard(el_lockup: Element): ScrapeResult {
	const el_titleLink = el_lockup.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (isScrapeFailure(videoInfo)) return videoInfo;

	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [] };
}
