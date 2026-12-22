import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeSearchCard } from './scrape.search';

export function injectSearchVideos() {
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const scrape = scrapeSearchCard(el_video);
		if (isScrapeFailure(scrape)) {
			injectFailureAlert(el_video, scrape.reason);
			return;
		}

		injectRatings(el_video, 'search', true, false, scrape);
	});
}
