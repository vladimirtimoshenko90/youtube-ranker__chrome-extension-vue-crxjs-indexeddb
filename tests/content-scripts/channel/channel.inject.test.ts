import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelVideos } from '@/content-scripts/surfaces/channel/inject.channel';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under channel inject target', () => {
		loadFixture('channel');
		const target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(target).not.toBeNull();

		injectChannelVideos();

		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});
});
