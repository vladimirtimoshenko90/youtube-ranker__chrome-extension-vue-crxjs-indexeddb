import { beforeEach, describe, expect, it } from 'vitest';
import { injectWatchMain } from '@/content-scripts/surfaces/watch-main/inject.watchMain';
import { INJECT_FAILURE_ALERT_CLASS } from '@/content-scripts/injectFailureAlert';
import type { VideoReview } from '@/infrastructure/storage';
import { loadFixture } from '../_fixtures/loadFixture';
import { flushAsyncRender } from '../_helpers/flushAsyncRender';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('watch-main inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under watch-main inject target', () => {
		// arrange
		loadFixture('watch-main');
		const target = document.querySelector('#player-container ytd-player');
		expect(target).not.toBeNull();

		// act
		injectWatchMain();

		// assert
		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('mounts .rating-root on a live URL without a v parameter', async () => {
		// arrange
		loadFixture('watch-main', 'happy-path', {
			url: 'https://www.youtube.com/live/i3XGxLxv_D8?t=7s'
		});
		const el_target = document.querySelector('#player-container ytd-player');
		expect(el_target).not.toBeNull();

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelectorAll('.rating-root')).toHaveLength(1);
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('replaces mounted ratings with a failure alert when scraping fails', async () => {
		// arrange
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		const el_title = document.querySelector('#title h1');
		expect(el_target).not.toBeNull();
		expect(el_title).not.toBeNull();
		injectWatchMain();
		el_title!.textContent = '';

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelector('.rating-root')).toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).not.toBeNull();
		expect(el_target!.querySelector('[data-reason="missing-video-title"]')).not.toBeNull();
	});

	it('replaces a failure alert after a later successful scrape', async () => {
		// arrange
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		const el_title = document.querySelector('#title h1');
		expect(el_target).not.toBeNull();
		expect(el_title).not.toBeNull();
		el_title!.textContent = '';
		injectWatchMain();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).not.toBeNull();
		el_title!.textContent = 'New current title';

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('remounts on a URL change and keeps same-ID metadata unchanged', async () => {
		// arrange
		installChromeStub({
			storedVideoReviews: [
				{
					id: '--7Nufi5d9s',
					title: 'Previous title',
					rating: 3,
					skipped: false,
					comment: 'previous video review',
					lastUpdated: 1,
					authorAliases: ['animalplanet']
				},
				{
					id: 'next-video-id',
					title: 'Settled next title',
					rating: 5,
					skipped: false,
					comment: 'next video review',
					lastUpdated: 2,
					authorAliases: ['nextauthor']
				}
			],
			storedAuthorReviews: [
				{
					alias: 'animalplanet',
					name: 'Animal Planet',
					lastUpdated: 1,
					averageRating: 3,
					videoCount: 1
				},
				{
					alias: 'nextauthor',
					name: 'Next Author',
					lastUpdated: 2,
					averageRating: 5,
					videoCount: 1
				}
			]
		});
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		const el_title = document.querySelector('#title h1');
		const el_authorLink = document.querySelector('#owner ytd-channel-name a');
		expect(el_target).not.toBeNull();
		expect(el_title).not.toBeNull();
		expect(el_authorLink).not.toBeNull();
		injectWatchMain();
		await flushAsyncRender();
		el_target!.querySelector('.video-metrics')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await flushAsyncRender();
		expect(document.querySelector('.modal-overlay')).not.toBeNull();
		window.history.replaceState({}, '', '/watch?v=next-video-id');

		// act
		injectWatchMain();
		await flushAsyncRender();
		el_title!.textContent = 'Settled next title';
		el_authorLink!.setAttribute('href', 'https://www.youtube.com/@nextauthor');
		el_authorLink!.textContent = 'Next Author';
		injectWatchMain();
		await flushAsyncRender();
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelectorAll('.rating-root')).toHaveLength(1);
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
		expect(el_target!.querySelector('.comment')?.textContent).toBe('next video review');
		expect(el_target!.querySelector('.author-rating')?.textContent).toContain('Animal Planet');
		expect(el_target!.querySelector('.author-rating')?.textContent).not.toContain('Next Author');
		expect(document.querySelector('.modal-overlay')).toBeNull();
	});

	it('keeps the widget when same-video metadata changes', async () => {
		// arrange
		installChromeStub({
			storedVideoReviews: [
				{
					id: '--7Nufi5d9s',
					title: 'Settled title for the same video',
					rating: 5,
					skipped: false,
					comment: 'refreshed video review',
					lastUpdated: 2,
					authorAliases: ['animalplanet']
				}
			]
		});
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		const el_title = document.querySelector('#title h1');
		expect(el_target).not.toBeNull();
		expect(el_title).not.toBeNull();
		injectWatchMain();
		await flushAsyncRender();
		el_target!.querySelector('.video-metrics')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		await flushAsyncRender();
		expect(document.querySelector('.modal-overlay')).not.toBeNull();
		el_title!.textContent = 'Settled title for the same video';

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelectorAll('.rating-root')).toHaveLength(1);
		expect(document.querySelector('.modal-overlay')).not.toBeNull();
		expect(el_target!.querySelector('.comment')?.textContent).toBe('refreshed video review');
	});

	it('remounts when the mounted rating root is removed externally', async () => {
		// arrange
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		expect(el_target).not.toBeNull();
		injectWatchMain();
		await flushAsyncRender();
		el_target!.querySelector('.rating-root')!.remove();

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelectorAll('.rating-root')).toHaveLength(1);
	});

	it('ignores a late review load from the previous video', async () => {
		// arrange
		let resolvePreviousReview!: (review: VideoReview | null) => void;
		const previousReviewPromise = new Promise<VideoReview | null>((resolve) => {
			resolvePreviousReview = resolve;
		});
		installChromeStub({
			getVideoReview: (videoId) =>
				videoId === '--7Nufi5d9s'
					? previousReviewPromise
					: {
							id: videoId,
							title: 'Next title',
							rating: 5,
							skipped: false,
							comment: 'next video review',
							lastUpdated: 2,
							authorAliases: ['nextauthor']
						},
			storedAuthorReviews: [
				{
					alias: 'nextauthor',
					name: 'Next Author',
					lastUpdated: 2,
					averageRating: 5,
					videoCount: 1
				}
			]
		});
		loadFixture('watch-main');
		const el_target = document.querySelector('#player-container ytd-player');
		expect(el_target).not.toBeNull();
		injectWatchMain();
		await flushAsyncRender();
		window.history.replaceState({}, '', '/watch?v=next-video-id');
		const el_title = document.querySelector('#title h1');
		const el_authorLink = document.querySelector('#owner ytd-channel-name a');
		el_title!.textContent = 'Next title';
		el_authorLink!.setAttribute('href', 'https://www.youtube.com/@nextauthor');
		el_authorLink!.textContent = 'Next Author';

		// act
		injectWatchMain();
		await flushAsyncRender();
		resolvePreviousReview({
			id: '--7Nufi5d9s',
			title: 'Previous title',
			rating: 3,
			skipped: false,
			comment: 'previous video review',
			lastUpdated: 1,
			authorAliases: ['animalplanet']
		});
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelector('.comment')?.textContent).toBe('next video review');
		expect(el_target!.querySelector('.comment')?.textContent).not.toBe('previous video review');
	});

	it('shows the rating widget when the watch page has multiple co-authors', () => {
		// arrange
		loadFixture('watch-main', 'multi-author');
		const target = document.querySelector('#player-container ytd-player');
		expect(target).not.toBeNull();

		// act
		injectWatchMain();

		// assert
		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('mounts the widget after SPA navigation with a stale script', async () => {
		// arrange
		loadFixture('watch-main', 'multi-author-spa-nav', {
			url: 'https://www.youtube.com/watch?v=sTz4BIb2pDY'
		});
		const el_target = document.querySelector('#player-container ytd-player');
		expect(el_target).not.toBeNull();

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});

	it('mounts the widget without a failure alert on a channel-id-linked owner', async () => {
		// arrange
		loadFixture('watch-main', 'owner-channel-uc-link');
		const el_target = document.querySelector('#player-container ytd-player');
		expect(el_target).not.toBeNull();

		// act
		injectWatchMain();
		await flushAsyncRender();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
		expect(el_target!.querySelector(`.${INJECT_FAILURE_ALERT_CLASS}`)).toBeNull();
	});
});
