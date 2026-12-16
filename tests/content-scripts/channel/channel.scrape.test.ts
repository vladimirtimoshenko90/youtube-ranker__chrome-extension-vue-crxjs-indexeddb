import { describe, expect, it } from 'vitest';
import { scrapeChannelCard } from '@/content-scripts/surfaces/channel/scrape.channel';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('channel scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('channel');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});
});
