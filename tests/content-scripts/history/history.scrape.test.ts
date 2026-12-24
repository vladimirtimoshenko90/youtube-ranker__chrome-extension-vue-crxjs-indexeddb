import { describe, expect, it } from 'vitest';
import { scrapeHistoryCard } from '@/content-scripts/surfaces/history/scrape.history';
import { loadFixture } from '../_fixtures/loadFixture';

describe('history scrape', () => {
	it('loads the history happy-path fixture', () => {
		// arrange
		loadFixture('history');

		// act
		const el_lockup = document.querySelector('yt-lockup-view-model');

		// assert
		expect(window.location.pathname).toBe('/feed/history');
		expect(el_lockup).not.toBeNull();
		expect(el_lockup!.querySelector('a.ytLockupMetadataViewModelTitle')).not.toBeNull();
		expect(el_lockup!.querySelector('yt-thumbnail-view-model')).not.toBeNull();
	});

	it('scrapes video details with no authors', async () => {
		// arrange
		loadFixture('history');
		const el_lockup = document.querySelector('yt-lockup-view-model');
		expect(el_lockup).not.toBeNull();

		// act
		const result = scrapeHistoryCard(el_lockup!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('histWatch01');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
