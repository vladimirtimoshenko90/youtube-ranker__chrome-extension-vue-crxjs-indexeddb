import { describe, expect, it } from 'vitest';
import { scrapePlaylistCard } from '@/content-scripts/surfaces/playlist/scrape.playlist';
import { loadFixture } from '../_fixtures/loadFixture';

describe('playlist scrape', () => {
	it('scrapes the playlist video with empty authors', () => {
		// arrange
		loadFixture('playlist');
		const el_lockup = document.querySelector('yt-lockup-view-model');
		expect(el_lockup).not.toBeNull();
		expect(el_lockup!.querySelector('a.ytLockupMetadataViewModelTitle')).not.toBeNull();
		expect(el_lockup!.querySelector('yt-thumbnail-view-model')).not.toBeNull();

		// act
		const result = scrapePlaylistCard(el_lockup!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('lionPlylst01');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
