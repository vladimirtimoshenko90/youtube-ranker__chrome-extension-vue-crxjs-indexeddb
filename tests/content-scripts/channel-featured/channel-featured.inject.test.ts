import { beforeEach, describe, expect, it } from 'vitest';
import { injectChannelFeatured } from '@/content-scripts/surfaces/channel-featured/inject.channelFeatured';
import { loadFixture } from '../_fixtures/loadFixture';
import { installChromeStub } from '../_stubs/chrome.stub';

describe('channel-featured inject', () => {
	beforeEach(() => {
		installChromeStub();
	});

	it('mounts .rating-root at the featured metadata target', () => {
		// arrange
		loadFixture('channel-featured', 'featured-video');
		const el_target = document.querySelector('ytd-channel-video-player-renderer #metadata-container');
		expect(el_target).not.toBeNull();

		// act
		injectChannelFeatured();

		// assert
		expect(el_target!.querySelector('.rating-root')).not.toBeNull();
	});

	it('renders the featured widget read-only', () => {
		// arrange
		loadFixture('channel-featured', 'featured-video');
		const el_target = document.querySelector('ytd-channel-video-player-renderer #metadata-container');
		expect(el_target).not.toBeNull();

		// act
		injectChannelFeatured();

		// assert
		const el_root = el_target!.querySelector('.rating-root');
		expect(el_root).not.toBeNull();
		expect(el_root!.querySelector('.rate-prompt')?.textContent).toContain('not rated yet');
		expect(el_root!.textContent).not.toContain('Rate video?');
		expect(el_root!.querySelector('.delete-btn')).toBeNull();
	});
});
