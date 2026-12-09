import { injectRatings } from '../../injectRatings';
import { scrapeWatchMain } from './scrape.watchMain';

export function injectWatchMain() {
	const el_injectInto = document.querySelector('#player-container ytd-player');
	if (!el_injectInto || el_injectInto.querySelector('.rating-root')) return;

	const videoData = scrapeWatchMain();
	if (!videoData) return;

	injectRatings(el_injectInto, 'watch-main', false, videoData);
}
