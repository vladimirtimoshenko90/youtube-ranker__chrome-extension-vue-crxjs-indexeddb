import { injectRatings } from '../../injectRatings';
import { scrapeHomeCard } from './scrape.home';

export function injectHomeVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const videoData = scrapeHomeCard(el_video);
		if (!videoData) return;

		injectRatings(el_video, 'home', true, videoData);
	});
}
