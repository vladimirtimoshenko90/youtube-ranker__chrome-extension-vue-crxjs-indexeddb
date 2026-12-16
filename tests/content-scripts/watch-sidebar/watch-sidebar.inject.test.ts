import { beforeEach, describe, expect, it } from 'vitest';
import { injectWatchSidebar } from '@/content-scripts/surfaces/watch-sidebar/inject.watchSidebar';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('watch-sidebar inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts video-only rating UI under watch-sidebar inject target', () => {
		// arrange
		loadFixture('watch-sidebar');
		const el_target = document.querySelector('yt-lockup-view-model yt-thumbnail-view-model');
		expect(el_target).not.toBeNull();

		// act
		injectWatchSidebar();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.video-metrics')).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
	});
});
