import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelSearchVideos } from '@/content-scripts/surfaces/channel-search/inject.channelSearch';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel-search inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under the row thumbnail', () => {
		// arrange
		loadFixture('channel-search');
		const el_target = document.querySelector('ytd-video-renderer ytd-thumbnail');
		expect(el_target).not.toBeNull();

		// act
		injectChannelSearchVideos();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
	});
});
