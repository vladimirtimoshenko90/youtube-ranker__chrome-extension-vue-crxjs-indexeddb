import type { ScrapedVideoData } from '../../shared/ScrapedVideoData';
import { aliasFromPath, pageChannelId, scrapeLockupCard } from '../../shared/scrapeUtils';

const AUTHOR_ROW = '.ytContentMetadataViewModelMetadataRow a, .ytContentMetadataViewModelMetadataRow';

export function scrapeChannelCard(el: Element): ScrapedVideoData | null {
	const pageId = pageChannelId();
	const data = scrapeLockupCard(el, AUTHOR_ROW, pageId);
	if (!data || data.authors.length || !pageId) return data;

	const name =
		el.querySelector(AUTHOR_ROW)?.textContent?.trim() ||
		document.querySelector('#channel-name, #page-header yt-formatted-string')?.textContent?.trim() ||
		'';
	if (!name) return data;

	return {
		...data,
		authors: [{ id: pageId, name, alias: aliasFromPath(window.location.pathname) }]
	};
}
