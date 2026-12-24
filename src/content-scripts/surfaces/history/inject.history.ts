import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeHistoryCard } from './scrape.history';

export function injectHistoryVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_lockup) => {
		const el_injectInto = el_lockup.querySelector('yt-thumbnail-view-model');
		if (!el_injectInto || el_injectInto.querySelector('.rating-root')) return;

		const scrape = scrapeHistoryCard(el_lockup);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_injectInto, scrape.reason);
			return;
		}

		injectRatings(el_injectInto, 'history', true, true, scrape);
	});
}
