import { describe, expect, it } from 'vitest';
import { scrapeHomeCard } from '@/content-scripts/surfaces/home/scrape.home';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('home scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('home');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeHomeCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});
});
