import { beforeEach, describe, expect, it } from 'vitest';
import { injectWatchSidebar } from '@/content-scripts/surfaces/watch-sidebar/inject.watchSidebar';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('watch-sidebar inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under watch-sidebar inject target', () => {
		loadFixture('watch-sidebar');
		const target = document.querySelector('yt-lockup-view-model yt-thumbnail-view-model');
		expect(target).not.toBeNull();

		injectWatchSidebar();

		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});
});
