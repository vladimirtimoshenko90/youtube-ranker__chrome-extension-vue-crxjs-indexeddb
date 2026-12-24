import { describe, expect, it } from 'vitest';
import { scrapeWatchPlaylistRow } from '@/content-scripts/surfaces/watch-playlist/scrape.watchPlaylist';
import { loadFixture } from '../_fixtures/loadFixture';

describe('watch-playlist scrape', () => {
	it('scrapes the playlist row with empty authors', () => {
		// arrange
		loadFixture('watch-playlist');
		const el_row = document.querySelector('ytd-playlist-panel-video-renderer');
		expect(el_row).not.toBeNull();
		expect(el_row!.querySelector('ytd-thumbnail')).not.toBeNull();

		// act
		const result = scrapeWatchPlaylistRow(el_row!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBe('lionWatchPl1');
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
