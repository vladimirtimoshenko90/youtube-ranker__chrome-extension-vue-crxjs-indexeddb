import { injectRatings } from '../../injectRatings';
import { scrapeWatchSidebarCard } from './scrape.watchSidebar';

export function injectWatchSidebar() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('yt-thumbnail-view-model');
		if (!el_injectInto) return;

		const videoData = scrapeWatchSidebarCard(el_video);
		if (!videoData) return;

		injectRatings(el_injectInto, 'watch-sidebar', true, videoData);
	});
}
