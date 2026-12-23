import { beforeEach, describe, expect, it } from 'vitest';
import { injectSearchVideos } from '@/content-scripts/surfaces/search/inject.search';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('search inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under search inject target', () => {
		loadFixture('search');
		const target = document.querySelector('ytd-video-renderer');
		expect(target).not.toBeNull();

		injectSearchVideos();

		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('shows the rating widget when the search row has multiple co-authors', () => {
		// arrange
		loadFixture('search', 'multi-author');

		// act
		injectSearchVideos();

		// assert
		const el_target = document.querySelector('ytd-video-renderer');
		expect(el_target).not.toBeNull();
		const el_thumbnail = el_target!.querySelector('ytd-thumbnail');
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
		expect(el_thumbnail!.querySelector('[data-reason="missing-author"]')).toBeNull();
	});
});
