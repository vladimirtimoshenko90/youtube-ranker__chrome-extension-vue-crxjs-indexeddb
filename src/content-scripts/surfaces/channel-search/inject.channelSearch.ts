import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeChannelSearchCard } from './scrape.channelSearch';

/**
 * Channel-search rows: thumbnail overlay, video-only widget. Skip a row when
 * its thumbnail already has `.rating-root`. Missing thumbnail → no ratings
 * and no alert. Missing id/title with a thumbnail → failure alert there.
 */
export function injectChannelSearchVideos() {
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		const el_injectInto = el_video.querySelector('ytd-thumbnail');
		if (!el_injectInto) return;

		if (el_injectInto.querySelector('.rating-root')) return;

		const scrape = scrapeChannelSearchCard(el_video);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_injectInto, scrape.reason);
			return;
		}

		injectRatings(el_injectInto, 'channel', true, true, scrape);
	});
}
