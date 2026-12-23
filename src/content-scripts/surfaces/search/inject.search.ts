import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeSearchCard } from './scrape.search';

export function injectSearchVideos() {
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const scrape = scrapeSearchCard(el_video);
		if (isScrapeFailure(scrape)) {
			const el_thumbnail = el_video.querySelector('ytd-thumbnail');
			if (!el_thumbnail) return;

			injectFailureAlert(el_thumbnail, scrape.reason);
			return;
		}

		injectRatings(el_video, 'search', true, false, scrape);
	});
}
