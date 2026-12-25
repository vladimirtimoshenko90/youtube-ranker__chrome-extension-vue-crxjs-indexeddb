import { injectFailureAlert } from '../../injectFailureAlert';
import { injectRatings, type RatingsInjectionHandle } from '../../injectRatings';
import { isScrapeFailure } from '../../shared/ScrapedVideoData';
import { scrapeWatchMain } from './scrape.watchMain';

type MountedRatings = {
	videoId: string;
	handle: RatingsInjectionHandle;
};

let mounted: MountedRatings | undefined;

export function injectWatchMain() {
	const el_injectInto = document.querySelector('#player-container ytd-player');
	if (!el_injectInto) return;

	const scrape = scrapeWatchMain();
	if (isScrapeFailure(scrape)) {
		mounted?.handle.unmount();
		mounted = undefined;
		injectFailureAlert(el_injectInto, scrape.reason);
		return;
	}

	if (mounted && mounted.videoId === scrape.videoId && el_injectInto.querySelector('.rating-root')) {
		return;
	}

	mounted?.handle.unmount();
	mounted = undefined;

	if (el_injectInto.querySelector('.rating-root')) return;
	mounted = {
		videoId: scrape.videoId,
		handle: injectRatings(el_injectInto, 'watch-main', false, false, scrape)
	};
}
