import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeWatchPlaylistRow } from './scrape.watchPlaylist';

export function injectWatchPlaylistVideos() {
	document.querySelectorAll('ytd-playlist-panel-video-renderer').forEach((el_row) => {
		const el_thumbnail = el_row.querySelector('ytd-thumbnail');
		if (!el_thumbnail || el_thumbnail.querySelector('.rating-root')) return;

		const scrape = scrapeWatchPlaylistRow(el_row);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_thumbnail, scrape.reason);
			return;
		}

		injectRatings(el_thumbnail, 'watch-playlist', true, true, scrape);
	});
}
