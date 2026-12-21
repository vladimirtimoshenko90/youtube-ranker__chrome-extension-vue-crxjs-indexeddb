import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeChannelCard, scrapeChannelFeatured } from './scrape.channel';

/**
 * Featured video on channel Home: read-only widget at the featured metadata
 * area, sharing the card loop's rules — alert on scrape failure, skip when a
 * `.rating-root` is already present, no-op (no alert) when the featured
 * renderer or its inject target is absent.
 */
function injectChannelFeatured() {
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

	injectRatings(el_injectInto, 'channel', true, scrape);
}

export function injectChannelVideos() {
	injectChannelFeatured();

	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('.ytLockupViewModelContentImage');
		if (!el_injectInto) return;

		const scrape = scrapeChannelCard(el_video);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_injectInto, scrape.reason);
			return;
		}

		injectRatings(el_injectInto, 'channel', true, scrape);
	});
}
