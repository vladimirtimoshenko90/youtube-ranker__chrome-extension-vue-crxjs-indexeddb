import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeChannelFeatured } from './scrape.channelFeatured';

/**
 * Featured video on channel Home: read-only widget at the featured metadata
 * area. Alert on scrape failure, skip when a `.rating-root` is already present,
 * no-op (no alert) when the featured renderer or its inject target is absent.
 */
export function injectChannelFeatured() {
	const el_featured = document.querySelector('ytd-channel-video-player-renderer');
	if (!el_featured) return;

	const el_injectInto = el_featured.querySelector('#metadata-container');
	if (!el_injectInto) return;

	if (el_injectInto.querySelector('.rating-root')) return;

	const scrape = scrapeChannelFeatured(el_featured);
	if (isScrapeFailure(scrape)) {
		injectFailureAlert(el_injectInto, scrape.reason);
		return;
	}

	injectRatings(el_injectInto, 'channel', true, scrape, true);
}
