import { beforeEach, describe, expect, it } from 'vitest';
import { injectPlaylistVideos } from '@/content-scripts/surfaces/playlist/inject.playlist';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('playlist inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts video-only rating UI under the lockup thumbnail', () => {
		// arrange
		loadFixture('playlist');
		const el_thumbnail = document.querySelector('yt-lockup-view-model yt-thumbnail-view-model');
		expect(el_thumbnail).not.toBeNull();

		// act
		injectPlaylistVideos();

		// assert
		const el_root = el_thumbnail!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.video-metrics')).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
	});
});
