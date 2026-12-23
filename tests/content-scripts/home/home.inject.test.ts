import { beforeEach, describe, expect, it } from 'vitest';
import { injectHomeVideos } from '@/content-scripts/surfaces/home/inject.home';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('home inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root under home inject target', () => {
		loadFixture('home');
		const target = document.querySelector('yt-lockup-view-model');
		expect(target).not.toBeNull();

		injectHomeVideos();

		expect(target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('shows the rating widget when the home card has multiple co-authors', () => {
		// arrange
		loadFixture('home', 'multi-author');
		const el_target = document.querySelector('yt-lockup-view-model');
		expect(el_target).not.toBeNull();

		// act
		injectHomeVideos();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
	});
});
