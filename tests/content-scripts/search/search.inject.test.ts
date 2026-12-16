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
});
