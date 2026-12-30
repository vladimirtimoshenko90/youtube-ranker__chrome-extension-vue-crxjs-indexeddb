import { injectChannelFeatured } from './surfaces/channel-featured/inject.channelFeatured';
import { injectChannelHeader } from './surfaces/channel-header/inject.channelHeader';
import { injectChannelSearchVideos } from './surfaces/channel-search/inject.channelSearch';
import { injectChannelVideos } from './surfaces/channel-videos/inject.channelVideos';
import { injectHomeVideos } from './surfaces/home/inject.home';
import { injectPlaylistVideos } from './surfaces/playlist/inject.playlist';
import { injectSearchVideos } from './surfaces/search/inject.search';
import { injectWatchMain } from './surfaces/watch-main/inject.watchMain';
import { isWatchMainCompatiblePath, isWatchMainPath } from './surfaces/watch-main/path.watchMain';
import { injectWatchPlaylistVideos } from './surfaces/watch-playlist/inject.watchPlaylist';
import { injectWatchSidebar } from './surfaces/watch-sidebar/inject.watchSidebar';
import { injectHistoryVideos } from './surfaces/history/inject.history';

setInterval(() => {
	const path = window.location.pathname;

	if (path === '/') injectHomeVideos();
	if (path === '/feed/history') injectHistoryVideos();
	if (path.startsWith('/results')) injectSearchVideos();
	if (path === '/playlist') injectPlaylistVideos();
	if (isWatchMainCompatiblePath(path)) injectWatchMain();
	if (isWatchMainPath(path)) injectWatchPlaylistVideos();
	if (path.startsWith('/watch')) injectWatchSidebar();
	if (path.startsWith('/@') || /^\/channel\/UC[\w-]+/.test(path)) {
		injectChannelHeader();
		injectChannelFeatured();
		injectChannelVideos();

		const ps = path.split('/').filter(Boolean);

		if (ps.length === 2 && ps[0].startsWith('@') && ps[1] === 'search') {
			injectChannelSearchVideos();
		}

		if (ps.length === 3 && ps[0] === 'channel' && /^UC[\w-]+$/.test(ps[1]) && ps[2] === 'search') {
			injectChannelSearchVideos();
		}
	}
}, 1000);
