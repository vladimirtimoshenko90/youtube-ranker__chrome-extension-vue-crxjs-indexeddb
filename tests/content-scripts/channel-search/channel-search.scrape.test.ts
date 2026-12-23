import { describe, expect, it } from 'vitest';
import { scrapeChannelSearchCard } from '@/content-scripts/surfaces/channel-search/scrape.channelSearch';
import { loadFixture } from '../_fixtures/loadFixture';

describe('channel-search scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('channel-search');
		const el_card = document.querySelector('ytd-video-renderer');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeChannelSearchCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBeTruthy();
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
	});
});
