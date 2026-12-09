import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { scrapeLockupCard } from '../../shared/scrapeUtils';

const AUTHOR_ROW = '.ytContentMetadataViewModelMetadataRow a, .ytContentMetadataViewModelMetadataRow';

export function scrapeWatchSidebarCard(el: Element): ScrapedVideoData | null {
	return scrapeLockupCard(el, AUTHOR_ROW);
}
