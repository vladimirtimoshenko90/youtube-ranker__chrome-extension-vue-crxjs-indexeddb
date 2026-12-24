import { beforeEach, describe, expect, it } from 'vitest';
import { injectWatchPlaylistVideos } from '@/content-scripts/surfaces/watch-playlist/inject.watchPlaylist';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('watch-playlist inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts video-only rating UI under the row thumbnail', () => {
		// arrange
		loadFixture('watch-playlist');
		const el_thumbnail = document.querySelector('ytd-playlist-panel-video-renderer ytd-thumbnail');
		expect(el_thumbnail).not.toBeNull();

		// act
		injectWatchPlaylistVideos();

		// assert
		const el_root = el_thumbnail!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.video-metrics')).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
	});
});
