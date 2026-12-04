import { injectRatings } from './injectRatings';
import { scrapeWatchMain } from './scraping/scrape.watchMain';

function handleHomeVideos() {
	if (window.location.pathname !== '/') return;
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video?.querySelector('.rating-root')) return;

		const el_injectInto = el_video;
		const el_videoLink = el_video.querySelector('a.ytLockupViewModelContentImage');
		const el_authorLink = el_video.querySelector('.ytLockupMetadataViewModelMetadata a');
		if (!el_videoLink || !el_authorLink) return;

		injectRatings(el_injectInto, 'home', true, {
			videoUrl: `https://www.youtube.com${el_videoLink.getAttribute('href')!.trim()}`,
			videoTitle: el_videoLink.textContent!.trim(),
			authorUrl: `https://www.youtube.com${el_authorLink.getAttribute('href')!.trim()}`,
			authorName: el_authorLink.textContent!.trim()
		});
	});
}

function handleSearchVideos() {
	if (!window.location.pathname.startsWith('/results')) return;
	document.querySelectorAll('ytd-video-renderer').forEach((el_video) => {
		if (el_video?.querySelector('.rating-root')) return;

		const el_injectInto = el_video;
		const el_videoLink = el_video.querySelector('a#video-title');
		const el_videoTitle = el_videoLink?.querySelector('yt-formatted-string');
		const el_authorLink = el_video.querySelector('ytd-channel-name a.yt-simple-endpoint');
		if (!el_injectInto || !el_videoLink || !el_videoTitle || !el_authorLink) return;

		injectRatings(el_injectInto, 'search', true, {
			videoUrl: `https://www.youtube.com${el_videoLink.getAttribute('href')!.trim()}`,
			videoTitle: el_videoTitle.textContent!.trim(),
			authorUrl: `https://www.youtube.com${el_authorLink.getAttribute('href')!.trim()}`,
			authorName: el_authorLink.textContent!.trim()
		});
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
		if (el_video?.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('yt-thumbnail-view-model');
		const el_videoLink = el_video.querySelector('a.ytLockupViewModelContentImage');
		const el_authorName = el_video.querySelector('.ytContentMetadataViewModelMetadataRow:first-child');
		if (!el_injectInto || !el_videoLink || !el_authorName) return;

		injectRatings(el_injectInto, 'watch-sidebar', true, {
			videoUrl: `https://www.youtube.com${el_videoLink.getAttribute('href')!.trim()}`,
			videoTitle: el_videoLink.textContent!.trim(),
			authorUrl: null,
			authorName: el_authorName.textContent!.trim()
		});
	});
}

function handleChannelVideos() {
	if (!window.location.pathname.startsWith('/@')) return;
	document.querySelectorAll('yt-lockup-view-model').forEach((el_video) => {
		if (el_video?.querySelector('.rating-root')) return;

		const el_injectInto = el_video.querySelector('.ytLockupViewModelContentImage');
		const el_videoLink = el_video.querySelector('a.ytLockupMetadataViewModelTitle');
		const el_authorLink = el_video.querySelector(
			'yt-lockup-view-model .ytContentMetadataViewModelMetadataRow:first-child a'
		);
		if (!el_injectInto || !el_videoLink || !el_authorLink) return;

		injectRatings(el_injectInto, 'channel', true, {
			videoUrl: `https://www.youtube.com${el_videoLink.getAttribute('href')!.trim()}`,
			videoTitle: el_videoLink.textContent!.trim(),
			authorUrl: `https://www.youtube.com${el_authorLink.getAttribute('href')!.trim()}`,
			authorName: el_authorLink.textContent!.trim()
		});
	});
}

setInterval(() => {
	handleHomeVideos();
	handleSearchVideos();
	handleWatchMain();
	handleWatchSidebar();
	handleChannelVideos();
}, 1000);
