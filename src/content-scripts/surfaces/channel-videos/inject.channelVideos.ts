import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeChannelCard } from './scrape.channelVideos';

export function injectChannelVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('.ytLockupViewModelContentImage');
		if (!el_injectInto) return;

		const scrape = scrapeChannelCard(el_video);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_injectInto, scrape.reason);
			return;
		}

		injectRatings(el_injectInto, 'channel', true, true, scrape);
	});
}
