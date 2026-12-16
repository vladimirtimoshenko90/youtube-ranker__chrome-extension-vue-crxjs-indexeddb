import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { videoInfoFromLink } from '../../shared/scrape.util';

export function scrapeWatchSidebarCard(el: Element): ScrapedVideoData | null {
	const el_titleLink = el.querySelector('a.ytLockupMetadataViewModelTitle');
	const videoInfo = videoInfoFromLink(el_titleLink);
	if (!videoInfo) return null;
	// Related lockups have no /@ author links — don't scrape authors (always []).
	return { videoId: videoInfo.id, videoTitle: videoInfo.title, authors: [] };
}
