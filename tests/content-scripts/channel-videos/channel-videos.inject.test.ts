import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelVideos } from '@/content-scripts/surfaces/channel-videos/inject.channelVideos';
import { INJECT_FAILURE_ALERT_CLASS } from '@/content-scripts/injectFailureAlert';
import { loadFixture } from '../_fixtures/loadFixture';
import { flushAsyncRender } from '../_helpers/flushAsyncRender';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel-videos inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under channel inject target', async () => {
		// arrange
		loadFixture('channel-videos');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();
		await flushAsyncRender();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
	});

	it('shows the rating widget when the channel card has multiple co-authors', async () => {
		// arrange
		loadFixture('channel-videos', 'multi-author');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();
		await flushAsyncRender();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('mounts video-only rating UI when multi-author ytInitialData has no aliases', async () => {
		// arrange
		loadFixture('channel-videos', 'multi-author-missing-ytinitialdata');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();
		await flushAsyncRender();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
		expect(el_target!.querySelector(`[data-reason="missing-author"]`)).toBeNull();
	});

	it('mounts the rating widget when the card byline is missing', async () => {
		// arrange
		installChromeStub({ storedAverageAliases: ['animalplanet'] });
		loadFixture('channel-videos', 'no-card-author');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();
		await flushAsyncRender();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('mounts video-only rating UI when the card byline and header both miss', async () => {
		// arrange
		loadFixture('channel-videos', 'no-card-author-missing-header');
		const el_target = document.querySelector('yt-lockup-view-model .ytLockupViewModelContentImage');
		expect(el_target).not.toBeNull();

		// act
		injectChannelVideos();
		await flushAsyncRender();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.author-rating')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});
});
