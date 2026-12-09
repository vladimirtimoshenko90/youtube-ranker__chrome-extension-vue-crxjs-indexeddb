import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { scrapeLockupCard, videoIdFromHref } from '../../shared/scrapeUtils';
import { getHomeVideoFromYtData } from '../../shared/ytInitialData';

const AUTHOR_META = '.ytLockupMetadataViewModelMetadata a';

/** Home: prefer DOM author scrape; fall back to ytInitialData (collabs / plain-name cards). */
export function scrapeHomeCard(el: Element): ScrapedVideoData | null {
	if (el.querySelector(AUTHOR_META)) {
		const fromDom = scrapeLockupCard(el, AUTHOR_META);
		if (fromDom?.authors.length) return fromDom;
	}

	const videoId = videoIdFromHref(
		el.querySelector('a.ytLockupViewModelContentImage')?.getAttribute('href')
	);
	if (!videoId) return null;
	return getHomeVideoFromYtData(videoId, el);
}
