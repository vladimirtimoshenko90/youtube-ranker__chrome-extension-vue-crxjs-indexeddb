import { describe, expect, it } from 'vitest';
import { scrapeWatchSidebarCard } from '@/content-scripts/surfaces/watch-sidebar/scrape.watchSidebar';
import { loadFixture } from '../_fixtures/loadFixture';

describe('watch-sidebar scrape', () => {
	it('scrapes happy-path fixture with empty authors', () => {
		// arrange
		loadFixture('watch-sidebar');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeWatchSidebarCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBeTruthy();
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
