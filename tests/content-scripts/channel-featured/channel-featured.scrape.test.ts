import { describe, expect, it } from 'vitest';
import { scrapeChannelFeatured } from '@/content-scripts/surfaces/channel-featured/scrape.channelFeatured';
import { loadFixture } from '../_fixtures/loadFixture';

describe('channel-featured scrape', () => {
	it('scrapes id and title from the featured title anchor', () => {
		// arrange
		loadFixture('channel-featured', 'featured-video');
		const el_featured = document.querySelector('ytd-channel-video-player-renderer');
		expect(el_featured).not.toBeNull();
		expect(el_featured!.querySelector('a[href*="/watch?v="]')).not.toBeNull();

		// act
		const result = scrapeChannelFeatured(el_featured!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('5Z5z9s-A7Vk');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
