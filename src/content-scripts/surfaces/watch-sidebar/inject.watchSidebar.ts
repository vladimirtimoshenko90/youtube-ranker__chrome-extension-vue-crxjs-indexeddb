import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeWatchSidebarCard } from './scrape.watchSidebar';

export function injectWatchSidebar() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('yt-thumbnail-view-model');
		if (!el_injectInto) return;

		const scrape = scrapeWatchSidebarCard(el_video);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_injectInto, scrape.reason);
			return;
		}

		injectRatings(el_injectInto, 'watch-sidebar', true, false, scrape);
	});
}
