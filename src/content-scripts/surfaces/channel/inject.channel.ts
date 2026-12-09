import { injectRatings } from '../../injectRatings';
import { scrapeChannelCard } from './scrape.channel';

export function injectChannelVideos() {
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('.ytLockupViewModelContentImage');
		if (!el_injectInto) return;

		const videoData = scrapeChannelCard(el_video);
		if (!videoData) return;

		injectRatings(el_injectInto, 'channel', true, videoData);
	});
}
