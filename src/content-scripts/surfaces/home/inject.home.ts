import { injectRatings } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeHomeCard } from './scrape.home';

export function injectHomeVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const scrape = scrapeHomeCard(el_video);
		if (isScrapeFailure(scrape)) return;

		injectRatings(el_video, 'home', true, scrape);
	});
}
