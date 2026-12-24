import { beforeEach, describe, expect, it } from 'vitest';
import { injectHistoryVideos } from '@/content-scripts/surfaces/history/inject.history';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('history inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts video-only rating UI under the lockup thumbnail', () => {
		// arrange
		loadFixture('history');
		const el_target = document.querySelector('yt-lockup-view-model yt-thumbnail-view-model');
		expect(el_target).not.toBeNull();

		// act
		injectHistoryVideos();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.video-metrics')).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
	});
});
