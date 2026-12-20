import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelVideos } from '@/content-scripts/surfaces/channel/inject.channel';
import { INJECT_FAILURE_ALERT_CLASS } from '@/content-scripts/injectFailureAlert';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under channel inject target', () => {
		// arrange
		loadFixture('channel');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('shows the rating widget when the channel card has multiple co-authors', () => {
		// arrange
		loadFixture('channel', 'multi-author');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('mounts video-only rating UI when multi-author ytInitialData has no aliases', () => {
		// arrange
		loadFixture('channel', 'multi-author-missing-ytinitialdata');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
		expect(el_target!.querySelector(`[data-reason="missing-author"]`)).toBeNull();
	});
});

describe('channel featured inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root at the featured metadata target', () => {
		// arrange
		loadFixture('channel', 'featured-video');
		const el_target = document.querySelector('ytd-channel-video-player-renderer #metadata-container');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('renders the featured widget read-only', () => {
		// arrange
		loadFixture('channel', 'featured-video');
		const el_target = document.querySelector('ytd-channel-video-player-renderer #metadata-container');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')?.textContent).toContain('not rated yet');
		expect(el_root!.textContent).not.toContain('Rate video?');
		expect(el_root!.querySelector('.delete-btn')).toBeNull();
	});
});
