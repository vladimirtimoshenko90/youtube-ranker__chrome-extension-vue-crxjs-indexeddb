import type { ScrapedVideoData } from './ScrapedVideoData';
import { scrapeLockupCard } from './utils';

const AUTHOR_META = '.ytLockupMetadataViewModelMetadata a';

export function scrapeHomeCard(el: Element): ScrapedVideoData | null {
	if (!el.querySelector(AUTHOR_META)) return null;
	return scrapeLockupCard(el, AUTHOR_META);
}
