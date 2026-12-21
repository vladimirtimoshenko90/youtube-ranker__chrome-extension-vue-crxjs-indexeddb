import { describe, expect, it } from 'vitest';
import { scrapeChannelCard } from '@/content-scripts/surfaces/channel-videos/scrape.channelVideos';
import { assertHappyPathScrape } from '../_helpers/assertHappyPathScrape';
import { loadFixture } from '../_fixtures/loadFixture';

describe('channel-videos scrape', () => {
	it('scrapes happy-path fixture', () => {
		// arrange
		loadFixture('channel-videos');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		assertHappyPathScrape(result);
	});

	it('returns multiple co-authors on a collab channel card', () => {
		// arrange
		loadFixture('channel-videos', 'multi-author');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		const aliases = [...new Set(result.authors.map((a) => a.alias))];
		expect(aliases.length).toBeGreaterThanOrEqual(2);
		expect(aliases).toEqual(expect.arrayContaining(['NatGeo', 'NatGeoAnimals']));
	});

	it('returns empty authors when multi-author ytInitialData has no aliases', () => {
		// arrange
		loadFixture('channel-videos', 'multi-author-missing-ytinitialdata');
		const el_card = document.querySelector('yt-lockup-view-model');
		expect(el_card).not.toBeNull();
		expect(el_card!.querySelector('a[href*="/@"]')).toBeNull();

		// act
		const result = scrapeChannelCard(el_card!);

		// assert
		expect('reason' in result).toBe(false);
		if ('reason' in result) return;
		expect(result.videoId).toBeTruthy();
		expect(result.videoTitle.trim().length).toBeGreaterThan(0);
		expect(result.authors).toEqual([]);
	});
});
