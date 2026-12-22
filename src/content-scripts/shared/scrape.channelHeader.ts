import type { ScrapedAuthorData } from './ScrapedVideoData';
import { aliasFromText } from './scrape.util';

/**
 * Channel page header author: display name + live `@handle` text.
 * Requires both; never `UC…`; never invents an alias from the display name.
 * Alias comes from the handle’s own metadata text, not concatenated ContentMetadata.
 */
export function scrapeAuthorFromChannelHeader(): ScrapedAuthorData | null {
	const el_header = document.querySelector('#page-header');
	if (!el_header) return null;

	const name = el_header.querySelector('h1.dynamicTextViewModelH1')?.textContent?.trim() ?? '';
	if (!name) return null;

	const el_metadata = el_header.querySelector('.ytPageHeaderViewModelContentMetadata');
	if (!el_metadata) return null;

	let alias: string | null = null;
	for (const el_handle of el_metadata.querySelectorAll('.ytContentMetadataViewModelMetadataText')) {
		alias = aliasFromText(el_handle.textContent);
		if (alias) break;
	}
	if (!alias || /^UC[\w-]{22}$/.test(alias)) return null;

	return { alias, name };
}
