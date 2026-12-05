import { injectRatings } from './injectRatings';
import { scrapeChannelCard } from './scraping/scrape.channel';
import { scrapeHomeCard } from './scraping/scrape.home';
import { scrapeSearchCard } from './scraping/scrape.search';
import { scrapeWatchMain } from './scraping/scrape.watchMain';
import { scrapeWatchSidebarCard } from './scraping/scrape.watchSidebar';

function handleHomeVideos() {
	if (window.location.pathname !== '/') return;
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const videoData = scrapeHomeCard(el_video);
		if (!videoData) return;

		injectRatings(el_video, 'home', true, videoData);
	});
}

function handleSearchVideos() {
	if (!window.location.pathname.startsWith('/results')) return;
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const videoData = scrapeSearchCard(el_video);
		if (!videoData) return;

		injectRatings(el_video, 'search', true, videoData);
	});
}

function handleWatchMain() {
	if (window.location.pathname !== '/watch') return;

	const el_injectInto = document.querySelector('#player-container ytd-player');
	if (!el_injectInto || el_injectInto.querySelector('.rating-root')) return;

	const videoData = scrapeWatchMain();
	if (!videoData) return;

	injectRatings(el_injectInto, 'watch-main', false, videoData);
}

function handleWatchSidebar() {
	if (!window.location.pathname.startsWith('/watch')) return;
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('yt-thumbnail-view-model');
		if (!el_injectInto) return;

		const videoData = scrapeWatchSidebarCard(el_video);
		if (!videoData) return;

		injectRatings(el_injectInto, 'watch-sidebar', true, videoData);
	});
}

function handleChannelVideos() {
	const path = window.location.pathname;
	if (!path.startsWith('/@') && !/^\/channel\/UC[\w-]+/.test(path)) return;

	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('.ytLockupViewModelContentImage');
		if (!el_injectInto) return;

		const videoData = scrapeChannelCard(el_video);
		if (!videoData) return;

		injectRatings(el_injectInto, 'channel', true, videoData);
	});
}

setInterval(() => {
	handleHomeVideos();
	handleSearchVideos();
	handleWatchMain();
	handleWatchSidebar();
	handleChannelVideos();
}, 1000);
