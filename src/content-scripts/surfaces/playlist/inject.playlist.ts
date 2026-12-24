import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapePlaylistCard } from './scrape.playlist';

export function injectPlaylistVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_lockup) => {
		if (!el_lockup.querySelector('.ytLockupViewModelHorizontal')) return;

		const el_thumbnail = el_lockup.querySelector('yt-thumbnail-view-model');
		if (!el_thumbnail || el_thumbnail.querySelector('.rating-root')) return;

		const scrape = scrapePlaylistCard(el_lockup);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_thumbnail, scrape.reason);
			return;
		}

		injectRatings(el_thumbnail, 'playlist', true, true, scrape);
	});
}
