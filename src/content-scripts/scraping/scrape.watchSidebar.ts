import type { ScrapedVideoData } from './ScrapedVideoData';
import { scrapeLockupCard } from './utils';

const AUTHOR_ROW = '.ytContentMetadataViewModelMetadataRow a, .ytContentMetadataViewModelMetadataRow';

export function scrapeWatchSidebarCard(el: Element): ScrapedVideoData | null {
	return scrapeLockupCard(el, AUTHOR_ROW);
}
