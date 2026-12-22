import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeWatchMain } from './scrape.watchMain';

export function injectWatchMain() {
	const el_injectInto = document.querySelector('#player-container ytd-player');
	if (!el_injectInto || el_injectInto.querySelector('.rating-root')) return;

	const scrape = scrapeWatchMain();
	if (isScrapeFailure(scrape)) {
		injectFailureAlert(el_injectInto, scrape.reason);
		return;
	}

	injectRatings(el_injectInto, 'watch-main', false, false, scrape);
}
