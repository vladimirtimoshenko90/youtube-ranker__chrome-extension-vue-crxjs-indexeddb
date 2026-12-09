import { injectRatings } from '../../injectRatings';
import { scrapeSearchCard } from './scrape.search';

export function injectSearchVideos() {
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const videoData = scrapeSearchCard(el_video);
		if (!videoData) return;

		injectRatings(el_video, 'search', true, videoData);
	});
}
