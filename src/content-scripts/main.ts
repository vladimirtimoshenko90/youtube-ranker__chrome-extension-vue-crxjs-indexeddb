import { injectChannelHeader } from './surfaces/channel-header/inject.channelHeader';
import { injectChannelVideos } from './surfaces/channel-videos/inject.channelVideos';
import { injectChannelFeatured } from './surfaces/channel-featured/inject.channelFeatured';
import { injectHomeVideos } from './surfaces/home/inject.home';
import { injectSearchVideos } from './surfaces/search/inject.search';
import { injectWatchMain } from './surfaces/watch-main/inject.watchMain';
import { injectWatchSidebar } from './surfaces/watch-sidebar/inject.watchSidebar';

setInterval(() => {
	const path = window.location.pathname;

	if (path === '/') injectHomeVideos();
	if (path.startsWith('/results')) injectSearchVideos();
	if (path === '/watch') injectWatchMain();
	if (path.startsWith('/watch')) injectWatchSidebar();
	if (path.startsWith('/@') || /^\/channel\/UC[\w-]+/.test(path)) {
		injectChannelHeader();
		injectChannelFeatured();
		injectChannelVideos();
	}
}, 1000);
