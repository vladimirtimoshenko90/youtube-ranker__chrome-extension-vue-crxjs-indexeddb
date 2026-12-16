import { describe, expect, it } from 'vitest';
import { scrapeWatchSidebarCard } from '@/content-scripts/surfaces/watch-sidebar/scrape.watchSidebar';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('watch-sidebar scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('watch-sidebar');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeWatchSidebarCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});
});
